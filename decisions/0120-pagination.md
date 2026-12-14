# 0120: Pagination

Status: Accepted · Date: 2026-12-14

## Context

Wave 4 lists Pagination, web only (plan, Navigation). VolleyXP's web app lists past matches and players, which run to many pages. Lock In had no pagination.

## Options considered

- **Which pages show:** every page, which overflows past a dozen; or the first, the last and the pages around the current one, with gaps. The second stays at seven entries, which fit a phone.
- **Links or buttons:** buttons only, which suit lists kept in memory, or links, which give each page an address to share and work without JavaScript. Both are useful, so `href` chooses.
- **Narrow screens:** hide the page numbers and show "3 of 20", or keep them and show Previous and Next as arrows alone. Keeping the numbers means one layout to learn.

## Decision

- **Props:** `count`, `value`, `defaultValue` (1), `onValueChange`, `href` (`(page) => string`) and `label` ("Pagination" by default). The words live in `paginationWords`, and `paginationRange(value, count)` in `@squilp/core` picks the pages: the first, the last, and the current page with one on each side, seven entries at most. Shared in `packages/core/src/components/pagination.ts`, with tests.
- **Web:** a `nav` landmark named by `label`, holding a list of Previous, the pages and Next. With `href` each is a link; with `onValueChange` as well, a plain click stays on the page and calls it, while a modified click opens the link as usual. Without `href`, they are buttons. Each page is named "Page 3", and the current page has `aria-current="page"`. Previous on the first page and Next on the last are disabled buttons. Pages are at least `size.target.min` square; the current one is `color.background.accent` with `color.text.on-accent`.
- **Narrow:** below the medium size class, 40rem, a container query hides the words Previous and Next visually, as Grid does (0066).
- **Web only:** `@squilp/react-native` has no Pagination; the metadata says why.
- **Figma:** a Page set (`current`, `state`) and a Pagination set (`layout` `regular` or `compact`, Figma's) built by `packages/core/figma`, with exposed Page instances.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Data table uses Pagination for its pages.
- A page-size chooser, such as 25 or 50 rows, is left to the screen that holds the list.
