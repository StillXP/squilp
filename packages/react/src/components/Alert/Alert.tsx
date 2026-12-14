import { alertIcons, alertInterrupts, alertWords, type AlertProps as SharedAlertProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import type { ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { Icon } from '../Icon/Icon.js';
import { IconButton } from '../IconButton/IconButton.js';
import styles from './Alert.module.css';

export type AlertProps = SharedAlertProps<ReactNode>;

// A message about the page or a task, such as "Match moved to court 3"
// (0106). The tone's icon says what kind it is, not the color alone. With
// announce, it is a live region when it appears: role alert for warning and
// danger, which interrupts, and role status for info and success.
export function Alert({ children, title, tone = 'info', announce = false, action, onDismiss }: AlertProps) {
  const role = announce ? (alertInterrupts(tone) ? 'alert' : 'status') : undefined;
  return (
    <div role={role} className={cx(styles.alert, styles[tone])}>
      <span className={styles.icon}>
        <Icon name={alertIcons[tone]} color={tone} />
      </span>
      <div className={styles.body}>
        {title && <p className={cx(textStyles['strong-md'], styles.title)}>{title}</p>}
        <div className={cx(textStyles['body-md'], styles.message)}>{children}</div>
        {action && <div className={styles.action}>{action}</div>}
      </div>
      {onDismiss && (
        <span className={styles.dismiss}>
          <IconButton icon="close" label={alertWords.dismiss} variant="tertiary" size="sm" onPress={onDismiss} />
        </span>
      )}
    </div>
  );
}
