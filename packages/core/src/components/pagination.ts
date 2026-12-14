// The words Pagination says, in English for now (0053, 0120).
export const paginationWords = {
  /** The navigation's name when label is left out. */
  label: 'Pagination',
  previous: 'Previous',
  next: 'Next',
  /** A page number's name for screen readers. */
  page: (page: number) => `Page ${page}`,
};

/**
 * The pages Pagination shows, in order, with 'gap' where pages are left out
 * (decision record 0120): the first, the last, and the current page with one
 * on each side. Seven entries at most, so it fits a phone.
 */
export function paginationRange(value: number, count: number): (number | 'gap')[] {
  const last = Math.max(1, Math.floor(count));
  const current = Math.min(Math.max(1, Math.floor(value)), last);
  if (last <= 7) return Array.from({ length: last }, (_, index) => index + 1);
  // Near either end, five pages run from that end, so there is one gap.
  const [start, end] = current <= 4 ? [2, 5] : current >= last - 3 ? [last - 4, last - 1] : [current - 1, current + 1];
  const middle = Array.from({ length: end - start + 1 }, (_, index) => start + index);
  return [1, ...(start > 2 ? ['gap' as const] : []), ...middle, ...(end < last - 1 ? ['gap' as const] : []), last];
}

// The props Pagination has on the web (decision record 0120). It is web only:
// apps on iOS and Android load more as people scroll.
export interface PaginationProps {
  /** How many pages there are. */
  count: number;
  /** The current page, from 1, when the parent controls it. */
  value?: number;
  /**
   * The page it starts on, when Pagination keeps its own.
   * @default 1
   */
  defaultValue?: number;
  /** Called with the new page after one is chosen. */
  onValueChange?: (value: number) => void;
  /** Makes each page a link to the address this returns, such as `/results?page=2`. Without it, pages are buttons. */
  href?: (page: number) => string;
  /**
   * Names the navigation for screen readers.
   * @default Pagination
   */
  label?: string;
}
