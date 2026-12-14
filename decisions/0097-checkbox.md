# 0097: Checkbox

Status: Accepted · Date: 2026-12-13

## Context

Checkbox is the fifth component of wave 2, Inputs. Lock In's Checkbox (audit: Rework) was the browser's checkbox under a drawn box on the web and a pressable on React Native, with `label`, `hideLabel`, `description`, `error` and `indeterminate`. It used raw sizes (a 20 px box, a 14 px icon) and old token names, and had no `required`. The API conventions already name the state `checked` and its handler `onCheckedChange`.

## Options considered

- **Web control:** the browser's checkbox, invisible over a drawn box, or a custom element with the checkbox role. The browser's brings Space, forms, the label click and the mixed state for free.
- **The mixed state:** Squilp's icons had no dash: `remove` shows a bin, for deleting. Either reuse it, or add an icon.
- **Hidden labels:** keep Lock In's `hideLabel` for table rows, or wait for Data table.
- **Where the box sits:** beside the label's first line, or centered on the whole label.

## Decision

- **Props:** `label` (required), `checked`, `defaultChecked` (false), `onCheckedChange`, `indeterminate` (false), `description`, `error`, `required`, `disabled`, and on the web only `name` and `value`. The shared type is `CheckboxProps` in `packages/core/src/components/checkbox.ts`, with `checkboxWords` (0053). Pressing a mixed box calls `onCheckedChange(true)`.
- **No `hideLabel` yet.** Data table, which needs it for row selection, will add it with its own record.
- **Web:** the browser's checkbox, invisible over the drawn box, with a real `<label>`. Indeterminate is set on the element after every render, since it has no attribute. The description and the error sit under the label and describe the checkbox; the error is in a polite live region.
- **iOS and Android:** one pressable with the checkbox role holding the box and the label, at least `size.target.min` tall, `aria-checked` true, false or "mixed". Its hint carries the error, the description and "Required"; an error that appears is announced.
- **Look:** the box is `size.icon.md` square, a `border.width.thick` border in `color.border.strong`, its corners half of `radius.control`. Checked and mixed fill it with `color.background.accent` and show `confirm` or `mixed` in `color.text.on-accent`. An error turns the border `color.border.danger`. The box sits on the label's first row.
- **A new icon, `mixed`:** the Material Symbols `remove` glyph, a dash, for "some but not all". Adding icons needs no record (0056); it is noted here because Checkbox needs it. `remove` keeps its meaning, delete.
- **Figma:** a Checkbox set built by `packages/core/figma`, 15 variants: `checked` (`false`, `true`, `mixed`) × `state` × `invalid`, with `disabled` at the default state. Its prototype shows a parent with two days, partly checked.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- A group of checkboxes needs a heading or a fieldset with a legend; Patterns will cover it, and a Checkbox group may follow if products repeat it.
- Data table adds `hideLabel`.
