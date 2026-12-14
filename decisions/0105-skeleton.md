# 0105: Skeleton

Status: Accepted · Date: 2026-12-14

## Context

Lists of matches and the Standings table load content whose layout is known. A placeholder in that layout stops the page from jumping when the content arrives. Lock In had no skeleton.

## Options considered

- **Shapes:** free `width` and `height` props; or a few shapes sized by tokens and by the box they sit in. Free sizes invite raw values, which the token rule forbids.
- **Motion:** a shimmer sweeping across, which needs a gradient and raw stops; or a pulse between two background tokens.
- **Accessibility:** each skeleton saying "Loading"; or skeletons hidden, with the region that is loading marked busy. Many skeletons saying "Loading" repeat themselves.

## Decision

- **Props:** `shape` (`text` by default, `block`, `circle`), `lines` (1) and `size` (Icon's, for a circle, `xl` by default). Shared types in `packages/core/src/components/skeleton.ts`.
- **Shapes:** text is `body/md` lines with a bar of `size.icon.sm`, the `body/md` font size, the last of several at 60%; block fills its box, at least `size.control.md` tall, with `radius.container`; circle takes a `size.icon` size.
- **Motion:** a pulse between `color.background.subtle` and `subtle-hover`, there and back over four `motion.duration.slow`, with `motion.easing.standard`. It stands still when people reduce motion: on the web the duration token is 0, and on iOS and Android the component reads the setting from `AccessibilityInfo`. React Native's `Animated`; no new dependency.
- **Hidden from screen readers.** The region that is loading carries `aria-busy`, or the screen says it is loading; the docs show how. In forced colors an outline keeps the shapes.
- **Figma:** a Skeleton set built by `packages/core/figma`, 3 variants by `shape`, drawn still.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- The reduced-motion hook in the native Skeleton is the first native animation; later ones (Toast, Sheet) can share it.
