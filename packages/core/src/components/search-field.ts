import type { TextFieldSize } from './text-field.js';

// The words a Search field says, in one place for translation (0053).
export const searchFieldWords = {
  clear: 'Clear search',
} as const;

// The props Search field has on every platform (decision record 0101).
export interface SearchFieldProps {
  /** The label, which is also the field's name, such as "Search teams". */
  label: string;
  /**
   * Hides the label from sight, for a search box whose purpose is plain from where it sits, such as a page header. Screen readers still say it.
   * @default false
   */
  hideLabel?: boolean;
  /** The text, when the parent controls it. */
  value?: string;
  /**
   * The first text, when the field keeps its own.
   * @default ""
   */
  defaultValue?: string;
  /** Called with the new text on each change, and with "" when it is cleared. */
  onValueChange?: (value: string) => void;
  /** Called with the text when people press Enter or the keyboard's search key. */
  onSearch?: (value: string) => void;
  /** Help under the label. Screen readers read it after the name. */
  description?: string;
  /**
   * The field's height, from size.control.
   * @default md
   */
  size?: TextFieldSize;
  /** An example of what to type, shown while the field is empty. */
  placeholder?: string;
  /**
   * The field cannot be changed or focused.
   * @default false
   */
  disabled?: boolean;
  /**
   * The field's name in a form.
   * @platform web
   */
  name?: string;
}
