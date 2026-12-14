# 0106: Alert

Status: Accepted · Date: 2026-12-14

## Context

Pages and forms need a message that stays until it is dealt with: "Match moved to court 3", "Scores not sent". Lock In had no alert. Toast, later in wave 3, covers brief confirmations that go away.

## Options considered

- **Surface:** the tone's subtle background; or a raised surface with an edge in the tone's color. On the subtle backgrounds, accent links fall just short of 4.5:1 (4.49:1 on info), and the foundation tokens are locked.
- **Announcing:** always a live region; never; or an `announce` prop. An alert that is there when the page loads should not interrupt; one that appears after saving should be heard.
- **Live region kind:** role alert for every tone; or alert for warning and danger and status for info and success, so good news waits its turn.

## Decision

- **Props:** `children` (the message), `title`, `tone` (`info` by default, `success`, `warning`, `danger`), `announce` (false), `action` (a Button or Link) and `onDismiss`, which shows a quiet close Icon button named "Dismiss". Shared in `packages/core/src/components/alert.ts`, with `alertIcons`, `alertWords` and `alertInterrupts`.
- **Look:** `background.raised` with a thin `border.default` border, a thick start edge in the tone's `background` color, and the tone's icon in its text color before the title. Text and links keep their usual contrast.
- **Announcing:** with `announce`, the web gives warning and danger role alert and info and success role status; iOS and Android call `announceForAccessibility` with the title and message when it appears, and warning and danger take the alert role.
- **Not color alone:** the tone's icon, as Badge's (0104).
- **Figma:** an Alert set built by `packages/core/figma`, 4 variants by tone, with `title`, `message`, `showTitle` and `showDismiss`.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- After dismissing, the page moves focus somewhere sensible; Alert cannot know where.
- Toast can share Alert's look and its announcing rules.
