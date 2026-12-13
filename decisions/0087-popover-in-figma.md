# 0087: Popover in Figma

Status: Accepted · Date: 2026-12-13

## Context

0083 left Popover's Figma page for after the library was reopened in Figma Desktop, because the official MCP could not see the new `size/overlay/sm` variable until then. The page is built by the generator (0072). Popover's code props are `children`, `trigger`, `label`, `open`, `defaultOpen` and `onOpenChange`. A Figma slot can sit only directly in its component, not inside a frame within it.

## Options considered

- **The panel:** the `children` slot is the panel itself, styled with the overlay tokens; or a panel frame holding the slot, which Figma refuses.
- **Open and closed:** an `open` variant; or a single component drawn open.
- **The trigger:** a `trigger` slot holding a Button; or an instance swap limited to Button.

## Decision

- **Popover is a set of 2 variants, `open=false` and `open=true`.** The variant maps to `open`, marked Differs: in code `open` controls the popover, and leaving it out lets the trigger open and close it. `defaultOpen` is drawn with `open`.
- **A `trigger` slot** comes first, holding a secondary Button. Code takes any Button or Icon button, so a slot fits better than an instance swap.
- **The `children` slot is the panel:**
  - its width is bound to `size/overlay/sm`;
  - its padding is `space/inset/md`;
  - its fill, border, radius and effect are the overlay's;
  - `space/stack/xs` separates it from the trigger;
  - `open=false` hides it, so both variants have the same slots.
- **The prototype** switches between the variants on a press, like the code's trigger.
- A Code Connect template writes `<Popover label="…" trigger={…}>` with a placeholder label for the handoff, and `defaultOpen` when the instance is drawn open.

## Consequences

- The property snapshot (0085) now holds 10 component sets.
- Placement above the trigger, or flipped at the screen's edge, is not drawn. Code works it out from the space available.
