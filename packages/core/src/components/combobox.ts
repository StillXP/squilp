import type { SelectOption, SelectSize } from './select.js';

// The words a Combobox says, in one place for translation (0053).
export const comboboxWords = {
  placeholder: 'Type to search',
  required: 'Required',
  none: 'No matches',
  // Announced as the list narrows.
  results: (count: number) => (count === 0 ? 'No matches' : count === 1 ? '1 match' : `${count} matches`),
  // The native search box's name.
  search: (label: string) => `Search ${label}`,
} as const;

// Whether an option matches what was typed: its label contains the words, in
// any case, ignoring spaces at either end (0096).
export function comboboxMatches(option: SelectOption, query: string): boolean {
  const words = query.trim().toLocaleLowerCase();
  return words === '' || option.label.toLocaleLowerCase().includes(words);
}

// The props Combobox has on every platform (decision record 0096).
export interface ComboboxProps {
  /** The visible label, which is also the field's name. */
  label: string;
  /** The choices, in the order shown. Typing narrows them to the labels that contain the words. */
  options: SelectOption[];
  /** The chosen value, when the parent controls it. "" is no choice. */
  value?: string;
  /**
   * The first chosen value, when the field keeps its own. "" is no choice.
   * @default ""
   */
  defaultValue?: string;
  /** Called with the chosen value. */
  onValueChange?: (value: string) => void;
  /** Help under the label. Screen readers read it after the name. */
  description?: string;
  /** What is wrong and how to fix it. It turns the field red, sits under it and is announced. */
  error?: string;
  /** What the field shows before a choice. Defaults to "Type to search". */
  placeholder?: string;
  /**
   * The field's height, from size.control.
   * @default md
   */
  size?: SelectSize;
  /**
   * Whether a choice must be made. It shows an asterisk, and screen readers say "required".
   * @default false
   */
  required?: boolean;
  /**
   * Whether the field is turned off.
   * @default false
   */
  disabled?: boolean;
  /**
   * The field's name in a form. It sends the chosen value.
   * @platform web
   */
  name?: string;
}
