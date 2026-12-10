import type { SizeClass } from '../size-class.js';

// Grid's own gaps: space.stack between rows and space.inline between columns,
// so they stop at lg. Without one, the gap is the layout grid's gutter (0068).
export const gridGaps = ['xs', 'sm', 'md', 'lg'] as const;
export type GridGap = (typeof gridGaps)[number];

export type GridColumnsBySizeClass = Record<SizeClass, number>;
export type GridColumns = number | GridColumnsBySizeClass;

// The props Grid has on every platform (decision records 0067, 0068 and 0069).
// Node is each platform's React node type.
export interface GridProps<Node> {
  /** The cells, one per child, in reading order. */
  children: Node;
  /**
   * The number of columns, 1 to 12: one number, or one for each size class of the grid's own width. Without it, the layout grid's 4, 8 and 12.
   */
  columns?: number | { compact: number; medium: number; expanded: number };
  /** The space between cells. Without it, the layout grid's gutter for the grid's size class. */
  gap?: GridGap;
}

export const maxGridColumns = 12;

function checkColumns(count: number): number {
  if (!Number.isInteger(count) || count < 1 || count > maxGridColumns) {
    throw new RangeError(`A grid has 1 to ${maxGridColumns} columns, not ${count}`);
  }
  return count;
}

// The columns for each size class, or undefined to use the layout grid's.
// Web and React Native both read it, so both check the same way.
export function gridColumnsBySizeClass(columns: GridColumns | undefined): GridColumnsBySizeClass | undefined {
  if (columns === undefined) return undefined;
  if (typeof columns === 'number') {
    const count = checkColumns(columns);
    return { compact: count, medium: count, expanded: count };
  }
  return {
    compact: checkColumns(columns.compact),
    medium: checkColumns(columns.medium),
    expanded: checkColumns(columns.expanded),
  };
}
