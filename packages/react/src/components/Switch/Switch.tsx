'use client';

import type { SwitchProps as SharedSwitchProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import styles from './Switch.module.css';

export type SwitchProps = SharedSwitchProps;

// A setting turned on or off at once (0099). The browser's own checkbox, with
// the switch role, sits invisible over the drawn track, so clicks, Space and
// screen readers work as they do everywhere, and "on" or "off" is announced.
// The label comes first and the switch sits at the end of the row; the label
// is a real <label>, so a click on it switches too.
export function Switch({ label, checked, defaultChecked = false, onCheckedChange, description, disabled = false }: SwitchProps) {
  const id = useId();
  const [isOn, setOn] = useControllableState({ value: checked, defaultValue: defaultChecked, onChange: onCheckedChange });

  return (
    <div className={cx(styles.switch, disabled && styles.disabled)}>
      <label htmlFor={id} className={cx(textStyles['body-md'], styles.label)}>
        {label}
      </label>
      <span className={styles.control}>
        <input
          id={id}
          type="checkbox"
          role="switch"
          className={styles.input}
          checked={isOn}
          disabled={disabled}
          aria-describedby={description ? `${id}-description` : undefined}
          onChange={(event) => setOn(event.target.checked)}
        />
        <span className={styles.track} aria-hidden="true">
          <span className={styles.thumb} />
        </span>
      </span>
      {description && (
        <span id={`${id}-description`} className={cx(textStyles['body-sm'], styles.description)}>
          {description}
        </span>
      )}
    </div>
  );
}
