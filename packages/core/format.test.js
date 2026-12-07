import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  formatDate,
  formatDateTime,
  formatMatchResult,
  formatRank,
  formatRecord,
  formatRelativeTime,
  formatSetRatio,
  formatSetScore,
  formatTime,
} from './dist/index.js';

// Intl puts a narrow no-break space before AM and PM in some engines.
const NARROW_SPACE = /\u202f/g;
const plain = ({ text, label }) => ({ text: text.replace(NARROW_SPACE, ' '), label: label.replace(NARROW_SPACE, ' ') });

test('set scores put the winner first, with an en dash and a spoken label', () => {
  assert.deepEqual(formatSetScore([25, 19]), { text: '25–19', label: '25 to 19' });
  assert.deepEqual(formatSetScore([19, 25]), { text: '25–19', label: '25 to 19' });
  assert.throws(() => formatSetScore([25, -1]), RangeError);
  assert.throws(() => formatSetScore([25.5, 19]), RangeError);
});

test('match results give sets won, then each set from the winner\'s side', () => {
  assert.deepEqual(formatMatchResult([[25, 19], [22, 25], [15, 11]]), {
    text: '2–1: 25–19, 22–25, 15–11',
    label: '2 sets to 1: 25 to 19, 22 to 25, 15 to 11',
  });
  // The other side won: the sets turn round so the winner reads first.
  assert.deepEqual(formatMatchResult([[19, 25], [25, 22], [11, 15]]).text, '2–1: 25–19, 22–25, 15–11');
  assert.equal(formatMatchResult([[25, 20]]).label, '1 set to 0: 25 to 20');
  assert.throws(() => formatMatchResult([]), RangeError);
});

test('records are wins–losses', () => {
  assert.deepEqual(formatRecord(7, 2), { text: '7–2', label: '7 wins, 2 losses' });
  assert.equal(formatRecord(1, 1).label, '1 win, 1 loss');
});

test('set ratios have two decimals, MAX with no sets lost and a dash with none played', () => {
  assert.equal(formatSetRatio(14, 6).text, '2.33');
  assert.equal(formatSetRatio(3, 3).text, '1.00');
  assert.deepEqual(formatSetRatio(6, 0), { text: 'MAX', label: 'no sets lost' });
  assert.deepEqual(formatSetRatio(0, 0), { text: '–', label: 'no sets played' });
  assert.equal(formatSetRatio(0, 4).text, '0.00');
});

test('ranks are ordinals, with ties marked', () => {
  const ordinals = [1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101, 111, 112].map((n) => formatRank(n).text);
  assert.deepEqual(ordinals, ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '101st', '111th', '112th']);
  assert.deepEqual(formatRank(3, { tied: true }), { text: 'T-3rd', label: 'tied for 3rd' });
  assert.throws(() => formatRank(0), RangeError);
});

const start = '2026-07-01T00:00:00Z'; // 7:00 PM on 30 June in Chicago, 8:00 PM in New York

test('dates use the locale format, in the venue\'s zone', () => {
  assert.equal(formatDate(start, { locale: 'en-US', venueTimeZone: 'America/Chicago', viewerTimeZone: 'America/Chicago' }).text, 'Tue, Jun 30, 2026');
  // Engines differ on the comma after the weekday.
  assert.match(formatDate(start, { locale: 'en-GB', viewerTimeZone: 'Europe/London' }).text, /^Wed,? 1 Jul 2026$/);
});

test('times name the venue\'s zone only when the viewer\'s clock differs', () => {
  const at = (viewerTimeZone) => plain(formatTime(start, { locale: 'en-US', venueTimeZone: 'America/Chicago', viewerTimeZone }));
  assert.deepEqual(at('America/Chicago'), { text: '7:00 PM', label: '7:00 PM' });
  // Another name, the same clock: no zone.
  assert.equal(at('America/Winnipeg').text, '7:00 PM');
  assert.deepEqual(at('America/New_York'), { text: '7:00 PM CDT', label: '7:00 PM Central Daylight Time' });
  // No venue: the viewer's own zone, never named.
  assert.equal(plain(formatTime(start, { locale: 'en-US', viewerTimeZone: 'America/New_York' })).text, '8:00 PM');
  assert.equal(plain(formatDateTime(start, { locale: 'en-US', venueTimeZone: 'America/Chicago', viewerTimeZone: 'America/New_York' })).text, 'Tue, Jun 30, 2026, 7:00 PM CDT');
  assert.throws(() => formatTime('not a date'), RangeError);
});

test('relative time is for live and recent events, with the exact time for screen readers', () => {
  const zones = { locale: 'en-US', venueTimeZone: 'America/Chicago', viewerTimeZone: 'America/Chicago' };
  const after = (minutes, more = {}) => plain(formatRelativeTime(start, { ...zones, now: new Date(Date.parse(start) + minutes * 60000), ...more }));
  assert.deepEqual(after(0), { text: 'just now', label: 'just now, 7:00 PM' });
  assert.deepEqual(after(12), { text: '12 min ago', label: '12 minutes ago, 7:00 PM' });
  assert.equal(after(1).label, '1 minute ago, 7:00 PM');
  assert.deepEqual(after(-5), { text: 'in 5 min', label: 'in 5 minutes, 7:00 PM' });
  // A finished event after an hour: its exact date and time.
  assert.equal(after(60).text, 'Tue, Jun 30, 2026, 7:00 PM');
  // A live event stays relative.
  assert.deepEqual(after(90, { live: true }), { text: '1 hr ago', label: '1 hour ago, 7:00 PM' });
  assert.equal(after(60 * 50, { live: true }).text, '2 d ago');
});
