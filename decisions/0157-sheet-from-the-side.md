# 0157: Sheet can open from the side, for a tournament's places on phones

Status: Accepted · Date: 2026-12-24

Supersedes the bottom-only placement in 0110.

## Context

On wide screens, VolleyXP's Side navigation lists a tournament's places: its home, each event with its own pages, Matches and Teams (0144). On phones there was no way to reach them. Squilp's guidance sends phones to Bottom navigation (0123), which is for the app's own main places and stays the same on every screen, while these change with each tournament. Drawings of each option are in the VolleyXP Figma file (0136).

## Options considered

- **Reaching the places:** Bottom navigation only inside a tournament, which would come and go; Tabs under the app bar, which show the places but take several screens to go from one event's bracket to another's; or a menu button that opens Side navigation.
- **Where the menu opens:** from the bottom in Sheet as it was, close to the thumb, but the panel grows as levels open and rows move under the finger; or from the side at full height, which stays still and holds more events.
- **How:** a `side` prop on Sheet; or a separate Drawer component, with a second copy of Sheet's dialog behavior, focus handling and look.

## Decision

- **Sheet takes `side`:** `bottom` by default, or `start`. Its other props do not change. `sheetSides` is in `packages/core/src/components/sheet.ts`.
- **Look of `start`:** as tall as the screen and up to `size.overlay.sm` wide, leaving at least twice `size.target.min` of scrim beside it to press. The corners away from the edge are rounded. It slides in from its edge, and is on the right in right-to-left languages.
- **iOS and Android:** Modal cannot slide sideways, so the panel moves itself, and stands still when people reduce motion. Its title starts twice `size.target.min` lower, clear of the status bar and the notch, since measuring them needs a new dependency.
- **On phones, a tournament's places open from a menu button** in the Top app bar, in Side navigation inside this Sheet. The Sheet's title and description take the place of the navigation's header. Sign in goes in the Sheet's actions.
- **Bottom navigation** stays the choice for the app's own main places on phones.
- **Figma:** Sheet gains a `side` property. Sheets already placed become `side=bottom`.
- **Status:** stays at Beta. The owner tests `start` with screen readers.

## Consequences

- Picking a place must close the Sheet, which is the app's job, since the app owns `open`.
- Pressing a place with levels only opens it (0144), so an event's own page needs a row, such as Overview, on every screen size.
- An `end` side can be added later without changing this API.
