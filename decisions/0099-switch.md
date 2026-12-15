# 0099: Switch

Status: Accepted · Date: 2026-12-13

## Context

Switch is the seventh component of wave 2, Inputs. Lock In called it Toggle: on the web a button with the switch role, a label and description beside it, a check or minus icon in the thumb, two sizes and `labelPosition`; on React Native the platform's `Switch` inside a pressable row. The two platforms put the label on different sides by default: after the switch on the web, before it on React Native. The plan names the component Switch, and the API conventions already name the state `checked` and its handler `onCheckedChange`.

## Options considered

- **Label position:** a `labelPosition` prop, as Lock In had; or one position on every platform.
- **Web control:** a button with the switch role, as Lock In had; or the browser's checkbox with the switch role, invisible over a drawn track, as Checkbox does (0097), which brings the label click and Space for free.
- **Native control:** the platform's `Switch`, part of React Native, which looks and moves as people expect on each platform; or a drawn track matching the web.
- **Error, required and form names:** as on Checkbox; or none, since a switch takes effect at once.

## Decision

- **Props:** `label` (required), `checked`, `defaultChecked` (`false`), `onCheckedChange`, `description` and `disabled`. The shared type is `SwitchProps` in `packages/core/src/components/switch.ts`. No `error`, `required`, `name` or `value`: a choice sent with a form is a Checkbox.
- **One layout:** the label first, the switch at the end of the row, on every platform, as settings lists do. No `labelPosition`, `size` or `hideLabel` until a product needs them.
- **Web:** the browser's checkbox with `role="switch"`, invisible over the drawn track, with a real `<label>`. Screen readers say "switch" and "on" or "off". The thumb moves with `motion.duration.fast`, which is 0 when people reduce motion. No icon in the thumb: its position already shows the state without color.
- **iOS and Android:** one pressable with the switch role, at least `size.target.min` tall, holding the label and the platform's `Switch`, which is hidden from screen readers and passes presses to the row. Its colors come from the theme: `color.border.strong` off, `color.background.accent` on, a `color.background.raised` thumb. No new dependency.
- **Look on the web and in Figma:** the track is `size.icon.lg` tall and twice as wide, a `radius.pill` with a `border.width.thick` border; the thumb is `size.icon.sm`. Off, the border and thumb are `color.border.strong` on `color.background.raised`; on, the track is `color.background.accent` and the thumb `color.background.raised`.
- **Figma:** a Switch set built by `packages/core/figma`, 6 variants: `checked` × `state`, with `disabled` at the default state.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- iOS and Android draw their own switch, so it looks different there from the web and Figma; the docs say so.
- A settings list may later want rows with dividers; that belongs to List in wave 3.
