# 0078: Icon button

Status: Accepted · Date: 2026-12-13

## Context

Icon button is the second component of the Actions wave. Lock In had no Icon button: its Button took `iconOnly` with `aria-label` on the web and `accessibilityLabel` on React Native, and 0076 dropped `iconOnly` so that an icon-only action is its own component with a required `label` (0031). The owner chose to queue the screen reader tests for the rest of phase 3 while they are away, so each component goes to Beta-ready (every platform, a Figma page, a Code Connect template and a test script) and moves to Beta after the tests.

## Options considered

- **Default variant:** `primary`, as Button; or `tertiary`, as most icon buttons sit in toolbars, cards and table rows, where Button's guidance already says tertiary.
- **Looks:** Icon button's own CSS and native colors; or Button's, shared.
- **The name on the web:** `aria-label`; or visually hidden text inside the button, as Button's loading word.
- **Toggle (pressed) state:** a `pressed` prop now; or none until a component needs it.

## Decision

- **Props:** `icon` (required), `label` (required), `variant` (Button's four, `tertiary` by default), `size` (`sm`, `md` by default, `lg`), `loading`, `disabled`, `onPress`, and `type` on the web only. The shared type is `IconButtonProps` in `packages/core/src/components/icon-button.ts`.
- **Shared looks:** the web component uses Button's CSS Module for its colors, states, focus ring and spinner, and its own module only to make it square: width and height from `size.control`, no padding. On React Native the variant colors move from Button into `src/internal/button-look.ts`, which both use.
- **Name:** on the web, the label is visually hidden text inside the button, so browser translation reaches it, as with Button's "Loading". On React Native it is the accessibility label. Loading adds "Loading" on both, as Button does.
- **Target size:** on React Native `hitSlop` reaches `size.target.min` on every side, as the button is square.
- **No toggle state.** A toggle button is not in the inventory; it gets its own record if a product needs one.
- **No tooltip yet.** Tooltip is in wave 3, and shows the label on hover and focus then.
- **Figma:** the same 72 variants as Button (variant × size × state, plus `disabled` and `loading` with `state=default`), square, with an `icon` instance swap that uses Button's mask so a swap keeps the color, and Button's focus ring and prototype. The Code Connect template reads `icon` from the swap and writes a `label` placeholder, which the designer sets in the handoff.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- A change to Button's colors reaches Icon button on both platforms.
- The label cannot be shown in Figma; the Props table marks it Code only and the handoff names it.
- Button group can hold Buttons and Icon buttons together, as their heights match.
