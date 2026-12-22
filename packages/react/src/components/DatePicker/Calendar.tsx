'use client';

import { addDays, addMonths, clampDate, datePickerWords, fullDate, monthTitle, monthWeeks, startOfWeek, todayDate, weekdayNames, weekStart } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { cx } from '../../internal/cx.js';
import { IconButton } from '../IconButton/IconButton.js';
import styles from './DatePicker.module.css';

interface CalendarProps {
  /** The chosen day, or "". */
  value: string;
  min?: string;
  max?: string;
  locale: string;
  onChoose: (day: string) => void;
}

// One month of days, after the ARIA date picker dialog pattern (0142). One day
// is in the tab order, and the arrow keys move it: by day and week, by month
// with Page Up and Page Down (by year with Shift), and to the ends of the week
// with Home and End. Keys stop at min and max. It takes focus when it appears,
// on the chosen day, or on today.
export function Calendar({ value, min, max, locale, onChoose }: CalendarProps) {
  const title = useId();
  const grid = useRef<HTMLTableElement>(null);
  const today = todayDate();
  const [day, setDay] = useState(() => clampDate(value || today, min, max));
  // Focus follows the day when a key moved it, not when the month buttons did.
  const follow = useRef(true);
  const firstDay = weekStart(locale);
  const outside = (candidate: string) => clampDate(candidate, min, max) !== candidate;

  useEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${day}"]`)?.focus();
  }, [day]);

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const forward = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
    const months = event.shiftKey ? 12 : 1;
    const start = startOfWeek(day, firstDay);
    const moves: Record<string, string> = {
      ArrowLeft: addDays(day, -forward),
      ArrowRight: addDays(day, forward),
      ArrowUp: addDays(day, -7),
      ArrowDown: addDays(day, 7),
      Home: start,
      End: addDays(start, 6),
      PageUp: addMonths(day, -months),
      PageDown: addMonths(day, months),
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    follow.current = true;
    setDay(clampDate(next, min, max));
  };

  return (
    <div className={styles.calendar}>
      <div className={styles.bar}>
        <IconButton icon="previous" size="sm" label={datePickerWords.previousMonth} onPress={() => setDay(addMonths(day, -1))} />
        <span id={title} aria-live="polite" className={cx(textStyles['label-md'], styles.title)}>
          {monthTitle(day, locale)}
        </span>
        <IconButton icon="next" size="sm" label={datePickerWords.nextMonth} onPress={() => setDay(addMonths(day, 1))} />
      </div>
      <table ref={grid} role="grid" aria-labelledby={title} className={styles.grid} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {weekdayNames(firstDay, locale).map(({ short, long }) => (
              <th key={long} scope="col" abbr={long} className={cx(textStyles.caption, styles.weekday)}>
                {short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(day, firstDay).map((week) => (
            <tr key={week.find(Boolean)}>
              {week.map((date, index) =>
                date ? (
                  <td key={date} role="gridcell" aria-selected={date === value} className={styles.cell}>
                    <button
                      type="button"
                      data-day={date}
                      tabIndex={date === day ? 0 : -1}
                      aria-label={date === value ? datePickerWords.selected(fullDate(date, locale)) : fullDate(date, locale)}
                      aria-current={date === today ? 'date' : undefined}
                      aria-disabled={outside(date) || undefined}
                      className={cx(textStyles['body-md'], styles.day)}
                      onClick={() => {
                        if (!outside(date)) onChoose(date);
                      }}
                    >
                      {Number(date.slice(8))}
                    </button>
                  </td>
                ) : (
                  <td key={index} role="gridcell" className={styles.cell} />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
