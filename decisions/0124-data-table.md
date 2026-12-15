# 0124: Data table

Status: Accepted · Date: 2026-12-14

## Context

Wave 4 ends with Data table: sorting, filtering, sticky headers, row selection, and a stacked layout on phones (plan, Data display). VolleyXP needs it for pool standings, team rosters and the organizer's lists of players. Lock In had a DataTable, which the audit marked Rework. It sorted, selected rows with a select-all box, had a caption, a row header column and an announcement after sorting. It also had `density`, `striped` and `stickyHeader` props, and on phones it only scrolled sideways.

## Options considered

- **Rows:** the component draws the rows it is given, or it also sorts and filters them. Sorting and filtering inside, with `manual` for rows a server has already sorted and filtered, saves each screen the same code.
- **Filtering:** a search field inside the table, or a `query` prop the app sets from its own Search field. The prop keeps the field where the screen's layout puts it and the table free of input.
- **Phones:** scroll sideways, as Lock In did, or stack each row as a card of labeled values. Cards read without scrolling, so stacking is the default; `compactLayout="scroll"` keeps the table for wide data people compare across rows.
- **Lock In's props:** `density` repeats the density modes of the tokens, `striped` adds lines the row borders already draw, and a sticky header needs no prop when the header always sticks inside the table's region.
- **Selection checkbox:** Squilp's Checkbox, which has a visible label, or its box alone with a label for screen readers only.

## Decision

- **Props:** `columns` (`{ key, header, cell?, value?, sortable?, align?, rowHeader? }`), `rows`, `rowKey`, `caption`, `hideCaption`, `sort`/`defaultSort`/`onSortChange`, `query`, `manual`, `selectable`, `selected`/`defaultSelected`/`onSelectedChange`, `loading`, `empty` and `compactLayout` (`stack` by default, or `scroll`). Shared in `packages/core/src/components/data-table.ts`, with `dataTableRows` (filters by `query`, sorts stably, with empty values last) and `nextDataTableSort` (ascending, then descending). The English words are in `dataTableWords` (0053).
- **Web:** a table named by its caption in a focusable region that scrolls both ways. The header sticks to the top of the region. A sortable header is a button inside a column header with `aria-sort`, and sorting is announced in a live region. Numbers align to the end in tabular figures. Selected rows are `color.background.accent-subtle`. Below 40rem of its container, each row is a card of labeled values under a row of sort buttons, unless `compactLayout` is `scroll`.
- **iOS and Android:** the same, by size class: in the compact class, cards under sort buttons, or a grid that scrolls sideways; wider, a grid with a header row. Sorting is announced with `announceForAccessibility`. Row checkboxes are checkboxes with `aria-checked`, and select-all is `mixed` when some rows are selected.
- **Checkbox:** Checkbox's box alone, with `aria-label` from `dataTableWords`, because the row header already names the row on screen.
- **Dropped from Lock In:** `density`, `striped` and `stickyHeader`. **Added:** `query`, `manual`, `loading`, `empty` and `compactLayout`.
- **Figma:** Table checkbox, Table header cell (`sort`, `align`) and Table cell (`align`, `selected`) sets, and a Data table set (`layout` table or stacked, `selectable`) built from them by `packages/core/figma`.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Rows are drawn all at once. A table of hundreds of rows should page with Pagination, or use `manual` with rows from the server.
- Filters other than a text query, such as a status, are done by the app before it passes the rows.
- Editing cells in place and resizing columns can be proposed later.
