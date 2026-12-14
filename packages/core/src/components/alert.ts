import type { IconName } from '../icons.js';

export const alertTones = ['info', 'success', 'warning', 'danger'] as const;
export type AlertTone = (typeof alertTones)[number];

// The icon each tone shows, so the meaning is never color alone
// (decision record 0106), the same as Badge's status icons.
export const alertIcons: Record<AlertTone, IconName> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'error',
};

// The words an Alert says, in one place for translation (0053).
export const alertWords = {
  dismiss: 'Dismiss',
} as const;

// Whether an announced alert interrupts: warning and danger do, as role
// alert; info and success wait, as role status (decision record 0106).
export const alertInterrupts = (tone: AlertTone) => tone === 'warning' || tone === 'danger';

// The props Alert has on every platform (decision record 0106). Node is each
// platform's React node type.
export interface AlertProps<Node> {
  /** The message: a sentence or two. Text, or text with a Link. */
  children: Node;
  /** A short title before the message, such as "Match moved". */
  title?: string;
  /**
   * The color role and icon.
   * @default info
   */
  tone?: AlertTone;
  /**
   * Announces the alert when it appears. Use it for an alert that appears after the page loads, such as after saving; leave it off for one that is there from the start.
   * @default false
   */
  announce?: boolean;
  /** One action under the message, such as a Button or Link. */
  action?: Node;
  /** Shows a dismiss button and is called when it is pressed. Move focus somewhere sensible after it. */
  onDismiss?: () => void;
}
