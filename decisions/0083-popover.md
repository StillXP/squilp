# 0083: Popover

Status: Accepted · Date: 2026-12-13

## Context

Popover closes the first wave (roadmap row 48). Bracket needs it for a match's details. The inventory asks for "anchored, with arrow", with focus moving in for interactive content and Escape closing it. Lock In had no Popover. Squilp's Button and Icon button take no refs or ARIA props, and adding a positioning library would be a new dependency.

## Options considered

- **The trigger:** a render prop that spreads props onto a button; new public props on Button and Icon button (`expanded`, a ref); or a context Popover provides and Button and Icon button read, with no change to their props.
- **Web:** a positioning library such as Floating UI; or the native `popover` attribute with CSS anchor positioning.
- **React Native:** a positioning library; or a transparent Modal placed from the trigger's `measureInWindow`.
- **The arrow:** drawn, or left out.
- **Width:** set by the content, a raw maximum, or a new token.

## Decision

- **Props:** `children`, `trigger` (one Button or Icon button), `label` (the dialog's name), and `open`, `defaultOpen` and `onOpenChange` through `useControllableState` (0082). The shared type is `PopoverProps` in `packages/core/src/components/popover.ts`.
- **The trigger reads a context.** Popover wraps `trigger` in an internal context. On the web, Button and Icon button take from it `popovertarget`, `aria-expanded`, `aria-haspopup="dialog"` and an `anchor-name`; on React Native, a ref to measure, `aria-expanded` and the press that toggles. Their public props do not change. Anything else as a trigger gets nothing, so the docs say to pass one Button or Icon button.
- **Web:** a native popover (`popover="auto"`) with the dialog role and `label`. The browser puts it in the top layer, closes it on Escape and on a press outside, puts its content next in the tab order after the trigger and returns focus to the trigger. CSS anchor positioning places it below the trigger and flips it above or across when there is no room; a browser without anchor positioning centers it. Opening focuses the popover, so screen readers announce its name. A key handler also closes it on Escape, for browsers without popover support and for scripted keys in tests. No dependency.
- **React Native:** a transparent Modal, so screen readers stay inside it. It measures the trigger with `measureInWindow` and opens below it, or above when there is more room there, kept inside the compact grid margin. A press outside it, the back button and the escape gesture close it. It stays hidden until measured.
- **No arrow.** An arrow would have to follow every flip on the web and every placement on native, and the border and shadow already tie the panel to its trigger. The inventory's "with arrow" is dropped.
- **Looks:** `color.background.overlay`, a `border.width.thin` border in `color.border.default`, `radius.container`, `elevation.overlay`, `space.inset.md` padding, `space.stack.xs` from the trigger, and a focus ring like Card's.
- **A new token, `size.overlay.sm` (320 px):** the widest small overlays grow, narrowing to the screen less the compact grid margins. Menu and Tooltip can share it. It was synced to the library's variables on 2026-12-13 with a clean dry run (one create, no deletes).
- **Figma:** Popover's page waits until the library file is reopened in Figma Desktop after the sync (step 5 of the token sync), as the official MCP cannot see the new variable until then. The snapshot update (step 8) waits with it.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- The first wave is built in code on all three platforms.
- A design that needs a popover from a custom trigger, such as a match in the bracket, needs that trigger to read the same context; Bracket's match will.
- Firefox and older browsers without anchor positioning show the popover centered until they support it.
