import textStyles from '@squilp/tokens/text-styles.module.css';
import type { ReactNode } from 'react';
import { Icon } from '../components/Icon/Icon.js';
import { cx } from './cx.js';
import styles from './Field.module.css';

// The ids a field's parts take from one useId, so the input can point at them.
export const fieldIds = (id: string) => ({ input: `${id}-input`, description: `${id}-description`, error: `${id}-error` });

interface FieldProps {
  /** The id from useId; the parts' ids come from fieldIds. */
  id: string;
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  /** Hides the label from sight; screen readers still say it (0101). */
  hideLabel?: boolean;
  /** The box with the input. */
  children: ReactNode;
  /** Shown at the end of the line under the box, such as Text area's count. */
  end?: ReactNode;
}

// The label, description and error every input shares (0093, 0094). The label
// is a real <label>; the asterisk is hidden, as screen readers say "required".
// The error sits in a polite live region, so it is announced when it appears.
export function Field({ id, label, description, error, required = false, hideLabel = false, children, end }: FieldProps) {
  const ids = fieldIds(id);
  return (
    <div className={styles.field}>
      <label htmlFor={ids.input} className={cx(textStyles['label-md'], styles.label, hideLabel && styles.hidden)}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            {' *'}
          </span>
        )}
      </label>
      {description && (
        <p id={ids.description} className={cx(textStyles['body-sm'], styles.description)}>
          {description}
        </p>
      )}
      {children}
      <div className={styles.under}>
        <div aria-live="polite" className={styles.message}>
          {error && (
            <p id={ids.error} className={cx(textStyles['body-sm'], styles.error)}>
              <Icon name="error" size="sm" />
              {error}
            </p>
          )}
        </div>
        {end}
      </div>
    </div>
  );
}
