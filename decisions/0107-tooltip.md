# 0107: Tooltip

Status: Accepted · Date: 2026-12-14

## Context

Icon buttons in VolleyXP's match tools need their meaning shown on hover, not only read by screen readers. Lock In had no tooltip. Touch screens have no hover, and WCAG 1.4.13 asks that content on hover or focus can be dismissed, hovered and stays put.

## Options considered

- **Trigger:** any element, wired by cloning or by searching the DOM; or a Button or Icon button, told by context as Popover tells them (0083).
- **Touch:** nothing; a long press that shows the words; or a tap. A tap is the button's own action.
- **Screen readers:** the words as the button's description (web) and hint (iOS, Android), skipped when they are the button's own name so nothing is read twice.

## Decision

- **Props:** `children` (a Button or Icon button) and `content` (a few words). Shared type in `packages/core/src/components/tooltip.ts`.
- **Web:** a manual popover with the tooltip role, placed above the button by anchor positioning, flipped below when there is no room, on Popover's surface with `space.inset.sm`, `radius.control` and `body/sm`. It shows after the pointer rests for `motion.duration.slow`, or at once on focus; hides `motion.duration.fast` after the pointer leaves, unless it moves onto the tooltip; hides on blur and on Escape. Under reduced motion the waits are 0.
- **iOS and Android:** the words are the button's hint, and a long press shows them in a bubble above the button, or below, until the next press. React Native's `Modal`; no new dependency.
- **Buttons:** Button and Icon button read an internal tooltip context, as they read Popover's; no public prop changes.
- **Figma:** a Tooltip set built by `packages/core/figma`: its trigger, an exposed Icon button, with the bubble above or below (`side`, Figma's own), and `content`.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Other triggers, such as a Link, need the same context before they can take a Tooltip.
- A long press on a button inside a Tooltip shows the tooltip instead of pressing.
