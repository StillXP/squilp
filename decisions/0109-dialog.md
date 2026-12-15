# 0109: Dialog

Status: Accepted · Date: 2026-12-14

## Context

VolleyXP edits a match and confirms its removal in a modal. Lock In's Modal (audit: Rework) was built on the native `<dialog>` on the web and on its Sheet on React Native, with four sizes and a fullscreen option. Squilp had no scrim color: the Bracket's match dialog (0088) uses the browser's default backdrop, and Select's native list (0095) waits for one.

## Options considered

- **Web:** a `<div role="dialog">` with a hand-built focus trap and inert page; or the native `<dialog>` with `showModal()`, which gives the top layer, the inert page, the focus trap and Escape.
- **State:** open kept inside, with a trigger as Popover has; or open owned by the parent, since a dialog is often opened by code, such as after a failed save.
- **Sizes:** Lock In's four plus fullscreen; or `size.overlay.sm` and `md`, the overlay widths Squilp already has. Long forms on a phone go to Sheet.
- **Scrim:** a color with alpha written in the component; or a token.

## Decision

- **Props:** `title` (heading and name), `description`, `children`, `actions` (Buttons, main one last), `open` and `onOpenChange`, both required, `role` (`dialog` or `alertdialog`, default `dialog`) and `size` (`sm` or `md`, default `md`). Shared in `packages/core/src/components/dialog.ts` with `dialogWords`.
- **Web:** the native `<dialog>` with `showModal()`. Squilp adds focus return to what opened it, the page's scroll lock, Escape through `onOpenChange`, and a press on the scrim that closes it, except for an alertdialog.
- **iOS and Android:** a transparent `Modal` with the panel in the middle. Close, the back button, the escape gesture or a press on the scrim (not for an alertdialog) closes it. No new dependency.
- **Look:** `background.modal`, `elevation.modal`, `radius.container` and a thin border on `layer.modal`, at `size.overlay.sm` or `md`, never wider than the screen less `layout.grid.margin.compact`. The title is `heading/sm`, the description `body/md` muted, with a quiet close Icon button. The body scrolls; the title and actions stay. On the web it fades and rises in over `motion.duration.normal`.
- **Scrim token:** `color.background.scrim`, added to the foundations (adding is allowed under 0056): black at 50% in light, 70% in dark and 80% in high contrast. It points at new primitives, `color.shade.50`, `70` and `80`, black at that share of opacity, because every semantic color must point at a primitive. Colors with an alpha are written as `rgba` on the web and in React Native.
- **Figma:** a Dialog set built by `packages/core/figma`: `role` × `size`, text `title` and `description`, `showDescription`, and the `children` and `actions` slots. The scrim and its primitives reach the library's variables at the next token sync.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- The Bracket's match dialog (0088) can move onto Dialog, or take the scrim token, in a later change.
- Sheet (0110) reuses the scrim and the same open and onOpenChange pair.
- Until the token sync, the snapshot check reports the scrim and the shades as not in Figma, a notice on pull requests.
