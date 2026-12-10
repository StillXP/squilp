# 0068: The primitives' API

Status: Accepted · Date: 2026-12-10

## Context

0031 asks for each component's row in `docs/api-conventions.md` before work starts. The primitives are Text, Heading, Icon, Stack and Grid. Only Icon had a Lock In source, which the audit marked Rework: rebuild it on the semantic icon map (0052). Lock In's Icon took a pixel number for size, raw class names and styles, its own icon color names, and a raw `tint` color on React Native, because React Native passes no text color down. Its native default color therefore differed from the web's.

## Options considered

- Heading: one prop for level and look, or `level` for the outline and `size` for the look.
- Stack gaps: the semantic `space.stack` and `space.inline` tokens, or the numbered spacing steps, which components may not use.
- Icon color on React Native: an internal context that Text and Heading set, so `current` works on both platforms; or `default` on native, recorded as a platform difference.
- Icon on React Native: `react-native-svg`, which 0017 chose, as a peer dependency.

## Decision

- **Text:** `variant` is one of the nine text styles that are not headings (`body-md` by default), and `color` one of eight `color.text` roles (`default` by default). `as` (`p` or `span`) is web-only.
- **Heading:** `level` 1 to 6 is required and sets the semantics. `size` (`display`, `xl` to `xs`) defaults from the level: 1 is `xl`, 2 `lg`, 3 `md`, 4 `sm`, 5 and 6 `xs`. Heading uses `color.text.default`.
- **Icon:** `name` from the icon map, `size` `sm` to `xl` (`md` by default), `color` `current` (default) or a text role, `filled`, and `label`. Without a label it is hidden from assistive tech; with one it is a named image. It is never focusable. On the web it fills with `currentColor`, which also follows forced colors, so it needs no `CanvasText` rule.
- **Color roles:** the `on-*` roles stay out of the public `color` props. Components that fill a background, such as Button, set them.
- **Current color on React Native:** Text and Heading put their color role in an internal context, and Icon's `current` reads it. Lock In's `tint` is dropped.
- **Stack:** `direction` (`vertical` by default), `gap`, `align` (`stretch` by default), `justify` (`start` by default, or `between`) and `wrap`. Vertical gaps are `space.stack` `xs` to `xl`. Horizontal gaps are `space.inline` `xs` to `lg`; the types refuse `xl`. No gap without one.
- **Grid:** `columns`, 1 to 12, as one number or one per size class; without it, the layout grid's 4, 8 and 12. `gap` `xs` to `lg` uses `space.stack` between rows and `space.inline` between columns; without it, the layout grid's gutter. Each child is one cell. How columns follow width is 0069.
- **Taken from Lock In:** Icon's label behavior, its sizes, `focusable="false"`, `flex-shrink: 0`, and its spec's accessibility and usage text as a draft. `cx`, which the audit kept, becomes an internal helper.
- **Dependency:** `react-native-svg` is a peer dependency of `@squilp/react-native` (`^15.0.0`), and a dev dependency at 15.16.0, the version Expo SDK 58 pins and Expo Go includes.
- **Status:** the five start at Alpha. Beta needs a screen reader test record on every platform (0032).

## Consequences

- The components table in `docs/api-conventions.md` lists the five.
- An app's own text component cannot hand Icon its color on React Native; it wraps the icon in Squilp Text, or sets `color`.
- Apps without Expo install `react-native-svg` themselves.
- 0034's layout props are still decided with Bracket.
