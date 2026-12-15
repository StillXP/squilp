// The props Switch has on every platform (decision record 0099). A switch
// turns a setting on or off at once, so it has no error, required or form
// name: choices sent with a form use Checkbox.
export interface SwitchProps {
  /** The visible label before the switch, which is also its name. */
  label: string;
  /** Whether it is on, when the parent controls it. */
  checked?: boolean;
  /**
   * Whether it starts on, when it keeps its own state.
   * @default false
   */
  defaultChecked?: boolean;
  /** Called with the new state when it is pressed. */
  onCheckedChange?: (checked: boolean) => void;
  /** Help under the label. Screen readers read it after the name. */
  description?: string;
  /**
   * Whether it is turned off.
   * @default false
   */
  disabled?: boolean;
}
