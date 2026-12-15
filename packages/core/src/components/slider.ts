// The props Slider has on every platform (decision record 0100).
export interface SliderProps {
  /** The visible label above the track, which is also its name. */
  label: string;
  /** The value, when the parent controls it. */
  value?: number;
  /** Where it starts, when it keeps its own state. Without it, the slider starts at min. */
  defaultValue?: number;
  /** Called with the new value as it moves. */
  onValueChange?: (value: number) => void;
  /**
   * The lowest value.
   * @default 0
   */
  min?: number;
  /**
   * The highest value.
   * @default 100
   */
  max?: number;
  /**
   * How far one step moves it, by arrow key or by swipe.
   * @default 1
   */
  step?: number;
  /** Writes the value for people and screen readers, such as "15 minutes". Without it, the number is shown. */
  formatValue?: (value: number) => string;
  /** Help under the label. Screen readers read it after the name. */
  description?: string;
  /**
   * Whether it is turned off.
   * @default false
   */
  disabled?: boolean;
  /**
   * The field's name in a form.
   * @platform web
   */
  name?: string;
}

// Keeps a value inside min and max, on a step from min (0100).
export function sliderValue(value: number, min: number, max: number, step: number): number {
  const stepped = min + Math.round((value - min) / step) * step;
  const clamped = Math.min(max, Math.max(min, stepped));
  // Steps such as 0.1 add up to 0.30000000000000004; keep the step's decimals.
  const decimals = (String(step).split('.')[1] ?? '').length;
  return Number(clamped.toFixed(decimals));
}
