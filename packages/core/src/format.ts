// The data formatting helpers (docs/plan.md, Data formatting; decision record
// 0053). Scores, records and times look the same on every screen and platform
// because components use these instead of formatting data themselves.
//
// Each helper returns text to show and a label for screen readers, which read
// "25–19" as "25 dash 19" or drop the dash. Words such as "to" and "tied" are
// English for now. Helpers whose output already depends on the locale take one;
// the rest can gain an optional locale later without changing their API.

export type Formatted = { text: string; label: string };
export type FormatOptions = { locale?: string };

const DASH = '–';

function count(value: number, what: string): number {
  if (!Number.isInteger(value) || value < 0) throw new RangeError(`${what} must be a whole number of 0 or more, not ${value}`);
  return value;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

// A set score, winner's score first: 25–19.
export function formatSetScore(points: readonly [number, number]): Formatted {
  const [high, low] = [...points.map((p, i) => count(p, `Set score ${i + 1}`))].sort((a, b) => b - a);
  return { text: `${high}${DASH}${low}`, label: `${high} to ${low}` };
}

// A match result: sets won, then each set from the match winner's side, so a
// set the winner lost reads 22–25. A match level on sets keeps the given order.
export function formatMatchResult(sets: readonly (readonly [number, number])[]): Formatted {
  if (sets.length === 0) throw new RangeError('A match result needs at least one set');
  const checked = sets.map(([a, b], i) => [count(a, `Set ${i + 1}`), count(b, `Set ${i + 1}`)] as const);
  const won = checked.filter(([a, b]) => a > b).length;
  const lost = checked.filter(([a, b]) => b > a).length;
  const ordered = lost > won ? checked.map(([a, b]) => [b, a] as const) : checked;
  const [first, second] = lost > won ? [lost, won] : [won, lost];
  return {
    text: `${first}${DASH}${second}: ${ordered.map(([a, b]) => `${a}${DASH}${b}`).join(', ')}`,
    label: `${plural(first, 'set', 'sets')} to ${second}: ${ordered.map(([a, b]) => `${a} to ${b}`).join(', ')}`,
  };
}

// A win–loss record: 7–2.
export function formatRecord(wins: number, losses: number): Formatted {
  count(wins, 'Wins');
  count(losses, 'Losses');
  return { text: `${wins}${DASH}${losses}`, label: `${plural(wins, 'win', 'wins')}, ${plural(losses, 'loss', 'losses')}` };
}

// Sets won divided by sets lost, to two decimals. A team that has lost no sets
// shows MAX, as volleyball standings do; one with no sets played shows a dash.
export function formatSetRatio(setsWon: number, setsLost: number, { locale = 'en' }: FormatOptions = {}): Formatted {
  count(setsWon, 'Sets won');
  count(setsLost, 'Sets lost');
  if (setsLost === 0) return setsWon === 0 ? { text: DASH, label: 'no sets played' } : { text: 'MAX', label: 'no sets lost' };
  const text = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(setsWon / setsLost);
  return { text, label: text };
}

// English ordinal suffixes, worked out here rather than with Intl.PluralRules,
// which is not certain on every React Native engine: 1st, 2nd, 3rd, 11th, 21st.
function ordinalSuffix(n: number): string {
  if (n % 100 >= 11 && n % 100 <= 13) return 'th';
  return ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
}

// A ranking as an ordinal, with ties marked: 3rd, T-3rd.
export function formatRank(rank: number, { tied = false }: FormatOptions & { tied?: boolean } = {}): Formatted {
  if (!Number.isInteger(rank) || rank < 1) throw new RangeError(`A rank must be a whole number of 1 or more, not ${rank}`);
  const ordinal = `${rank}${ordinalSuffix(rank)}`;
  return tied ? { text: `T-${ordinal}`, label: `tied for ${ordinal}` } : { text: ordinal, label: ordinal };
}

export type DateOptions = FormatOptions & {
  // Where the event happens, such as America/Chicago. Times show in this zone.
  venueTimeZone?: string;
  // The viewer's zone. Defaults to the device's.
  viewerTimeZone?: string;
};

type DateInput = Date | string | number;

function toDate(value: DateInput): Date {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new RangeError(`Not a date: ${String(value)}`);
  return date;
}

const deviceTimeZone = () => new Intl.DateTimeFormat().resolvedOptions().timeZone;

// Two zones differ at a moment when their wall clocks differ, whatever their names.
function sameClock(date: Date, a: string, b: string): boolean {
  const clock = (timeZone: string) =>
    new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(date);
  return clock(a) === clock(b);
}

const DATE_PARTS = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' } as const;
const TIME_PARTS = { hour: 'numeric', minute: '2-digit' } as const;

function formatInZone(value: DateInput, parts: Intl.DateTimeFormatOptions, withTime: boolean, options: DateOptions): Formatted {
  const date = toDate(value);
  const { locale, venueTimeZone, viewerTimeZone = deviceTimeZone() } = options;
  const timeZone = venueTimeZone ?? viewerTimeZone;
  // The venue's zone is named only when the viewer's clock shows another time.
  const named = withTime && !sameClock(date, timeZone, viewerTimeZone);
  const format = (timeZoneName?: 'short' | 'long') => new Intl.DateTimeFormat(locale, { ...parts, timeZone, ...(named ? { timeZoneName } : {}) }).format(date);
  return { text: format('short'), label: format('long') };
}

// A date in the viewer's locale format: Wed, Jul 1, 2026.
export function formatDate(value: DateInput, options: DateOptions = {}): Formatted {
  return formatInZone(value, DATE_PARTS, false, options);
}

// A time in the viewer's locale format, at the venue: 7:00 PM, or 7:00 PM CDT
// when the viewer is in another zone.
export function formatTime(value: DateInput, options: DateOptions = {}): Formatted {
  return formatInZone(value, TIME_PARTS, true, options);
}

// A date and time together: Wed, Jul 1, 2026, 7:00 PM CDT.
export function formatDateTime(value: DateInput, options: DateOptions = {}): Formatted {
  return formatInZone(value, { ...DATE_PARTS, ...TIME_PARTS }, true, options);
}

export const RECENT_MINUTES = 60;

// Relative time, only for live or recent events: 12 min ago. A live event is
// always relative; a finished one for its first hour, then its exact date and
// time. The label adds the exact time for screen readers. Short English units,
// because Intl.RelativeTimeFormat is not certain on every React Native engine.
export function formatRelativeTime(value: DateInput, options: DateOptions & { now?: DateInput; live?: boolean } = {}): Formatted {
  const date = toDate(value);
  const { now = new Date(), live = false } = options;
  const minutes = Math.round((toDate(now).getTime() - date.getTime()) / 60000);
  if (!live && Math.abs(minutes) >= RECENT_MINUTES) return formatDateTime(date, options);
  const exact = formatTime(date, options).label;
  const size = Math.abs(minutes);
  if (size < 1) return { text: 'just now', label: `just now, ${exact}` };
  const [short, long] =
    size < 60
      ? [`${size} min`, plural(size, 'minute', 'minutes')]
      : size < 60 * 24
        ? [`${Math.floor(size / 60)} hr`, plural(Math.floor(size / 60), 'hour', 'hours')]
        : [`${Math.floor(size / 1440)} d`, plural(Math.floor(size / 1440), 'day', 'days')];
  return minutes > 0 ? { text: `${short} ago`, label: `${long} ago, ${exact}` } : { text: `in ${short}`, label: `in ${long}, ${exact}` };
}
