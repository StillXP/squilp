# 0123: Bottom navigation

Status: Accepted · Date: 2026-12-14

## Context

Wave 4 lists Bottom navigation on iOS and Android only (plan, Navigation). The VolleyXP app on a phone needs its main places within thumb reach: Events, Teams and Players. Side navigation (0122) does the same job on wide screens. Lock In had no navigation component.

## Options considered

- **Places:** any number, or three to five. Fewer than three is better as Tabs, and more than five makes each place too narrow to read.
- **Labels:** always shown, or on the current place only. Labels always are clearer and easier to tap.
- **Role:** tabs in a tab bar, as iOS and React Navigation announce them, or buttons. Tabs tell screen reader users where they are, such as "1 of 3".
- **Home indicator:** pad for it with a safe-area library, which would be a new dependency, or leave it to the app's safe area, as for the Top app bar (0121).

## Decision

- **Props:** `items` (`BottomNavigationItem[]`: Side navigation's `NavigationItem` with a required `icon`), `value` (the current place's key) and `label` ("Main" by default, from `sideNavigationWords`). Shared in `packages/core/src/components/bottom-navigation.ts`.
- **iOS and Android:** a tab bar of places of equal width on `color.background.page`, below a `border.width.thin` line in `color.border.default`. Each place is a `size.icon.md` icon over a `label.sm` label, and a tab. The current one is selected, in `color.text.accent` with the filled icon (0052); the others are `color.text.muted`. `onPress` is called, or else the `href` is opened. It adds no dependency.
- **Web:** not supported; the metadata says why.
- **Figma:** a Bottom navigation item set (`current`, `state`) and a Bottom navigation set (`places` 3, 4 or 5) built by `packages/core/figma`, with exposed items. Its Code Connect template imports from `@squilp/react-native`; the template builder gained a source and import for components on iOS and Android only.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Apps must place the bar inside their safe area.
- Badges on places, such as a count of new alerts, can be added later.
