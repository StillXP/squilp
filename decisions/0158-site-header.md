# 0158: Site header joins VolleyXP's product layer

Status: Accepted, its account bullet superseded by 0168 · Date: 2026-12-24

## Context

VolleyXP's page designs have a bar across the top with its name, links to its main places and Sign in, drawn by hand on each screen. The app has only a floating account link. Top app bar (0121) holds a screen's title and actions, not a name, links or a Button.

## Options considered

- **Where it lives:** a Squilp component; an extension of Top app bar, which would do two jobs; or a VolleyXP product component, since no other product needs it.
- **Showing the current place:** underlined links that do not show it, as drawn; Side navigation's highlight, which would sit beside a second one in the sidebar; or a line under the place, on the header's edge.

## Decision

- **Site header is a product layer component** in VolleyXP's repo, with its Figma set in the Squilp library beside Match card (0137).
- **It holds** the VolleyXP name, the main places and the account: Sign in when signed out, or notifications, settings and an Avatar.
- **The current place has accent text and a line under it,** as a selected Tab does. The places are links in a navigation landmark, not tabs.
- **It is 64 px tall,** down from 84.
- **On phones** a menu button opens the places in a Sheet from the side (0157). Inside a tournament, the Top app bar takes its place.

## Consequences

- The app has no Leagues or Live pages yet, so the first version links only to pages that exist.
- It needs the Squilp release with 0157 for its menu on phones.
- It replaces the floating account link.
