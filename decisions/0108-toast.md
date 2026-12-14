# 0108: Toast

Status: Accepted · Date: 2026-12-14

## Context

VolleyXP confirms quick actions, such as sending scores or removing a match, without interrupting the scorekeeper. Lock In had no toast. Brief messages raise two accessibility questions: screen readers must hear them, and anything that disappears must give people time (WCAG 2.2.1).

## Options considered

- **API:** a `<Toast>` the app renders and positions itself; or a `ToastProvider` near the root with a `useToast()` hook that shows and dismisses them, the same on both platforms.
- **Timing:** never hide by themselves; hide after a time; or hide after a time unless they hold an action. A toast with Undo that disappears takes the undo away from slow readers.
- **Where the time lives:** a motion token, which drops to 0 under reduced motion; or a shared constant in core, since it is reading time, not motion.

## Decision

- **API:** `ToastProvider` (once, near the root) and `useToast()`, which returns `show(props)`, giving an id, and `dismiss(id)`. `ToastProps`: `message`, `tone` (Alert's tones, `info` by default) and `action` (`{ label, onPress }`). Shared in `packages/core/src/components/toast.ts`, with `toastWords`, `toastTimeout` and `toastLimit`.
- **Timing:** a toast with no action hides after `toastTimeout`, 6 seconds, paused while the pointer or focus is on it (web). A toast with an action stays until it is dismissed or its action is pressed. At most `toastLimit`, 3, show at once; a fourth drops the oldest.
- **Look:** Alert's raised surface with `elevation.overlay` and the tone's icon, in a stack at the bottom of the screen on `layer.toast`, up to `size.overlay.md` wide.
- **Announcing:** the web keeps a Notifications region with a polite live region from the start, so each toast is heard; warning and danger toasts take role alert. iOS and Android announce each message. Toasts never take focus.
- **Figma:** a Toast set built by `packages/core/figma`, 4 variants by tone, with `message` and `showAction`.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- `toastTimeout` is the one duration outside the tokens. If more reading times appear, they can become tokens.
- While a modal Dialog is open, the page behind it, toasts included, is inert; show toasts after it closes.
