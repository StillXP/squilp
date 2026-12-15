# 0122: Side navigation

Status: Accepted · Date: 2026-12-14

## Context

Wave 4 lists Side navigation on every platform (plan, Navigation). VolleyXP's web app on a laptop and the app on a tablet need its main places beside the content: Events, Teams and Players. Bottom navigation (0123) does the same job on phones. Lock In had no navigation component.

## Options considered

- **Current place:** state kept by the component, or a `value` the router passes. The router already knows the current page, so a second copy could disagree with it.
- **Groups:** headed sections now, or one list for now. VolleyXP has five places or fewer, so one list is enough.
- **Collapsing to icons:** a rail of icons alone, or labels always. Labels always are clearer, and the page can switch to Bottom navigation where space is short.
- **Roles on iOS and Android:** links, or buttons marked selected. Selected buttons are what VoiceOver and TalkBack read for the current item in a list of places.

## Decision

- **Props:** `items` (`{ key, label, icon?, href?, onPress? }[]`), `value` (the current place's key) and `label` ("Main" by default, in `sideNavigationWords`). `NavigationItem` is shared with Bottom navigation. Shared in `packages/core/src/components/side-navigation.ts`.
- **Look:** places at least `size.control.md` tall with `radius.control`, a `size.icon.md` icon and a `label.md` label. The current place is `color.background.accent-subtle` with `color.text.on-accent-subtle` and the filled icon (0052).
- **Web:** a `nav` landmark named by `label`, holding a list of links, or buttons without `href`. The current place has `aria-current="page"`. With `href` and `onPress`, a plain click calls `onPress` so the router can move, as in List (0116).
- **iOS and Android:** buttons, with the current place selected. `onPress` is called, or else the `href` is opened.
- **Figma:** a Navigation item set (`current`, `state`) and a Side navigation set (`icons`) built by `packages/core/figma`, with four exposed items.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Groups with headings, and an icon rail, can be added later as options.
- Pages choose between Side navigation and Bottom navigation by size class (0066).
