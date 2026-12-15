# 0121: Top app bar

Status: Accepted · Date: 2026-12-14

## Context

Wave 4 lists Top app bar on the web, iOS and Android (plan, Navigation). VolleyXP's screens on a phone need a title, a way back, and a place for actions such as Share. Breadcrumbs (0119) are web only and leave going back on iOS and Android to this bar. Lock In had no app bar.

## Options considered

- **Content:** a title, back and actions as props, or slots for any content. Props keep every screen's bar alike and let the bar name its buttons and add tooltips.
- **Overflow:** any number of action buttons, which crowds a phone, or up to two with the rest in a Menu behind More actions.
- **Status bar on iOS and Android:** pad for it with `react-native-safe-area-context`, which would be a new dependency, or leave it to the app's safe area, which Expo Router and React Navigation already give.
- **Sticking:** stick to the top on the web, or let the page place it. The page knows which part scrolls.

## Decision

- **Props:** `title`, `onBack`, `actions` (`{ key, icon, label, onPress?, disabled? }[]`, up to two), `menu` (Menu's items) and `headingLevel` (1 by default, web only). The words Back and More actions live in `topAppBarWords`. Shared in `packages/core/src/components/top-app-bar.ts`.
- **Look:** tertiary md Icon buttons with `space.inset.sm` around them, the title in `heading.sm` on one line ending in an ellipsis, on `color.background.page` with a `border.width.thin` line in `color.border.default` below.
- **Web:** a `header` with the title as a heading. Each Icon button has a Tooltip naming it, and More actions opens a Menu.
- **iOS and Android:** a row with the title as a header. The bar does not pad for the status bar, and adds no dependency.
- **Figma:** a Top app bar set built by `packages/core/figma`, with `back`, a `title` text, exposed action Icon buttons and show toggles.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Apps must place the bar inside their safe area on iOS and Android.
- A large title, or a bar that hides as people scroll, can be added later as options.
