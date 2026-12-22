// The words Breadcrumbs says, in English for now (0053, 0119).
export const breadcrumbsWords = {
  /** The navigation's name when label is left out. */
  label: 'Breadcrumbs',
  /** The name of the menu that opens from the current page (0143). */
  siblings: 'Pages at this level',
};

// One page in the menu that opens from the current page (decision record 0143).
export interface BreadcrumbSibling {
  /** Tells pages apart; it is not shown. */
  key: string;
  /** The page's name, as its heading says it. */
  label: string;
  /** Where the page is. */
  href?: string;
  /** Called in place of following href, for an app's own routing, as on Link. */
  onPress?: () => void;
  /**
   * Marks the page people are on.
   * @default false
   */
  current?: boolean;
}

// One step of Breadcrumbs (decision records 0119 and 0143).
export interface BreadcrumbItem {
  /** The page's name, as its heading says it. */
  label: string;
  /** Where the step goes. Leave it out on the last step, the current page. */
  href?: string;
  /** Called in place of following href, for an app's own routing, as on Link. */
  onPress?: () => void;
  /** On the last step only: every page at its level, in order, the current one too. The step then opens a menu of them. */
  siblings?: BreadcrumbSibling[];
}

// The props Breadcrumbs has on the web (decision record 0119). It is web only:
// apps on iOS and Android go back with the Top app bar's back button.
export interface BreadcrumbsProps {
  /** The path from the top of the site to the current page, which comes last. */
  items: BreadcrumbItem[];
  /**
   * Names the navigation for screen readers.
   * @default Breadcrumbs
   */
  label?: string;
}
