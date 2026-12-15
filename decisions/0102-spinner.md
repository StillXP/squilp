# 0102: Spinner

Status: Accepted · Date: 2026-12-14

## Context

Spinner is the first component of wave 3, Feedback. Lock In had no Spinner; its Search drew one inline. Squilp's Button already shows a loading ring on the web, a thick border open at the top turning on `motion.duration.slow` (0076), and React Native's `ActivityIndicator` on iOS and Android.

## Options considered

- **Role:** an indeterminate progress bar named by its label; or a status live region that announces the label when it appears. A live region announces every spinner on a page as it appears, and says nothing when loading ends.
- **Native drawing:** the platform's `ActivityIndicator`, as Button uses; or Button's web ring drawn with `Animated`, to match the web exactly.
- **Sizes and colors:** Icon's (`sm` to `xl`, the text color roles); or a set of its own.

## Decision

- **Props:** `label` (`Loading`, from `spinnerWords`, 0053), `size` (Icon's, `md` by default) and `color` (Icon's, `accent` by default). The shared type is `SpinnerProps` in `packages/core/src/components/spinner.ts`.
- **Role:** a progress bar with no value, named by its label. It is not focusable; screen readers reach it as they read. A page that wants an announcement when loading ends says so in its own live region; the docs show how.
- **Web:** Button's ring: a `border.width.thick` border in the color role, open at the top, turning once every three `motion.duration.slow` with `motion.easing.standard`. When people reduce motion the duration is 0, so it stands still, and the open ring still reads as loading.
- **iOS and Android:** the platform's `ActivityIndicator` in a box of the `size.icon` size, in Squilp's color, as Button's loading state. iOS draws two sizes: `sm` and `md` take the small one, `lg` and `xl` the large. No new dependency.
- **Figma:** a Spinner set built by `packages/core/figma`, 4 variants by `size`: the still ring in `color/text/accent`.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Button's ring and Spinner's look the same; Button could render Spinner later without changing how it looks.
- On iOS and Android the spinner looks like the platform's, not the web's.
