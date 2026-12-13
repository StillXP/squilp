export const linkVariants = ['inline', 'standalone', 'subtle'] as const;
export type LinkVariant = (typeof linkVariants)[number];

// What an external link adds for screen readers: hidden text on the web, a hint
// on React Native, where the link leaves the app for the browser. English for
// now, with the other words Squilp says, so translation is one place (0053).
export const linkExternalText = 'opens in a new tab';
export const linkExternalHint = 'Opens in your browser';

// The props Link has on every platform (decision record 0080).
export interface LinkProps {
  /** The visible text, which is also the link's name. Say where it goes: "View the bracket", not "Click here". */
  children: string;
  /** Where the link goes. On React Native it opens with the system's handler unless onPress is set. */
  href: string;
  /**
   * inline sits in a sentence and takes the text style around it. standalone stands on its own line, with a next arrow. subtle is a muted inline link, for footers and details.
   * @default inline
   */
  variant?: LinkVariant;
  /**
   * The link leaves the app or site. It shows the external icon, opens in a new tab on the web and tells screen readers so.
   * @default false
   */
  external?: boolean;
  /**
   * Called in place of following href, for an app's own routing. On the web, a click with a modifier key or the middle button still follows href, so a new tab keeps working.
   */
  onPress?: () => void;
}
