'use client';

import { buttonLoadingText, type IconButtonProps as SharedIconButtonProps } from '@squilp/core';
import { cx } from '../../internal/cx.js';
import { popoverButtonProps, usePopoverTrigger } from '../../internal/popover-trigger.js';
import { useTooltipDescription } from '../../internal/tooltip-trigger.js';
import buttonStyles from '../Button/Button.module.css';
import { Icon } from '../Icon/Icon.js';
import styles from './IconButton.module.css';

export type IconButtonProps = SharedIconButtonProps;

// An action shown as an icon alone (0078). It shares Button's looks, states and
// focus ring; the label names it, in text screen readers read but no one sees.
export function IconButton({ icon, label, variant = 'tertiary', size = 'md', loading = false, disabled = false, onPress, type = 'button' }: IconButtonProps) {
  // Popover, when this button opens one, adds its target, state and anchor (0083).
  const trigger = usePopoverTrigger();
  // Tooltip, when it explains this button, describes it (0107).
  const describedBy = useTooltipDescription(label);
  return (
    <button
      {...popoverButtonProps(trigger)}
      aria-describedby={describedBy}
      type={type}
      className={cx(buttonStyles.button, buttonStyles[variant], styles.square, styles[size], loading && buttonStyles.loading)}
      disabled={disabled}
      aria-disabled={loading || undefined}
      onClick={(event) => {
        if (loading) {
          event.preventDefault();
          return;
        }
        onPress?.();
      }}
    >
      {loading ? <span className={cx(buttonStyles.spinner, buttonStyles[`spinner-${size}`])} aria-hidden="true" /> : <Icon name={icon} size={size} />}
      <span className={buttonStyles.hidden}>{label}</span>
      {loading && <span className={buttonStyles.hidden}>{buttonLoadingText}</span>}
    </button>
  );
}
