// The words Data table says, in English for now (0053, 0124).
export const dataTableWords = {
  selectAll: 'Select all rows',
  /** A row checkbox's name, from the row's header cell, such as "Select Sandstorm". */
  selectRow: (row: string) => `Select ${row}`,
  /** Said after the sort changes. */
  sorted: (header: string, direction: DataTableSortDirection) => `Sorted by ${header}, ${direction}`,
  /** A sortable header's hint on iOS and Android, such as "Sort by Won". */
  sortBy: (header: string) => `Sort by ${header}`,
  loading: 'Loading',
  /** Shown when there are no rows, unless empty is given. */
  empty: 'No rows',
  /** Shown when query leaves no rows. */
  noMatches: 'No rows match',
};

export type DataTableSortDirection = 'ascending' | 'descending';

// Which column the rows are sorted by, and which way.
export interface DataTableSort {
  /** The key of the column the rows are sorted by. */
  key: string;
  /** Which way the rows are sorted. */
  direction: DataTableSortDirection;
}

// A cell's plain value, for sorting and filtering.
export type DataTableValue = string | number | Date | null | undefined;

// One column of a Data table (decision record 0124). Node is each platform's
// React node type.
export interface DataTableColumn<Row, Node> {
  /** Tells columns apart, and reads row[key] when value is left out. */
  key: string;
  /** The column's header, and each cell's label in the stacked layout. */
  header: string;
  /** What the cell shows. Without it, the cell shows the value. Give null for an empty cell: a card on a phone leaves out its line. */
  cell?: (row: Row) => Node;
  /** The cell's plain value, for sorting and filtering. Without it, row[key]. */
  value?: (row: Row) => DataTableValue;
  /**
   * Lets people sort by this column.
   * @default false
   */
  sortable?: boolean;
  /**
   * Where the cell's content sits. Use end for numbers, so the digits line up.
   * @default start
   */
  align?: 'start' | 'end';
  /**
   * Makes this column's cells name their rows, such as a team's name. Give one column it. As the first column, it stays in place when the table scrolls sideways.
   * @default false
   */
  rowHeader?: boolean;
}

// The props Data table has on every platform (decision record 0124).
export interface DataTableProps<Row, Node> {
  /** The columns, in order. Type a list kept in a variable, as in `const columns: DataTableColumn<Row>[] = […]`, so align keeps its exact value. */
  columns: DataTableColumn<Row, Node>[];
  /** The rows. */
  rows: Row[];
  /** A unique, lasting key for each row, such as its ID. */
  rowKey: (row: Row) => string;
  /** Names the table, such as "Pool A standings". It is shown above the table unless hideCaption. */
  caption: string;
  /**
   * Hides the caption, which screen readers still read. Use it when a heading just above says the same.
   * @default false
   */
  hideCaption?: boolean;
  /** The sort, when the parent controls it. */
  sort?: DataTableSort | null;
  /**
   * The sort it starts with, when Data table keeps its own.
   * @default null
   */
  defaultSort?: DataTableSort | null;
  /** Called with the new sort after a header is pressed. */
  onSortChange?: (sort: DataTableSort) => void;
  /** Shows only rows with a value containing this text, ignoring case. Pair it with a Search field. */
  query?: string;
  /**
   * Shows rows as given, for rows sorted and filtered elsewhere, such as on a server.
   * @default false
   */
  manual?: boolean;
  /**
   * Adds a checkbox to each row, and one to select them all.
   * @default false
   */
  selectable?: boolean;
  /** The keys of the selected rows, when the parent controls them. */
  selected?: string[];
  /**
   * The rows selected at first, when Data table keeps its own.
   * @default []
   */
  defaultSelected?: string[];
  /** Called with the selected rows' keys after a checkbox changes. */
  onSelectedChange?: (selected: string[]) => void;
  /**
   * Shows a spinner in place of the rows.
   * @default false
   */
  loading?: boolean;
  /** Shown when there are no rows. Without it, "No rows", or "No rows match" when query leaves none. */
  empty?: Node;
  /**
   * How it fits a compact screen, such as a phone: each row as a card of labeled values, or the table scrolling sideways.
   * @default stack
   */
  compactLayout?: 'stack' | 'scroll';
}

// A cell's plain value: the column's value, or row[key].
export function dataTableValue<Row>(row: Row, column: Pick<DataTableColumn<Row, unknown>, 'key' | 'value'>): DataTableValue {
  if (column.value) return column.value(row);
  const value = (row as Record<string, unknown>)[column.key];
  return typeof value === 'string' || typeof value === 'number' || value instanceof Date ? value : value == null ? value : String(value);
}

const compare = (a: DataTableValue, b: DataTableValue) => {
  if (a == null || a === '') return b == null || b === '' ? 0 : 1;
  if (b == null || b === '') return -1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
};

const text = (value: DataTableValue) => (value instanceof Date ? value.toISOString() : value == null ? '' : String(value));

/**
 * The rows Data table shows (decision record 0124): those with a value
 * containing query, ignoring case, then sorted by the sort's column. Empty
 * values sort last either way, and equal rows keep their order.
 */
export function dataTableRows<Row>(rows: Row[], columns: Pick<DataTableColumn<Row, unknown>, 'key' | 'value'>[], { sort, query }: { sort?: DataTableSort | null; query?: string } = {}): Row[] {
  const needle = query?.trim().toLocaleLowerCase() ?? '';
  const shown = needle ? rows.filter((row) => columns.some((column) => text(dataTableValue(row, column)).toLocaleLowerCase().includes(needle))) : [...rows];
  const column = sort && columns.find((entry) => entry.key === sort.key);
  if (!sort || !column) return shown;
  const sign = sort.direction === 'ascending' ? 1 : -1;
  return shown
    .map((row, index) => ({ row, index, value: dataTableValue(row, column) }))
    .sort((a, b) => {
      const empty = (value: DataTableValue) => value == null || value === '';
      if (empty(a.value) || empty(b.value)) return compare(a.value, b.value) || a.index - b.index;
      return compare(a.value, b.value) * sign || a.index - b.index;
    })
    .map((entry) => entry.row);
}

// The sort after a header is pressed: ascending first, then the other way.
export function nextDataTableSort(sort: DataTableSort | null | undefined, key: string): DataTableSort {
  return sort?.key === key && sort.direction === 'ascending' ? { key, direction: 'descending' } : { key, direction: 'ascending' };
}
