'use client';

import { buttonLoadingText, type ButtonProps as SharedButtonProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { cx } from '../../internal/cx.js';
import { popoverButtonProps, usePopoverTrigger } from '../../internal/popover-trigger.js';
import { useTooltipDescription } from '../../internal/tooltip-trigger.js';
import { Icon } from '../Icon/Icon.js';
import styles from './Button.module.css';

export type ButtonProps = SharedButtonProps;

const iconSizes = { sm: 'sm', md: 'md', lg: 'lg' } as const;

// Triggers an action (0076, from Lock In's Button). Loading keeps the button
// focusable and ignores presses; disabled takes it out of the tab order.
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  iconStart,
  iconEnd,
  loading = false,
  disabled = false,
  fullWidth = false,
  onPress,
  type = 'button',
}: ButtonProps) {
  const iconSize = iconSizes[size];
  // Popover, when this button opens one, adds its target, state and anchor (0083).
  const trigger = usePopoverTrigger();
  // Tooltip, when it explains this button, describes it (0107).
  const describedBy = useTooltipDescription(children);
  return (
    <button
      {...popoverButtonProps(trigger)}
      aria-describedby={describedBy}
      type={type}
      className={cx(
        styles.button,
        styles[variant],
        styles[size],
        textStyles[size === 'sm' ? 'label-md' : 'label-lg'],
        fullWidth && styles.fullWidth,
        loading && styles.loading,
      )}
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
      {loading ? <span className={cx(styles.spinner, styles[`spinner-${iconSize}`])} aria-hidden="true" /> : iconStart && <Icon name={iconStart} size={iconSize} />}
      <span>{children}</span>
      {iconEnd && !loading && <Icon name={iconEnd} size={iconSize} />}
      {loading && <span className={styles.hidden}>{buttonLoadingText}</span>}
    </button>
  );
}
