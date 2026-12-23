import {
  dataTableRows,
  dataTableValue,
  dataTableWords,
  nextDataTableSort,
  type DataTableColumn,
  type DataTableProps as SharedDataTableProps,
  type DataTableSort,
} from '@squilp/core';
import type { ReactNode } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, Text as NativeText, View } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { useSizeClass } from '../../hooks/useSizeClass.js';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';
import { Spinner } from '../Spinner/Spinner.js';

export type DataTableProps<Row> = SharedDataTableProps<Row, ReactNode>;
type Column<Row> = DataTableColumn<Row, ReactNode>;

// A cell in the scroll layout is at least three large controls wide, so a
// header and its value fit while the table scrolls sideways.
const scrollCell = theme.size.control.lg * 3;

// Rows of records (0124). In the compact size class, each row is a card of
// labeled values under a row of sort buttons, unless compactLayout is scroll;
// wider, it is a grid with a header row. Sorting is announced, as on the web.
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
  const colors = useColors();
  const compact = useSizeClass() === 'compact';
  const [sortState, setSortState] = useControllableState<DataTableSort | null>({ value: sort, defaultValue: defaultSort, onChange: (next) => next && onSortChange?.(next) });
  const [chosen, setChosen] = useControllableState({ value: selected, defaultValue: defaultSelected, onChange: onSelectedChange });
  const shown = manual ? rows : dataTableRows(rows, columns, { sort: sortState, query });
  const keys = shown.map(rowKey);
  const chosenSet = new Set(chosen);
  const all = keys.length > 0 && keys.every((key) => chosenSet.has(key));
  const some = !all && keys.some((key) => chosenSet.has(key));
  const header = columns.find((column) => column.rowHeader);
  const stacked = compact && compactLayout === 'stack';
  const width = compact && compactLayout === 'scroll' ? { minWidth: scrollCell } : { flex: 1 };

  const press = (column: Column<Row>) => {
    const next = nextDataTableSort(sortState, column.key);
    setSortState(next);
    AccessibilityInfo.announceForAccessibility(dataTableWords.sorted(column.header, next.direction));
  };
  const toggle = (key: string) => setChosen(chosenSet.has(key) ? chosen.filter((entry) => entry !== key) : [...chosen, key]);
  const toggleAll = () => setChosen(all ? chosen.filter((entry) => !keys.includes(entry)) : [...new Set([...chosen, ...keys])]);
  const selectAll = selectable && <Box label={dataTableWords.selectAll} checked={all} indeterminate={some} onPress={toggleAll} disabled={keys.length === 0} />;
  const sortButton = (column: Column<Row>) => (
    <SortButton key={column.key} header={column.header} direction={sortState?.key === column.key ? sortState.direction : undefined} end={column.align === 'end'} onPress={() => press(column)} />
  );
  const value = (row: Row, column: Column<Row>, style?: object) => {
    const content = column.cell ? column.cell(row) : String(dataTableValue(row, column) ?? '');
    return typeof content === 'string' || typeof content === 'number' ? (
      <NativeText style={[theme.text.body.md, { color: colors.textDefault, fontVariant: column.align === 'end' ? ['tabular-nums'] : undefined }, style]}>{content}</NativeText>
    ) : (
      content
    );
  };
  const blank = (row: Row, column: Column<Row>) => {
    if (!column.cell) return false;
    const content = column.cell(row);
    return content === null || content === undefined || content === false;
  };
  const rowLabel = (row: Row, key: string) => (header ? String(dataTableValue(row, header) ?? key) : key);
  const line = { borderBottomWidth: theme.border.width.thin, borderBottomColor: colors.borderDefault };
  const pad = { paddingVertical: theme.space.inset.sm, paddingHorizontal: theme.space.inset.md };

  let body: ReactNode;
  if (loading) {
    body = (
      <View style={{ alignItems: 'center', padding: theme.space.inset.lg }}>
        <Spinner label={dataTableWords.loading} />
      </View>
    );
  } else if (shown.length === 0) {
    body = (
      <View style={{ alignItems: 'center', padding: theme.space.inset.lg }}>
        {empty ?? <NativeText style={[theme.text.body.md, { color: colors.textMuted }]}>{query?.trim() && rows.length > 0 ? dataTableWords.noMatches : dataTableWords.empty}</NativeText>}
      </View>
    );
  } else if (stacked) {
    body = (
      <View style={{ gap: theme.space.stack.sm }}>
        {shown.map((row, index) => {
          const key = keys[index]!;
          const isChosen = chosenSet.has(key);
          return (
            <View
              key={key}
              aria-selected={selectable ? isChosen : undefined}
              style={{
                gap: theme.space.stack.xs,
                padding: theme.space.inset.md,
                borderWidth: theme.border.width.thin,
                borderColor: colors.borderDefault,
                borderRadius: theme.radius.container,
                backgroundColor: isChosen ? colors.backgroundAccentSubtle : undefined,
              }}
            >
              {(header || selectable) && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.inline.sm }}>
                  <View style={{ flex: 1 }}>{header && value(row, header, theme.text.label.md)}</View>
                  {selectable && <Box label={dataTableWords.selectRow(rowLabel(row, key))} checked={isChosen} onPress={() => toggle(key)} />}
                </View>
              )}
              {columns
                // A cell that gave null has no line in its card (0154).
                .filter((column) => !column.rowHeader && !blank(row, column))
                .map((column) => (
                  <View key={column.key} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: theme.space.inline.md }}>
                    <NativeText style={[theme.text.body.md, { color: colors.textMuted }]}>{column.header}</NativeText>
                    {value(row, column)}
                  </View>
                ))}
            </View>
          );
        })}
      </View>
    );
  } else {
    const grid = (
      <View style={{ borderWidth: theme.border.width.thin, borderColor: colors.borderDefault, borderRadius: theme.radius.container, overflow: 'hidden' }}>
        <View style={[{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.backgroundSubtle }, line]}>
          {selectable && <View style={pad}>{selectAll}</View>}
          {columns.map((column) => (
            <View key={column.key} style={[pad, width, { alignItems: column.align === 'end' ? 'flex-end' : 'flex-start' }]}>
              {column.sortable ? sortButton(column) : <NativeText style={[theme.text.label.md, { color: colors.textMuted }]}>{column.header}</NativeText>}
            </View>
          ))}
        </View>
        {shown.map((row, index) => {
          const key = keys[index]!;
          const isChosen = chosenSet.has(key);
          return (
            <View
              key={key}
              aria-selected={selectable ? isChosen : undefined}
              style={[{ flexDirection: 'row', alignItems: 'center', backgroundColor: isChosen ? colors.backgroundAccentSubtle : undefined }, index < shown.length - 1 && line]}
            >
              {selectable && (
                <View style={pad}>
                  <Box label={dataTableWords.selectRow(rowLabel(row, key))} checked={isChosen} onPress={() => toggle(key)} />
                </View>
              )}
              {columns.map((column) => (
                <View key={column.key} style={[pad, width, { alignItems: column.align === 'end' ? 'flex-end' : 'flex-start' }]}>
                  {value(row, column)}
                </View>
              ))}
            </View>
          );
        })}
      </View>
    );
    body = compact ? (
      <ScrollView horizontal accessibilityLabel={caption}>
        {grid}
      </ScrollView>
    ) : (
      grid
    );
  }

  return (
    <View aria-label={caption} aria-busy={loading} style={{ gap: theme.space.stack.sm }}>
      {!hideCaption && <NativeText style={[theme.text.heading.xs, { color: colors.textDefault }]}>{caption}</NativeText>}
      {stacked && !loading && shown.length > 0 && (selectable || columns.some((column) => column.sortable)) && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.space.inline.md }}>
          {selectAll}
          {columns.filter((column) => column.sortable).map(sortButton)}
        </View>
      )}
      {body}
    </View>
  );
}

