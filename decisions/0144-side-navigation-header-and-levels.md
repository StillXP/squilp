# 0144: Side navigation has a header and up to three levels

Status: Accepted · Date: 2026-12-22

## Context

Inside a tournament, VolleyXP's places are nested: Events holds the divisions, and a division holds Pools and Bracket. VolleyXP's Figma frame for Pools draws them as three levels in Side navigation, under a header with the tournament's photo, logo, name and organizer. Side navigation (0122) was one flat list with nothing above it.

## Options considered

- **Pressing a place with levels:** only open or close it; go there, with a separate button for the arrow, which gives each row two targets and two tab stops; or go there and open it, so people cannot look inside without leaving their page.
- **The current place:** mark the page itself; mark only the main place that holds it, as the frame draws, so Pools and Bracket look the same; or mark both in two strengths, a second look to maintain.
- **The header's API:** an object Squilp draws; a slot, where each app builds the layout and its accessibility; or a separate component.
- **Pressing the header:** nothing; go to the tournament's home, which the first place already does; or open a menu of tournaments, which the frame does not draw.

## Decision

- **Levels:** a place takes `items`, and so do the places in it, for three levels. Each level has its own type (`SideNavigationItem`, `SideNavigationLevel2Item`, `SideNavigationLevel3Item`), so a fourth is a type error. Icons are for main places only. `NavigationItem`, which Bottom navigation shares, does not change.
- **Pressing a place with `items`** only opens or closes them; its `href` and `onPress` are not used. A place that also has its own page lists it as a child, such as "All events".
- **Open levels:** the component keeps them. The levels above `value` start open, and open again when `value` moves under other places. Others stay as people left them.
- **Current:** only the page itself is marked. While a closed level hides it, the outermost closed place that holds it is marked, with `aria-current="true"`.
- **Header:** `header` is `{ title, description?, image?, avatar? }`, with addresses for the pictures. It shows what is selected and cannot be pressed. The image is twice as wide as it is tall, cropped to fit. The avatar is a square `md` Avatar, with the title's initials when there is no picture. Both are decorative.
- **Look:** the title is `label.lg` and the description `caption` in `color.text.muted`, above a line. With a header, the places have `space.inset.sm` around them, so the page gives the navigation no padding of its own. The surface and its edge stay the page's.
- **Indents:** the second level lines up with the labels above it, and the third is `space.inset.md` further in: 44 and 60 px. The frame's 48 and 64 are primitives, which components do not use.
- **Arrow:** a `size.icon.sm` expand icon that turns when the level is open, as in Accordion (0115). The frame draws it the same way in both states.
- **Figma:** Navigation item gets `level` (`1`, `2`, `3`) and `showArrow`, with an exposed Navigation arrow whose `expanded` turns it: 15 variants, where an `arrow` variant would take 35. Side navigation gets an `items` slot in place of four fixed items and `showItem4`, so any structure can be drawn, and a `header` variant with `title`, `description`, `showDescription`, `showImage` and an exposed Avatar. The header is a variant because it changes the padding around the places.
- **Status:** stays at Beta. The owner tests the levels and the header with screen readers.

## Consequences

- In Figma, a Side navigation placed before this loses the labels and icons of its four items. VolleyXP's file had none.
- The rows in Figma's slot have the same gap at every level, while code has none inside a level.
- The frame has to change to match: Pools marked in place of Events, and the arrows turned on open levels.
- Props to control which levels are open, or a header that can be pressed, can be added later without changing this API.
