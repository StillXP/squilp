# 0115: Accordion

Status: Accepted · Date: 2026-12-14

## Context

Wave 4 lists Accordion. VolleyXP needs it for event details (format, scoring, refunds) that most people skip. Lock In had no accordion. The WAI-ARIA disclosure and accordion patterns describe the expected behavior.

## Options considered

- **API:** compound parts (`Accordion.Item`, `Accordion.Trigger`), as Radix does; or an `items` array, as Radio group and Select take `options`. Squilp's collections take arrays, and one shape works on both platforms.
- **How many open:** one at a time (`type="single"`), or any number. Any number is simpler, never hides what someone just opened, and is what the WAI-ARIA pattern allows by default.
- **Arrow keys between titles:** optional in the pattern. Tab alone works and matches the other disclosures.
- **A dependency** (Radix Accordion): not needed for a heading, a button and a region.

## Decision

- **Props:** `items` (`{ value, title, content, disabled? }[]`), `value`, `defaultValue` (`[]`) and `onValueChange` for the open sections, and `headingLevel` (3, web only). Shared in `packages/core/src/components/accordion.ts`. Any number of sections can be open; there is no single mode.
- **Web:** each title is a heading holding a button with `aria-expanded` and `aria-controls`; the content is a region named by the title, hidden when closed. Tab only; no arrow keys.
- **iOS and Android:** each title is a Pressable with role button and its expanded state; the content shows under it when open.
- **Look:** sections between lines of `border.width.thin` in `color.border.default`; titles in `heading.xs`, at least `size.target.min` tall; the expand chevron in `color.text.muted` turns half a turn when open, over `motion.duration.fast`.
- **Figma:** an Accordion set built by `packages/core/figma` with `expanded` and `title`, and a `content` slot. One instance is one section; designers stack an instance per item.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- A single-open mode can be added later as a prop without breaking this API.
- Content is rendered only when open on iOS and Android, and hidden on the web, so a closed section's text is not found by the browser's find in page.
