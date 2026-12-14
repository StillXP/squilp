# 0103: Progress bar

Status: Accepted · Date: 2026-12-14

## Context

Wave 3, Feedback, needs a way to show a wait whose progress is known, such as uploading a roster or matches played out of a schedule. Lock In had no progress bar. Spinner (0102) covers waits of unknown length.

## Options considered

- **Element on the web:** the native `<progress>`, whose look differs by browser and is hard to style with tokens; or a `div` with the progressbar role and its `aria-value*` attributes, drawn with tokens.
- **Indeterminate state:** a `value` that can be left out to make the bar indeterminate; or leave indeterminate waits to Spinner. Two components for one meaning would split usage.
- **Value text:** always a percentage; or a `formatValue` that writes it, as Slider's (0100).

## Decision

- **Props:** `label` (required, visible, and the name), `value` (required), `max` (100), `formatValue` and `description`. Values past the ends stop at them. The shared type is `ProgressBarProps` in `packages/core/src/components/progress-bar.ts`, with `progressText`, which writes a whole percentage unless `formatValue` is given.
- **No indeterminate state:** a wait of unknown length uses Spinner.
- **Layout:** the label and the shown value on one row, the description under them, then the bar.
- **Web:** a `div` with the progressbar role, named by the label, described by the description, with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-valuetext`. The bar is half of `size.icon.sm` tall, a `color.border.strong` pill filled with `color.background.accent`; the fill grows with `motion.duration.normal`, which is 0 when people reduce motion.
- **iOS and Android:** one accessible view with the progressbar role, named by the label, hinted by the description, its value in `accessibilityValue` with the shown words. No new dependency.
- **Not announced as it changes.** The page says when the work ends, in a live region, as with Spinner.
- **Figma:** a Progress bar set built by `packages/core/figma`, 6 variants by `progress` (quarters and 40), with `label`, `shown` and `description` text properties and `showDescription`.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- `color.border.strong` as the track matches Slider's rail.
- Figma shows quarters only; designers write other values in the handoff.
