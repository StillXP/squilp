# 0143: Breadcrumbs open a menu of the pages at the current level

Status: Accepted · Date: 2026-12-22

## Context

A division in VolleyXP has stages, Pools and Playoffs, each on its own page. VolleyXP's Figma frame for Pools shows an arrow beside the current page in Breadcrumbs, opening a menu that goes to the other stage. Breadcrumbs (0119) drew the current page as text only, and Menu (0118) could not mark an item as the current page.

## Options considered

- **API:** `siblings` on the last step, so Breadcrumbs builds the trigger and the menu; `siblings` on any step, which needs an arrow button beside each link; or a slot where the app passes its own Menu, and has to get the trigger and its accessibility right.
- **The current page in the menu:** a check after its label; a fill, as the frame draws, which Menu already uses for hover and focus; or leaving it out, so the list changes from page to page.
- **The trigger:** the step's own text with an arrow, or a tertiary Button, whose padding and label style do not line up with the other steps.

## Decision

- **Breadcrumbs:** the last item takes `siblings` (`{ key, label, href?, onPress?, current? }[]`), every page at its level in order, the current one too. Without it, nothing changes. Other steps ignore it.
- **Trigger:** a button in `body.md` and `color.text.default` with a `size.icon.sm` expand icon, at least `size.target.min` tall, underlined on hover, with Link's focus ring. It keeps `aria-current="page"`. The menu is named "Pages at this level", in `breadcrumbsWords`.
- **Menu:** items take `current` on every platform. It adds a `size.icon.sm` confirm icon after the label, `aria-current="page"` on the web, and selected on iOS and Android.
- **Menu routing:** on the web, an item with `href` and `onPress` calls `onPress` in place of following the link, as Link (0080) and List (0116) do. A click with a modifier key still opens the link. Before, it did both.
- **Look:** the steps above the page stay subtle Links, not the accent Links in the frame.
- **Figma:** Breadcrumbs gets a boolean `showSiblings`, which shows the arrow; Menu item gets a boolean `current`, which shows the check.
- **Status:** both stay at Beta. The owner tests the menu in Breadcrumbs and the current item in Menu with screen readers.

## Consequences

- An app that relied on a Menu item's `onPress` running and its `href` being followed too now has to navigate in `onPress`.
- `siblings` on the steps above the page can be added later without changing this API.
