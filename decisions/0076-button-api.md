# 0076: Button's API, state colors and loading spinner

Status: Accepted · Date: 2026-12-10

## Context

Button is the first component of the Actions wave. The audit marked Lock In's Button Rework: rebuild it on Squilp's tokens and API conventions, starting from its spec, stories and Code Connect file. Lock In's Button had `variant` (primary, secondary, tertiary, danger), `size` (sm, md, lg), `iconStart`, `iconEnd`, `iconOnly`, `loading`, `loadingLabel`, `fullWidth`, `type`, and `onClick` on the web with `onPress` on React Native. The API conventions (0031) need its row before work starts, and Spinner, which loading draws, is a wave 3 component. Squilp's semantic colors also had no hover or pressed state for danger, neutral or accent-subtle surfaces, and no disabled roles.

## Options considered

- **API:** Lock In's props as they were; the same without `iconOnly` and `fullWidth`, with Stack's `align="stretch"` doing the second's job; or the same without `iconOnly` but keeping `fullWidth`.
- **Spinner:** an internal spinner inside Button, which the public Spinner takes over in wave 3; pulling Spinner into wave 1 as a public component; or Button without loading until wave 3.
- **State colors:** new semantic color tokens; or a component token tier (`button.*`), which Squilp does not have and would need its own decision.

## Decision

- **Props:** `children` (a string: the visible text and the name), `variant` (`primary` by default, `secondary`, `tertiary`, `danger`), `size` (`sm`, `md` by default, `lg`), `iconStart`, `iconEnd`, `loading`, `disabled`, `fullWidth`, `onPress`, and `type` on the web only (`button` by default). The shared type is `ButtonProps` in `packages/core/src/components/button.ts`.
- **Dropped from Lock In:** `iconOnly`, which becomes Icon button with a required `label`; `loadingLabel`, as the loading word is English with Squilp's other words (0053), exported as `buttonLoadingText`; and `onClick`, `aria-label`, `className` and `style`, per the conventions.
- **Kept `fullWidth`,** as an exception to the rule of no layout props (0031). 0034 looks at layout props again with Bracket. A button that is not full width keeps its content's width: `inline-size: fit-content` on the web and `alignSelf: 'flex-start'` on React Native, so a vertical Stack does not stretch it.
- **Spinner:** internal to Button. On the web it is a ring in the text color, a turn every three `motion.duration.slow`, and it stops under reduced motion. On iOS and Android it is the platform's `ActivityIndicator`. The public Spinner in wave 3 replaces it.
- **Loading:** the spinner replaces `iconStart` and `iconEnd` is hidden. The button stays focusable and ignores presses. The web adds visually hidden "Loading" to the name and sets `aria-disabled`; React Native sets the label to "<text>, Loading" and `aria-busy`.
- **Disabled:** the web's `disabled` attribute, which leaves the tab order; `disabled` on `Pressable`.
- **New semantic colors,** in light, dark and high contrast: `color.background.danger.hover` and `.pressed`, `color.background.subtle.hover` and `.pressed`, `color.background.accent-subtle.pressed`, `color.background.disabled`, `color.text.disabled` and `color.border.disabled`. `subtle` and `danger` move their own value to `$root`, so their names and values do not change. The contrast check covers the new pairs. Disabled text and borders are exempt (WCAG 1.4.3 and 1.4.11) and are listed as decorative with that reason.
- **Variants:** primary fills with `color.background.accent` and `color.text.on-accent`. Secondary has a `color.border.strong` outline and `color.text.default`, with `subtle` hover and pressed. Tertiary is `color.text.accent`, turning `on-accent-subtle` on `accent-subtle` when hovered or pressed. Danger fills with `color.background.danger` and `color.text.on-danger`. Touch has no hover, so React Native uses pressed only.
- **Focus on the web:** a `border.width.thick` outline in `color.border.focus`, offset by the same width, on `:focus-visible`. Every variant has a border, transparent unless it shows one, so forced colors outline the button.
- **Target size:** `size.control` sets the height (32, 40, 48). On React Native, `hitSlop` reaches `size.target.min` (44 on iOS, 48 on Android); on the web every size is above its 24 px.
- **Taken from Lock In:** the variants and sizes, icon sizes per button size, the loading behavior, the spec's accessibility and usage text as a draft, and the transparent border.
- **Status:** Alpha. Beta needs a Figma page and Code Connect template (0072, 0074) and test records on every platform (0032).

## Consequences

- Icon button, Button group and Link build on these colors and on the focus ring.
- The Figma library needs the 8 new variables in its next sync, before the Gate 3 release (0075).
- The public Spinner in wave 3 must match the internal one or replace it.
- Translating Squilp means changing `buttonLoadingText` along with the formatting words.
