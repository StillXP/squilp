import type { IconName } from '../icons.js';

// The tones a Badge takes, from the color roles (decision record 0104). live
// is for a match in play: its word says so, never the color alone.
export const badgeTones = ['neutral', 'accent', 'info', 'success', 'warning', 'danger', 'live'] as const;
export type BadgeTone = (typeof badgeTones)[number];

export const badgeVariants = ['subtle', 'solid'] as const;
export type BadgeVariant = (typeof badgeVariants)[number];

export const badgeSizes = ['sm', 'md'] as const;
export type BadgeSize = (typeof badgeSizes)[number];

// The icon each status tone shows before its words by default, so the meaning
// is never color alone (0104, from Lock In's Tag).
export const badgeIcons: Partial<Record<BadgeTone, IconName>> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'error',
};

// The props Badge has on every platform (decision record 0104).
export interface BadgeProps {
  /** The words, one or two, such as "Final" or "Live". */
  children: string;
  /**
   * The color role.
   * @default neutral
   */
  tone?: BadgeTone;
  /**
   * subtle is a tinted background; solid is the full color, for one badge that must stand out.
   * @default subtle
   */
  variant?: BadgeVariant;
  /**
   * The size.
   * @default md
   */
  size?: BadgeSize;
  /** An icon before the words, in place of the status tone's own. */
  icon?: IconName;
  /**
   * Shows the icon. Turn it off only when the words say the status alone.
   * @default true
   */
  showIcon?: boolean;
}
