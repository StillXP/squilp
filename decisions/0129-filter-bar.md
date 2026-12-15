# 0129: Filter bar

Status: Accepted · Date: 2026-12-14

## Context

The product layer's Filter bar narrows lists by season, division and team, and announces the result count when filters change; it is a promotion candidate (plan, VolleyXP product layer). The plan builds it from Select, Search field and Tag. Lock In and VolleyXP had no such part.

## Options considered

- **Filtering:** the bar filters the data itself; or it only holds the choices and the app filters, since matches, teams and standings filter differently.
- **Turning a filter off:** each Select's placeholder; or an "All" choice first. Squilp's Select on iOS and Android offers no way back to no choice, and on the web its empty value is the placeholder.
- **Showing what is on:** only the Selects; or the active filters as removable Tags too, with Clear filters, as Lock In's Tag was meant for (0113).
- **The count:** written once; or a polite live region that speaks it when it changes.

## Decision

- **Props:** `filters` (`{ key, label, options, allLabel? }[]`), `values`/`defaultValues`/`onValuesChange` (by key, `""` for all), `searchLabel`, `query`/`defaultQuery`/`onQueryChange`, `resultCount` and `resultText`. Shared in `packages/volleyxp-core/src/filter.ts`, with `filterOptions()`, `activeFilters()`, `filterAll` and `filterWords`.
- **The app filters.** The bar holds the choices and reports them; the app narrows its data and passes `resultCount`.
- **All:** each Select's first option is its `allLabel`, such as "All seasons", held as `*` inside the Select and reported as `""`.
- **Active filters:** a group named "Active filters" of removable Tags, "Season: 2027", and a tertiary Clear filters button.
- **Count:** in `body.sm` and `color.text.muted`, a status region on the web and a polite live region on iOS and Android, so it is spoken when it changes.
- **Layout:** on the web the search and the Selects share a row that wraps; on iOS and Android they stack.
- **Figma:** its page in VolleyXP's file waits until the owner publishes the Squilp library with wave 4's components (0125).
- **Status:** Alpha until the Figma page and the owner's screen reader tests.

## Consequences

- Schedule list, Standings table and team lists can share it.
- Filters that choose several values, or dates, need Combobox or Date picker in it later.
