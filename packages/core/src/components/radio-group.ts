export const radioGroupDirections = ['vertical', 'horizontal'] as const;
export type RadioGroupDirection = (typeof radioGroupDirections)[number];

// One choice in a Radio group.
export interface RadioOption {
  /** What onValueChange returns, and a form sends. Unique in the group. */
  value: string;
  /** What people read beside the circle. */
  label: string;
  /** Help under this option's label. */
  description?: string;
  /** Shown but not choosable. Prefer leaving an option out. */
  disabled?: boolean;
}

// The words a Radio group says, in one place for translation (0053).
export const radioGroupWords = {
  required: 'Required',
} as const;

// The props Radio group has on every platform (decision record 0098).
export interface RadioGroupProps {
  /** The question the group answers, shown above it and naming it. */
  label: string;
  /** The choices, in the order shown. Use two to five; for more, use Select. */
  options: RadioOption[];
  /** The chosen value, when the parent controls it. "" is no choice. */
  value?: string;
  /**
   * The first chosen value, when the group keeps its own. "" is no choice.
   * @default ""
   */
  defaultValue?: string;
  /** Called with the chosen value. */
  onValueChange?: (value: string) => void;
  /** Help under the label. Screen readers read it with the group. */
  description?: string;
  /** What is wrong and how to fix it. It turns the circles red, sits under the group and is announced. */
  error?: string;
  /**
   * Whether the options run down or across. Across wraps when there is no room.
   * @default vertical
   */
  direction?: RadioGroupDirection;
  /**
   * Whether a choice must be made. It shows an asterisk, and screen readers say "required".
   * @default false
   */
  required?: boolean;
  /**
   * Whether the whole group is turned off.
   * @default false
   */
  disabled?: boolean;
  /**
   * The group's name in a form.
   * @platform web
   */
  name?: string;
}
