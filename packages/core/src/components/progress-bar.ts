// The props Progress bar has on every platform (decision record 0103).
export interface ProgressBarProps {
  /** The visible label above the bar, which is also its name, such as "Uploading roster". */
  label: string;
  /** How far along it is, from 0 to max. */
  value: number;
  /**
   * The value when done.
   * @default 100
   */
  max?: number;
  /** Writes the value for people and screen readers, such as "3 of 8 matches". Without it, a percentage is shown. */
  formatValue?: (value: number, max: number) => string;
  /** Help under the label. Screen readers read it after the name. */
  description?: string;
}

// The words a Progress bar shows: a whole percentage unless formatValue says otherwise (0103).
export function progressText(value: number, max: number, formatValue?: (value: number, max: number) => string): string {
  const done = Math.min(max, Math.max(0, value));
  return formatValue ? formatValue(done, max) : `${max > 0 ? Math.round((done / max) * 100) : 0}%`;
}
