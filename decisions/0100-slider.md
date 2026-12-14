# 0100: Slider

Status: Accepted · Date: 2026-12-13

## Context

Slider is the eighth component of wave 2, Inputs. Lock In had no slider, so there is nothing to keep or rework. React Native no longer ships a slider: the usual one, `@react-native-community/slider`, is a dependency, and adding one needs the owner's approval.

## Options considered

- **Native control:** add `@react-native-community/slider` (native look, but a dependency with native code to build); or draw one with React Native's touch responder and the adjustable role, which needs no dependency.
- **Web control:** the browser's range input, styled; or a custom element with the slider role and its own keys. The browser's brings dragging, the keys, forms and screen readers.
- **Showing the value:** always, beside the label; or only while dragging. Always shown is readable without moving it.
- **Units:** a `unit` prop; or `formatValue`, a function that writes the value, which also covers "Off", ranges of time and plurals.
- **Two thumbs, for a range:** now, or when a product needs one.

## Decision

- **Props:** `label` (required), `value`, `defaultValue` (`min` when left out), `onValueChange`, `min` (`0`), `max` (`100`), `step` (`1`), `formatValue`, `description`, `disabled`, and on the web only `name`. The shared type is `SliderProps` in `packages/core/src/components/slider.ts`, with `sliderValue`, which keeps a value on a step inside the range.
- **The value is always shown** at the end of the label's row, written by `formatValue` when given, which is also what screen readers say.
- **Web:** the browser's range input, styled, with `aria-valuetext` from `formatValue`. Arrow keys, Page Up and Down, Home and End are the browser's.
- **iOS and Android:** drawn, with no dependency: a view with the adjustable role, at least `size.target.min` tall, that follows a finger along the track. Screen readers move it a step at a time with the increment and decrement actions, and hear `accessibilityValue` with `formatValue`'s words.
- **Look:** the track is a quarter of `size.icon.sm` tall, `radius.pill`, `color.border.strong`, filled with `color.background.accent` up to the thumb. The thumb is `size.icon.md`, `color.background.raised` with a `border.width.thick` accent border. Disabled, the fill and thumb border turn `color.text.disabled` and the track `color.border.disabled`; the value stays `color.text.muted`, readable.
- **One thumb.** A range slider waits for a product that needs it.
- **Figma:** a Slider set built by `packages/core/figma`, 3 variants: `state` (`default`, `focus`) and `disabled`, with the thumb drawn at 60%. `value` is text, the shown words.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- If the drawn native slider falls short in testing, `@react-native-community/slider` can replace it behind the same props, with the owner's approval.
- A range slider gets its own record.
