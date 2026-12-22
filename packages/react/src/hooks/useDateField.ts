'use client';

import { datePickerWords, exampleDate, isCalendarDate, longDate, parseDate, type DatePickerProps } from '@squilp/core';
import { useState } from 'react';
import { useControllableState } from './useControllableState.js';

type Options = Pick<DatePickerProps, 'value' | 'defaultValue' | 'onValueChange' | 'description' | 'error' | 'min' | 'max' | 'locale'>;

// What was typed and not yet written out as a date: the date it stands for, or
// "", and what is wrong with it, once people have left the field.
interface Draft {
  text: string;
  date: string;
  problem?: string;
}

// The text and the date behind Date picker (0142). While people type, the text
// is theirs and the date follows it. When they leave, a date is written out
// with its month as a word, and anything else stays as typed, with what is
// wrong; that message stays until the text is a date. React and React Native
// share this file's logic word for word, as they do useControllableState's.
export function useDateField({ value, defaultValue = '', onValueChange, description, error, min, max, locale }: Options) {
  const [current, setCurrent] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const [draft, setDraft] = useState<Draft | null>(null);
  const date = isCalendarDate(current) ? current : '';
  const first = min && isCalendarDate(min) ? min : undefined;
  const last = max && isCalendarDate(max) ? max : undefined;
  // A draft counts only while the date is the one it stands for, so a date the
  // parent sets replaces what was typed.
  const typed = draft?.date === date ? draft : null;
  const example = exampleDate(locale, (first ?? last)?.slice(0, 4));

  const read = (text: string): { date: string; problem?: string } => {
    if (text.trim() === '') return { date: '' };
    const found = parseDate(text, locale);
    if (!found) return { date: '', problem: datePickerWords.unreadable(example) };
    if (first && found < first) return { date: '', problem: datePickerWords.tooEarly(longDate(first, locale)) };
    if (last && found > last) return { date: '', problem: datePickerWords.tooLate(longDate(last, locale)) };
    return { date: found };
  };

  const help = description?.trim();
  return {
    /** What the text field shows. */
    text: typed ? typed.text : date && longDate(date, locale),
    /** The date as "YYYY-MM-DD", or "". */
    date,
    min: first,
    max: last,
    description: [help && (/[.!?]$/.test(help) ? help : `${help}.`), datePickerWords.example(example)].filter(Boolean).join(' '),
    error: error ?? typed?.problem,
    type(text: string) {
      const next = read(text);
      setDraft({ text, date: next.date, problem: next.problem && typed?.problem && next.problem });
      setCurrent(next.date);
    },
    leave() {
      if (!typed) return;
      const { problem } = read(typed.text);
      setDraft(problem ? { ...typed, problem } : null);
    },
    choose(day: string) {
      setDraft(null);
      setCurrent(day);
    },
  };
}
