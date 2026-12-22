import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addDays,
  addMonths,
  calendarDateFrom,
  calendarDateToLocal,
  clampDate,
  exampleDate,
  fullDate,
  isCalendarDate,
  longDate,
  monthWeeks,
  parseDate,
  startOfWeek,
  weekdayNames,
  weekStart,
} from './dist/index.js';

const locales = ['en-US', 'en-GB', 'en-CA', 'de-DE', 'es-ES', 'fr-FR', 'it-IT', 'pt-BR', 'pl-PL', 'cs-CZ', 'nl-NL', 'fi-FI', 'tr-TR', 'ru-RU', 'ja-JP', 'ko-KR', 'zh-CN', 'vi-VN', 'th-TH', 'ar-EG', 'he-IL', 'fa-IR'];

test('isCalendarDate takes real days only', () => {
  for (const day of ['2026-09-13', '2028-02-29', '1998-12-31']) assert.ok(isCalendarDate(day), day);
  for (const text of ['', '2026-02-29', '2026-13-01', '2026-00-10', '2026-9-13', '0026-09-13', '2026-09-13T00:00']) assert.ok(!isCalendarDate(text), text);
});

test('parseDate reads the locale order, zeros or not, with any separator or none', () => {
  for (const text of ['9/13/2026', '09/13/2026', '9-13-2026', '9.13.2026', '9 13 2026', ' 09132026 ']) assert.equal(parseDate(text, 'en-US'), '2026-09-13', text);
  for (const text of ['13/9/2026', '13.09.2026', '13 9 2026', '13092026']) assert.equal(parseDate(text, 'en-GB'), '2026-09-13', text);
  assert.equal(parseDate('3/4/2026', 'en-US'), '2026-03-04');
  assert.equal(parseDate('3/4/2026', 'en-GB'), '2026-04-03');
});

test('parseDate reads months as words, and YYYY-MM-DD in every locale', () => {
  for (const text of ['September 13, 2026', 'sep 13 2026', '13 Sept 2026', '13 SEPTEMBER 2026']) assert.equal(parseDate(text, 'en-US'), '2026-09-13', text);
  assert.equal(parseDate('13 de septiembre de 2026', 'es-ES'), '2026-09-13');
  for (const locale of locales) assert.equal(parseDate('2026-09-13', locale), '2026-09-13', locale);
});

test('parseDate reads back what longDate and exampleDate write, for every month', () => {
  for (const locale of locales) {
    assert.equal(parseDate(exampleDate(locale, '2026'), locale), '2026-09-13', `${locale}: ${exampleDate(locale, '2026')}`);
    for (let month = 1; month <= 12; month += 1) {
      const day = `2026-${String(month).padStart(2, '0')}-05`;
      assert.equal(parseDate(longDate(day, locale), locale), day, `${locale}: ${longDate(day, locale)}`);
    }
  }
});

test('parseDate refuses what is not a whole date, and never guesses', () => {
  for (const text of ['', 'soon', '9/13', '9/13/26', '2/30/2026', '13/9/2026', '9/13/2026 maybe', 'ma 3 2026', '9/13/20261', '9/13/2026/1']) assert.equal(parseDate(text, 'en-US'), null, text);
  // Canada writes the year first; with it last, 3 and 4 could be either.
  assert.equal(parseDate('3/4/2026', 'en-CA'), null);
  assert.equal(parseDate('13/9/2026', 'en-CA'), '2026-09-13');
});

test('adds days and months, ending on the last day of a shorter month', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2026-01-15', -1), '2025-12-15');
  assert.equal(addMonths('2028-02-29', -12), '2027-02-28');
});

test('clampDate stops at the limits', () => {
  assert.equal(clampDate('2026-01-01', '2026-02-01', '2026-03-01'), '2026-02-01');
  assert.equal(clampDate('2026-04-01', '2026-02-01', '2026-03-01'), '2026-03-01');
  assert.equal(clampDate('2026-04-01'), '2026-04-01');
});

test('a day survives the trip through the viewer’s clock', () => {
  for (const day of ['2026-01-01', '2026-03-08', '2026-11-01', '1950-06-30']) assert.equal(calendarDateFrom(calendarDateToLocal(day)), day);
});

test('names days in full', () => {
  assert.equal(fullDate('2026-09-13', 'en-US'), 'Sunday, September 13, 2026');
  assert.equal(longDate('2026-09-13', 'en-GB'), '13 September 2026');
});

test('weeks start where the locale says', () => {
  assert.equal(weekStart('en-US'), 0);
  assert.equal(weekStart('en-GB'), 1);
  assert.equal(startOfWeek('2026-09-13', 0), '2026-09-13');
  assert.equal(startOfWeek('2026-09-13', 1), '2026-09-07');
  assert.deepEqual(weekdayNames(1, 'en-US')[0], { short: 'Mon', long: 'Monday' });
  for (const locale of locales) assert.ok(weekdayNames(0, locale).every(({ short }) => short.length <= 4), locale);
});

test('monthWeeks holds each day of the month once, in weeks of seven', () => {
  for (const month of ['2026-02', '2026-09', '2026-12', '2028-02']) {
    for (const firstDay of [0, 1, 6]) {
      const weeks = monthWeeks(`${month}-10`, firstDay);
      assert.ok(weeks.every((week) => week.length === 7 && week.some(Boolean)));
      const days = weeks.flat().filter(Boolean);
      assert.equal(days[0], `${month}-01`);
      assert.equal(days.at(-1), addDays(`${addMonths(`${month}-01`, 1)}`, -1));
      assert.equal(new Set(days).size, days.length);
    }
  }
});
