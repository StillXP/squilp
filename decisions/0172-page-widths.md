# 0172: Page content starts beside the sidebar, with widths for forms and the sidebar

Status: Accepted · Date: 2026-12-30

Adds to 0048.

## Context

0048 caps page content at 1280 px (`layout.width.content`), but VolleyXP never used it. Most of its pages had no limit, so on a 2560 px monitor the home page's content was 2512 px wide with one card in each row. Its organizer pages had limits of their own: 640, 864 and 1104 px. Of 12 event, sports and product sites measured on the same monitor, 7 stop between 960 and 1400 px.

## Options considered

- **The whole page in one centered block, sidebar included,** at 1280 or 1536 px. At 1280, a page with a sidebar has 1024 px left for its content. At 1536, a page without a sidebar looks empty.
- **The sidebar at the window's edge, with content centered in the space beside it.** Content moves sideways between pages with a sidebar and pages without one.
- **The sidebar at the window's edge, with content centered on the window.** Content starts at the same place on every page. This was built and tried first. Brackets, the format editor and the organizer's top bar still started beside the sidebar, so pages next to each other had two starting lines.
- **The sidebar at the window's edge, with all content starting beside it.** One starting line on every page with a sidebar. On a wide monitor the empty space is all on one side.

## Decision

- **On a page with a sidebar, content starts beside it** and is at most 1280 px wide. The organizer's top bar, headings, cards, tables and brackets share that starting line at every window size.
- **On a page without a sidebar,** such as the home page, content is at most 1280 px wide and centered on the window.
- **A bracket's page and the format editor use all the width beside the sidebar.** The site header uses the whole window.
- **Two new tokens:** `layout.width.form`, 640 px, for forms and messages, and `layout.width.sidebar`, 256 px.
- **Forms start where the page's content starts,** rather than being centered on their own, so headings line up from page to page.

## Consequences

- VolleyXP's page widths of 864 and 1104 px go, and its pages use the three tokens.
- On a 2560 px screen, about 1000 px to the right of the content stays empty on pages with a sidebar, apart from brackets and the format editor.
- Content moves sideways between a page with a sidebar and one without, such as from the home page to a tournament.
- The smallest card sizes in VolleyXP's grids are still loose values, to be settled once its pages hold more tournaments.
- The Figma library needs a sync before the release that carries the new tokens.
