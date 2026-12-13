# 0079: Button group

Status: Accepted · Date: 2026-12-13

## Context

Button group is the third component of the Actions wave. Lock In had none. The inventory lists its variants as horizontal, vertical and segmented, with a group label and arrow keys inside a segmented group. Button keeps its content's width in a vertical layout on both platforms (0076), so a vertical group would have to override its children's alignment, which React Native cannot do from outside the child.

## Options considered

- **Scope:** a row only; a row and a column; or a row, a column and segmented selection.
- **Segmented selection:** a `segmented` variant with `value` and `onValueChange`, which makes Button group a choice input; or a separate Segmented control in the Inputs wave.
- **Wrapping:** wrap onto a new line, or scroll sideways.

## Decision

- **Props:** `children` (Buttons and Icon buttons), `align` (`start` by default, `end`), and `label`, which names the group. The shared type is `ButtonGroupProps<Node>` in `packages/core/src/components/button-group.ts`.
- **A row that wraps,** with `space.inline.sm` between buttons and `space.stack.sm` between lines. A row of buttons that runs out of room on a phone moves the rest to the next line instead of clipping them.
- **No vertical variant.** Stacked buttons are a vertical Stack of `fullWidth` Buttons, which works on both platforms today.
- **No segmented variant.** Picking one option from a few is a choice input with a value, not a set of actions. Segmented control is proposed as a new component in wave 2 (Inputs), with radio-group semantics and arrow keys, and needs its inventory row before work starts.
- **Role:** `group` on every platform, named by `label` when it is set.
- **Figma:** a `Button group` set with `align=start` and `align=end`, each a horizontal `children` slot holding a secondary and a primary Button. The slot wraps. The Code Connect template reads `align` and the slot.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- The inventory's Button group row changes to "Row, wraps; start or end", and a Segmented control row is proposed for wave 2.
- Card and Dialog footers use Button group with `align="end"`.