// A sortable header: a button that says its order, with an arrow.
function SortButton({ header, direction, end, onPress }: { header: string; direction?: 'ascending' | 'descending'; end: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      role="button"
      aria-label={header}
      aria-selected={direction !== undefined}
      accessibilityValue={direction ? { text: direction } : undefined}
      accessibilityHint={dataTableWords.sortBy(header)}
      onPress={onPress}
      style={{ flexDirection: end ? 'row-reverse' : 'row', alignItems: 'center', gap: theme.space.inline.xs, minHeight: theme.size.target.min }}
    >
      <NativeText style={[theme.text.label.md, { color: direction ? colors.textDefault : colors.textMuted }]}>{header}</NativeText>
      <View style={{ transform: [{ rotate: direction === 'ascending' ? '180deg' : '0deg' }] }}>
        <CurrentColorContext.Provider value={direction ? 'textAccent' : 'textMuted'}>
          <Icon name={direction ? 'expand' : 'sort'} size="sm" />
        </CurrentColorContext.Provider>
      </View>
    </Pressable>
  );
}

// A row's checkbox: Checkbox's box, named for screen readers only.
function Box({ label, checked, indeterminate = false, onPress, disabled = false }: { label: string; checked: boolean; indeterminate?: boolean; onPress: () => void; disabled?: boolean }) {
  const colors = useColors();
  const filled = checked || indeterminate;
  return (
    <Pressable
      role="checkbox"
      aria-label={label}
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      // The box is size.icon.md; the slop makes the pressable area size.target.min.
      hitSlop={(theme.size.target.min - theme.size.icon.md) / 2}
      style={{
        width: theme.size.icon.md,
        height: theme.size.icon.md,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: theme.border.width.thick,
        borderRadius: theme.radius.control / 2,
        borderColor: disabled ? colors.borderDisabled : filled ? colors.borderAccent : colors.borderStrong,
        backgroundColor: disabled ? colors.backgroundDisabled : filled ? colors.backgroundAccent : colors.backgroundRaised,
      }}
    >
      {filled && (
        <CurrentColorContext.Provider value="textOnAccent">
          <Icon name={indeterminate ? 'mixed' : 'confirm'} size="sm" />
        </CurrentColorContext.Provider>
      )}
    </Pressable>
  );
}
