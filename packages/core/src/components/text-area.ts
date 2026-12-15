// The words a Text area says, in one place for translation (0053). The counts
// take numbers, so they are functions.
export const textAreaWords = {
  required: 'Required',
  count: (length: number, maxLength: number) => `${length} of ${maxLength} ${maxLength === 1 ? 'character' : 'characters'}`,
  left: (left: number) => `${left} ${left === 1 ? 'character' : 'characters'} left`,
  limit: 'Character limit reached',
} as const;

// The share of maxLength at which the count is announced, once, before the limit.
export const textAreaNearLimit = 0.9;

// The props Text area has on every platform (decision record 0094).
export interface TextAreaProps {
  /** The visible label, which is also the field's name. A placeholder is never a label. */
  label: string;
  /** The text, when the parent controls it. */
  value?: string;
  /**
   * The first text, when the field keeps its own.
   * @default ""
   */
  defaultValue?: string;
  /** Called with the new text on each change. */
  onValueChange?: (value: string) => void;
  /** Called when the field loses focus: a good moment to check what was written. */
  onBlur?: () => void;
  /** Help under the label, such as what to write. Screen readers read it after the name. */
  description?: string;
  /** What is wrong and how to fix it. It turns the field red, sits under it and is announced. */
  error?: string;
  /** An example in the empty field. It disappears as people type, so never put instructions in it. */
  placeholder?: string;
  /**
   * The lines it shows when empty. It grows with the text from here.
   * @default 3
   */
  rows?: number;
  /**
   * The lines it grows to before it scrolls. Set it to rows for a field that never grows.
   * @default 8
   */
  maxRows?: number;
  /** The most characters it takes. A count under the field shows how many are used, and is announced near the limit. */
  maxLength?: number;
  /**
   * Whether the field must be filled. It shows an asterisk, and screen readers say "required".
   * @default false
   */
  required?: boolean;
  /**
   * Whether the field is turned off. Prefer explaining why something cannot be written.
   * @default false
   */
  disabled?: boolean;
  /**
   * The field's name in a form.
   * @platform web
   */
  name?: string;
}
