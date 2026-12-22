import type { SelectSize } from './select.js';

// The autofill hints a Date picker can take (WCAG 1.3.5): a person's own
// birthday is the one date browsers and phones keep.
export const datePickerAutoCompletes = ['off', 'bday'] as const;
export type DatePickerAutoComplete = (typeof datePickerAutoCompletes)[number];

// The words a Date picker says, in one place for translation (0053).
export const datePickerWords = {
  required: 'Required',
  // Always under the label, so the order is known before typing.
  example: (date: string) => `For example, ${date}.`,
  // The calendar button's name: what it does, then the date it holds.
  choose: (label: string, chosen?: string) => `Choose date for ${label}${chosen ? `, ${chosen}` : ''}`,
  // The calendar's name.
  calendar: (label: string) => `Choose date for ${label}`,
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  selected: (day: string) => `${day}, selected`,
  done: 'Done',
  unreadable: (example: string) => `Enter a real date, with the year in full, such as ${example}.`,
  tooEarly: (min: string) => `Enter a date on or after ${min}.`,
  tooLate: (max: string) => `Enter a date on or before ${max}.`,
} as const;

// The props Date picker has on every platform (decision record 0142).
export interface DatePickerProps {
  /** The visible label, which is also the field's name. */
  label: string;
  /** The date as "YYYY-MM-DD", when the parent controls it. "" is no date. */
  value?: string;
  /**
   * The first date as "YYYY-MM-DD", when the field keeps its own. "" is no date.
   * @default ""
   */
  defaultValue?: string;
  /** Called with the date as "YYYY-MM-DD" when one is typed in full or chosen, and with "" when what is typed is not a date it can take. */
  onValueChange?: (value: string) => void;
  /** Called when the text field loses focus: a good moment to check that a required date is there. */
  onBlur?: () => void;
  /** Help under the label. An example of how to type a date always follows it. */
  description?: string;
  /** What is wrong and how to fix it, in place of the field's own message for a date it cannot take. */
  error?: string;
  /** The first date allowed, as "YYYY-MM-DD". */
  min?: string;
  /** The last date allowed, as "YYYY-MM-DD". */
  max?: string;
  /**
   * The field's height, from size.control.
   * @default md
   */
  size?: SelectSize;
  /**
   * Whether a date must be given. It shows an asterisk, and screen readers say "required".
   * @default false
   */
  required?: boolean;
  /**
   * Whether the field is turned off.
   * @default false
   */
  disabled?: boolean;
  /** Set to bday when asking people for their own birthday, so phones and browsers can fill it in. */
  autoComplete?: DatePickerAutoComplete;
  /** The locale for the order, the month names and the calendar, such as "en-GB". Defaults to the viewer's. */
  locale?: string;
  /**
   * The field's name in a form. It sends the date as "YYYY-MM-DD".
   * @platform web
   */
  name?: string;
}
