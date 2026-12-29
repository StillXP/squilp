# 0172: Page content is centered on the window, with widths for forms and the sidebar

Status: Accepted · Date: 2026-12-29

Adds to 0048.

## Context

0048 caps page content at 1280 px (`layout.width.content`), but VolleyXP never used it. Most of its pages had no limit, so on a 2560 px monitor the home page's content was 2512 px wide with one card in each row. Its organizer pages had limits of their own: 640, 864 and 1104 px. Of 12 event, sports and product sites measured on the same monitor, 7 stop between 960 and 1400 px.

## Options considered

- **The whole page in one centered block, sidebar included,** at 1280 or 1536 px. At 1280, a page with a sidebar has 1024 px left for its content. At 1536, a page without a sidebar looks empty.
- **The sidebar at the window's edge, with content centered in the space beside it.** Content moves sideways between pages with a sidebar and pages without one.
- **The sidebar at the window's edge, with content centered on the window.** Content starts at the same place on every page.

## Decision

- **Content is at most 1280 px wide and centered on the window.** The sidebar stays at the window's edge and does not move the content.
- **Where the window is too narrow for both,** below about 1840 px, content sits beside the sidebar and fills what is left.
- **A bracket's page and the format editor use the full width.** The site header and the organizer's top bar do too.
- **Two new tokens:** `layout.width.form`, 640 px, for forms and messages, and `layout.width.sidebar`, 256 px.
- **Forms start where the page's content starts,** rather than being centered on their own, so headings line up from page to page.

## Consequences

- VolleyXP's page widths of 864 and 1104 px go, and its pages use the three tokens.
- On a 1920 px screen, content clears the sidebar by 64 px. A wider content limit would run under it, so raising `layout.width.content` means revisiting this.
- On a laptop, content still starts further right on pages with a sidebar, because there is no room to center it.
- The smallest card sizes in VolleyXP's grids are still loose values, to be settled once its pages hold more tournaments.
- The Figma library needs a sync before the release that carries the new tokens.
