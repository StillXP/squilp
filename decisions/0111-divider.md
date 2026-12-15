# 0111: Divider

Status: Accepted · Date: 2026-12-14

## Context

Wave 4 starts with the smallest piece of Data display: a line between groups, such as a match's details and its actions, or figures side by side. Lock In had no divider; its pages drew borders by hand.

## Options considered

- **Semantics:** always a separator; always hidden; or a separator by default with a `decorative` prop. Most lines are visual, but HTML's `hr` is a separator, and a vertical line in a toolbar is one too.
- **Space:** a `spacing` prop on the divider; or none, with the Stack around it setting the space, as no other component takes layout props.
- **Color:** `border.default`, as every other edge; or a new, quieter border token. The foundation tokens are locked and `border.default` already meets 3:1 where it must.

## Decision

- **Props:** `orientation` (`horizontal` by default, `vertical`) and `decorative` (false). Shared in `packages/core/src/components/divider.ts`.
- **Look:** a line of `border.width.thin` in `color.border.default`, with no margin. Vertical, it stretches to its row and is at least `size.icon.md` tall.
- **Web:** an `hr`, or a separator with a vertical orientation; decorative, a hidden `div`. In forced colors it draws in `CanvasText`.
- **iOS and Android:** a view hidden from screen readers, as they have no separator role.
- **Figma:** a Divider set built by `packages/core/figma`, 2 variants by orientation.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- List, Menu and Card can draw their separators with Divider instead of borders of their own.
- `decorative` does nothing on iOS and Android; the docs say so.
