export const avatarSizes = ['sm', 'md', 'lg'] as const;
export type AvatarSize = (typeof avatarSizes)[number];

export const avatarShapes = ['circle', 'square'] as const;
export type AvatarShape = (typeof avatarShapes)[number];

// The initials an Avatar shows without an image: the first letter of the
// first two words, in capitals (decision record 0112). "Net Gains VC" is NG.
export const avatarInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0] ?? '')
    .join('')
    .toLocaleUpperCase();

// The props Avatar has on every platform (decision record 0112).
export interface AvatarProps {
  /** Whose picture it is: a person or a team. It names the image and gives the initials. */
  name: string;
  /** The image's address. Without it, or when it fails to load, Avatar shows the initials. */
  src?: string;
  /**
   * The size, from the size.control tokens, so it lines up with controls in a row.
   * @default md
   */
  size?: AvatarSize;
  /**
   * circle for people; square, with the control radius, for team crests.
   * @default circle
   */
  shape?: AvatarShape;
  /**
   * Hides it from screen readers, when the name is written next to it.
   * @default false
   */
  decorative?: boolean;
}
