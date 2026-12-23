'use client';

import {
  dataTableRows,
  dataTableValue,
  dataTableWords,
  nextDataTableSort,
  type DataTableColumn,
  type DataTableProps as SharedDataTableProps,
  type DataTableSort,
} from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import checkboxStyles from '../Checkbox/Checkbox.module.css';
import { Icon } from '../Icon/Icon.js';
import { Spinner } from '../Spinner/Spinner.js';
import styles from './DataTable.module.css';

export type DataTableProps<Row> = SharedDataTableProps<Row, ReactNode>;

// Rows of records in columns (0124): a table with a caption, sortable headers
// that say their order with aria-sort, row checkboxes with one for all, and a
// polite announcement after each sort. Its region scrolls and takes focus, so
// keyboards can scroll it, and the header row sticks inside it. Below the
// medium size class, a container query turns each row into a card of labeled
// values; explicit roles keep the table's meaning when its display changes.
// When the first column names the rows, it stays in place as the table
// scrolls sideways, and a card leaves out a line whose cell gave null (0154).
export function DataTable<Row>({
  columns,
  rows,
  rowKey,
  caption,
  hideCaption = false,
  sort,
  defaultSort = null,
  onSortChange,
  query,
  manual = false,
  selectable = false,
  selected,
  defaultSelected = [],
  onSelectedChange,
  loading = false,
  empty,
  compactLayout = 'stack',
}: DataTableProps<Row>) {
  const id = useId();
  const [sortState, setSortState] = useControllableState<DataTableSort | null>({ value: sort, defaultValue: defaultSort, onChange: (next) => next && onSortChange?.(next) });
  const [chosen, setChosen] = useControllableState({ value: selected, defaultValue: defaultSelected, onChange: onSelectedChange });
  const [announcement, setAnnouncement] = useState('');
  const shown = manual ? rows : dataTableRows(rows, columns, { sort: sortState, query });
  const keys = shown.map(rowKey);
  const chosenSet = new Set(chosen);
  const all = keys.length > 0 && keys.every((key) => chosenSet.has(key));
  const some = !all && keys.some((key) => chosenSet.has(key));
  const header = columns.find((column) => column.rowHeader);
  const pinned = columns[0]?.rowHeader === true;
  const span = columns.length + (selectable ? 1 : 0);

  const press = (column: DataTableColumn<Row, ReactNode>) => {
    const next = nextDataTableSort(sortState, column.key);
    setSortState(next);
    setAnnouncement(dataTableWords.sorted(column.header, next.direction));
  };
  const toggle = (key: string) => setChosen(chosenSet.has(key) ? chosen.filter((entry) => entry !== key) : [...chosen, key]);
  const toggleAll = () => setChosen(all ? chosen.filter((entry) => !keys.includes(entry)) : [...new Set([...chosen, ...keys])]);

  return (
    <div className={cx(styles.dataTable, compactLayout === 'stack' && styles.stack, pinned && styles.pinned, selectable && styles.selectable)}>
      <div className={styles.region} role="region" aria-labelledby={`${id}-caption`} tabIndex={0}>
        <table role="table" className={cx(styles.table, textStyles['body-md'])} aria-busy={loading || undefined}>
          <caption id={`${id}-caption`} className={cx(styles.caption, textStyles['heading-xs'], hideCaption && styles.hidden)}>
            {caption}
          </caption>
          <thead role="rowgroup" className={styles.head}>
            <tr role="row">
              {selectable && (
                <th role="columnheader" scope="col" className={styles.select}>
                  <Box label={dataTableWords.selectAll} checked={all} indeterminate={some} onChange={toggleAll} disabled={keys.length === 0} />
                </th>
              )}
              {columns.map((column) => {
                const active = sortState?.key === column.key ? sortState.direction : undefined;
                return (
                  <th
                    key={column.key}
                    role="columnheader"
                    scope="col"
                    className={cx(styles.header, textStyles['label-md'], column.align === 'end' && styles.end)}
                    aria-sort={column.sortable ? (active ?? 'none') : undefined}
                  >
                    {column.sortable ? (
                      <button type="button" className={cx(styles.sort, textStyles['label-md'])} onClick={() => press(column)}>
                        {column.header}
                        <span className={cx(styles.arrow, active && styles.active, active === 'ascending' && styles.up)} aria-hidden="true">
                          <Icon name={active ? 'expand' : 'sort'} size="sm" />
                        </span>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {loading ? (
              <tr role="row">
                <td role="cell" colSpan={span} className={styles.status}>
                  <Spinner label={dataTableWords.loading} />
                </td>
              </tr>
            ) : shown.length === 0 ? (
              <tr role="row">
                <td role="cell" colSpan={span} className={cx(styles.status, styles.muted)}>
                  {empty ?? (query?.trim() && rows.length > 0 ? dataTableWords.noMatches : dataTableWords.empty)}
                </td>
              </tr>
            ) : (
              shown.map((row, index) => {
                const key = keys[index]!;
                const isChosen = chosenSet.has(key);
                return (
                  <tr key={key} role="row" className={cx(styles.row, isChosen && styles.chosen)} aria-selected={selectable ? isChosen : undefined}>
                    {selectable && (
                      <td role="cell" className={styles.select}>
                        <Box label={dataTableWords.selectRow(header ? String(dataTableValue(row, header) ?? key) : key)} checked={isChosen} onChange={() => toggle(key)} />
                      </td>
                    )}
                    {columns.map((column) => {
                      const Cell = column.rowHeader ? 'th' : 'td';
                      const content = column.cell ? column.cell(row) : String(dataTableValue(row, column) ?? '');
                      const blank = content === null || content === undefined || content === false;
                      return (
                        <Cell
                          key={column.key}
                          role={column.rowHeader ? 'rowheader' : 'cell'}
                          scope={column.rowHeader ? 'row' : undefined}
                          data-label={column.header}
                          data-empty={blank || undefined}
                          className={cx(styles.cell, column.rowHeader && cx(styles.rowHeader, textStyles['body-md']), column.align === 'end' && styles.end)}
                        >
                          {content}
                        </Cell>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <span className={styles.hidden} aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}

// A row's checkbox: Checkbox's drawn box over the browser's own, named for
// screen readers only, as a row has no room for a visible label.
function Box({ label, checked, indeterminate = false, onChange, disabled = false }: { label: string; checked: boolean; indeterminate?: boolean; onChange: () => void; disabled?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  });
  return (
    <span className={checkboxStyles.control}>
      <input ref={input} type="checkbox" className={checkboxStyles.input} aria-label={label} checked={checked} disabled={disabled} onChange={onChange} />
      <span className={checkboxStyles.box} aria-hidden="true">
        {indeterminate ? <Icon name="mixed" size="sm" /> : checked && <Icon name="confirm" size="sm" />}
      </span>
    </span>
  );
}
