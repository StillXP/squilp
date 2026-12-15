# 0119: Breadcrumbs

Status: Accepted · Date: 2026-12-14

## Context

Wave 4 lists Breadcrumbs, web only (plan, Navigation). VolleyXP's web pages nest: events, an event, its pools, a pool. Lock In had no breadcrumbs.

## Options considered

- **Steps:** an `items` array, as Squilp's other collections, or `Link` children. An array lets Breadcrumbs mark the current page and draw the separators itself.
- **Long paths:** collapse the middle steps behind a button, or wrap onto more lines. VolleyXP's paths are three or four steps; wrapping keeps every step one press away.
- **Text size:** `body.sm`, smaller than the page, or `body.md`, so the steps reuse Link's subtle look in code and in Figma.

## Decision

- **Props:** `items` (`{ label, href?, onPress? }[]`, the current page last) and `label` ("Breadcrumbs" by default, in `breadcrumbsWords`). Shared in `packages/core/src/components/breadcrumbs.ts`.
- **Web:** a `nav` landmark named by `label`, holding an `ol`. Each step above the page is a subtle Link, so `onPress` routes as Link does; the last is text with `aria-current="page"`. Separators are `size.icon.sm` next arrows in `color.text.muted`, hidden from screen readers and turned around in right-to-left text. Steps wrap.
- **Web only:** `@squilp/react-native` has no Breadcrumbs; the metadata says why.
- **Figma:** a Breadcrumbs set built by `packages/core/figma`, with `levels` (1 to 3 steps before the page), exposed subtle Link instances and a `current` text.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Collapsing long paths can be added later as an option.
- iOS and Android rely on the Top app bar's back button, which comes with Top app bar.
