// Calendar dates for Date picker (decision record 0142): a day with no time or
// time zone, kept as "YYYY-MM-DD" text so it never moves when zones change.
// All the sums are done in UTC, where every day has 24 hours.

type Part = 'day' | 'month' | 'year';

const pad = (value: number, length: number) => String(value).padStart(length, '0');
const isoOf = (year: number, month: number, day: number) => `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const isoFrom = (date: Date) => date.toISOString().slice(0, 10);

/** Whether the text is a real day written "YYYY-MM-DD", from the year 1000 on. */
export function isCalendarDate(text: string): boolean {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(text)) return false;
  const date = utc(text);
  return !Number.isNaN(date.getTime()) && isoFrom(date) === text;
}

/** Today on the viewer's own calendar. */
export function todayDate(now = new Date()): string {
  return calendarDateFrom(now);
}

/** The day a Date shows on the viewer's clock. */
export function calendarDateFrom(date: Date): string {
  return isoOf(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

/** A Date at noon of the day on the viewer's clock, for the system's pickers. */
export function calendarDateToLocal(iso: string): Date {
  const [year = 0, month = 1, day = 1] = iso.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

export function addDays(iso: string, days: number): string {
  const date = utc(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return isoFrom(date);
}

/** The same day some months on, or the last day of a shorter month. */
export function addMonths(iso: string, months: number): string {
  const [year = 0, month = 1, day = 1] = iso.split('-').map(Number);
  const last = new Date(Date.UTC(year, month + months, 0));
  return isoOf(last.getUTCFullYear(), last.getUTCMonth() + 1, Math.min(day, last.getUTCDate()));
}

/** The day, or the nearest limit when it is outside them. */
export function clampDate(iso: string, min?: string, max?: string): string {
  if (min && iso < min) return min;
  if (max && iso > max) return max;
  return iso;
}

// Every date is written in the Gregorian calendar with the digits 0 to 9,
// which are also the ones it reads back.
const format = (iso: string, locale: string | undefined, parts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...parts, timeZone: 'UTC', calendar: 'gregory', numberingSystem: 'latn' }).formatToParts(utc(iso));
const join = (parts: Intl.DateTimeFormatPart[]) => parts.map((part) => part.value).join('');

const LONG = { day: 'numeric', month: 'long', year: 'numeric' } as const;
const NUMERIC = { day: 'numeric', month: 'numeric', year: 'numeric' } as const;

/** The day with its month as a word: September 13, 2026. */
export const longDate = (iso: string, locale?: string) => join(format(iso, locale, LONG));
/** The day named in full: Sunday, September 13, 2026. */
export const fullDate = (iso: string, locale?: string) => join(format(iso, locale, { ...LONG, weekday: 'long' }));
/** The month and year: September 2026. */
export const monthTitle = (iso: string, locale?: string) => join(format(iso, locale, { month: 'long', year: 'numeric' }));

/** How people type a date here: 9/13/2026. The 13th shows which number is the day. */
export function exampleDate(locale?: string, year = todayDate().slice(0, 4)): string {
  // Some locales leave direction marks between the numbers.
  return join(format(`${year}-09-13`, locale, NUMERIC)).replace(/[‎‏؜]/g, '');
}

// Runs of digits, and runs of anything else between spaces and separators.
const pieces = (text: string) => text.toLocaleLowerCase().replace(/[‎‏؜]/g, '').match(/\d+|[^\d\s/.,\-‐-―]+/g) ?? [];
const isNumber = (piece: string) => /^\d+$/.test(piece);

// The month names of a locale, long and short, and the small words it puts
// between the parts, such as Spanish "de". Kept once worked out, as a field
// reads what is typed on every key.
type Vocabulary = { months: Map<string, number>; between: Set<string> };
const vocabularies = new Map<string, Vocabulary>();
function vocabulary(locale = ''): Vocabulary {
  let known = vocabularies.get(locale);
  if (!known) vocabularies.set(locale, (known = readVocabulary(locale || undefined)));
  return known;
}

function readVocabulary(locale?: string): Vocabulary {
  const months = new Map<string, number>();
  const between = new Set<string>();
  for (let month = 1; month <= 12; month += 1) {
    for (const length of ['long', 'short'] as const) {
      for (const part of format(isoOf(2026, month, 13), locale, { ...LONG, month: length })) {
        const words = pieces(part.value).filter((piece) => !isNumber(piece));
        const isName = part.type === 'month' && words.length === 1 && pieces(part.value).length === 1;
        for (const word of words) {
          if (isName) months.set(word, month);
          else between.add(word);
        }
      }
    }
  }
  return { months, between };
}

// A month by its whole name, by its name with a small word joined on, as Hebrew
// writes it, or by three letters or more that fit only one.
function monthNamed(word: string, { months, between }: Vocabulary): number | undefined {
  const exact = months.get(word) ?? [...between].map((small) => (word.startsWith(small) ? months.get(word.slice(small.length)) : undefined)).find(Boolean);
  if (exact || word.length < 3) return exact;
  const found = new Set([...months].filter(([name]) => name.startsWith(word)).map(([, month]) => month));
  return found.size === 1 ? [...found][0] : undefined;
}

/**
 * The day someone typed, or null when it is not one. It takes the locale's
 * order, with or without leading zeros, with any separator or none, with the
 * month as a number or a word, and YYYY-MM-DD anywhere. The year is in full,
 * since a short one is a guess.
 */
export function parseDate(text: string, locale?: string): string | null {
  const words = vocabulary(locale);
  const numbers: string[] = [];
  let named: number | undefined;
  for (const piece of pieces(text)) {
    if (isNumber(piece)) {
      numbers.push(piece);
      continue;
    }
    const month = monthNamed(piece, words);
    if (month && named === undefined) named = month;
    else if (!words.between.has(piece)) return null;
  }
  const order = format('2026-09-13', locale, NUMERIC)
    .map((part) => part.type)
    .filter((type): type is Part => type === 'day' || type === 'month' || type === 'year');

  const build = (parts: Part[], values: string[]) => {
    const at = (part: Part) => values[parts.indexOf(part)] ?? '';
    const month = named === undefined ? at('month') : String(named);
    if (at('year').length !== 4 || month.length > 2 || at('day').length > 2) return null;
    const iso = isoOf(Number(at('year')), Number(month), Number(at('day')));
    return isCalendarDate(iso) ? iso : null;
  };

  if (named !== undefined) {
    if (numbers.length !== 2) return null;
    return build(numbers[0]?.length === 4 ? ['year', 'day'] : ['day', 'year'], numbers);
  }
  // Eight digits with nothing between them, from a number keypad.
  if (numbers.length === 1 && numbers[0]?.length === 8) {
    const digits = numbers[0];
    let start = 0;
    const cut = order.map((part) => digits.slice(start, (start += part === 'year' ? 4 : 2)));
    return build(order, cut);
  }
  if (numbers.length !== 3) return null;
  if (numbers[0]?.length === 4) return build(['year', 'month', 'day'], numbers);
  if (order[0] !== 'year') return build(order, numbers);
  // Where the year comes first but was typed last, the other two can be read
  // both ways, so only a date with one reading is taken.
  const readings = new Set([build(['day', 'month', 'year'], numbers), build(['month', 'day', 'year'], numbers)].filter(Boolean));
  return readings.size === 1 ? ([...readings][0] ?? null) : null;
}

// Where the week starts on Sunday or Saturday (CLDR); elsewhere it is Monday.
// Used where the browser does not say.
const SUNDAY = 'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW'.split(' ');
const SATURDAY = 'AE AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY'.split(' ');

/** The first day of the week, as Date counts them: 0 is Sunday. */
export function weekStart(locale?: string): number {
  const place = new Intl.Locale(locale ?? new Intl.DateTimeFormat().resolvedOptions().locale) as Intl.Locale & {
    getWeekInfo?: () => { firstDay: number };
    weekInfo?: { firstDay: number };
  };
  const info = place.getWeekInfo?.() ?? place.weekInfo;
  if (info) return info.firstDay % 7;
  const region = place.maximize().region ?? '';
  return SUNDAY.includes(region) ? 0 : SATURDAY.includes(region) ? 6 : 1;
}

const weekdayOf = (iso: string) => utc(iso).getUTCDay();

/** The first day of the week a day is in. */
export const startOfWeek = (iso: string, firstDay: number) => addDays(iso, -((weekdayOf(iso) - firstDay + 7) % 7));

/** A month's weeks, each seven days, with null for days of other months. */
export function monthWeeks(iso: string, firstDay: number): (string | null)[][] {
  const month = iso.slice(0, 7);
  const weeks: (string | null)[][] = [];
  for (let start = startOfWeek(`${month}-01`, firstDay); start.slice(0, 7) <= month; start = addDays(start, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, index) => addDays(start, index)).map((day) => (day.startsWith(month) ? day : null)));
  }
  return weeks;
}

/**
 * The weekdays in order, each short for the eye and long for screen readers.
 * Arabic and some others have no short names, so one letter stands in there.
 */
export function weekdayNames(firstDay: number, locale?: string): { short: string; long: string }[] {
  // The 1st of March 2026 is a Sunday.
  const name = (index: number, weekday: 'narrow' | 'short' | 'long') => join(format(addDays('2026-03-01', (firstDay + index) % 7), locale, { weekday }));
  const days = Array.from({ length: 7 }, (_, index) => ({ short: name(index, 'short'), long: name(index, 'long') }));
  return days.some(({ short }) => short.length > 4) ? days.map(({ long }, index) => ({ short: name(index, 'narrow'), long })) : days;
}
