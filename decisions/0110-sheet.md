# 0110: Sheet

Status: Accepted, bottom-only placement superseded by 0157 · Date: 2026-12-14

## Context

VolleyXP shows a match's details in a sheet on phones, and Select's and Combobox's native lists already open at the bottom of the screen in a shared panel that was to move onto Sheet (0095, 0096). Lock In's native Sheet (audit: Rework) carried both a docked and a centered placement, four sizes and its own reduce-motion hook, and served as Lock In's Modal too.

## Options considered

- **Placement:** docked and centered in one component, as Lock In did; or Sheet docked to the bottom only, since Dialog (0109) is the centered one.
- **Dismissal:** drag to dismiss, which needs a gesture library or a hand-built PanResponder; or Close, the scrim, Escape and the back button, as Dialog has.
- **Width on wide screens:** the full width; a side panel; or as wide as the screen up to `size.overlay.md`, centered at the bottom.

## Decision

- **Props:** Dialog's without `role` and `size`: `title`, `description`, `children`, `actions`, `open` and `onOpenChange`. Shared in `packages/core/src/components/sheet.ts`; it uses `dialogWords` for Close.
- **Web:** Dialog's native `<dialog>`, docked to the bottom. Dialog and Sheet share an internal hook, `useModalDialog`, for `showModal()`, focus return, Escape through `onOpenChange` and the press on the scrim.
- **iOS and Android:** a transparent `Modal` that slides up, over `color.background.scrim`. Close, the back button, the escape gesture or a press on the scrim closes it. No drag to dismiss and no new dependency.
- **Look:** Dialog's modal surface with its top corners rounded and no bottom border, as wide as the screen up to `size.overlay.md`, leaving twice `size.target.min` of scrim above it to press. The body scrolls; the title and actions stay. On the web it slides up over `motion.duration.normal`.
- **Select and Combobox:** their native list of options now opens in a Sheet, titled with the label, with Close and the scrim. Combobox's search box drops its own side margin, since the Sheet's body has one.
- **Figma:** a Sheet set built by `packages/core/figma`: `screen` (`compact` at `size.overlay.sm`, `regular` at `size.overlay.md`), Figma's own, with `title`, `description`, `showDescription`, and the `children` and `actions` slots.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- With no drag handle, people close a Sheet with Close, the scrim or the back button; a drag can be added later with a gesture library, which needs its own decision.
- On iPhones with a home indicator, the actions sit `space.inset.sm` above the screen's edge: there is no safe-area inset without a new dependency.
- The Bracket's match detail sheet (0088) can move onto Sheet in a later change.
