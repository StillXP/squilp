---
title: Navigation
description: Moving between an app's main places, the views of one place, and back, on every platform.
---

## Overview

Navigation has three levels, each with its own component, so people always know whether they are changing places, changing views or going back.

| People want to | On a phone | On wider screens |
| --- | --- | --- |
| Go to another of the app's main places | [Bottom navigation](/components/bottom-navigation/) | [Side navigation](/components/side-navigation/) |
| Go to a place inside a tournament or event | [Side navigation](/components/side-navigation/) in a [Sheet](/components/sheet/) from the side, opened by a menu button | Side navigation |
| See another view of the same place | [Tabs](/components/tabs/) | Tabs |
| Go back, or up a level | [Top app bar](/components/top-app-bar/)'s back button | [Breadcrumbs](/components/breadcrumbs/) |
| Go to one related page | [Link](/components/link/) | Link |
| Do something, not go somewhere | [Button](/components/button/) | Button |

## Main places

- Three to five on a phone, along the bottom; three to seven on wider screens, in a column beside the content. Use the same places in the same order on every platform.
- The current place is marked by the component; never mark it another way.
- Switch from Bottom navigation to Side navigation when the size class is `medium` or wider ([Layout](/foundations/layout/)), so the app on a tablet and the web on a laptop look alike.
- Each place keeps where people were in it, so switching back returns them there.

## Places inside a tournament or event

- They change from one tournament to the next, so they don't go in Bottom navigation, which is the same on every screen (0157).
- On a phone, the Top app bar's menu action opens them in a Sheet with `side="start"`, titled with the tournament's name. Picking a place closes the Sheet.
- On wider screens, the same Side navigation sits beside the content, with its header.

## Views of one place

- Tabs for two to six views of the same thing that people compare, such as a schedule by day or by court.
- Not for steps in a task, or sections people read one after another; use headings or an [Accordion](/components/accordion/) instead.

## Going back

- On a phone, every screen below a main place has a Top app bar with a back button and the screen's title. The system back gesture does the same.
- On the web, pages three or more levels deep show Breadcrumbs above their heading. The browser's back button always works: every view people can reach has its own URL.

## Links and buttons

- A Link goes somewhere, and says where: "View the bracket", not "Click here". A Button does something in the current view.
- Links that leave the app set `external`, so people know before they press.

## Platform notes

- **Web:** the main navigation is a `nav` landmark, and each page has one `h1`. Add a "Skip to content" link before the navigation.
- **iOS and Android:** the Top app bar's title is the screen's heading, and focus goes to it when a screen opens.

## Accessibility

- Each navigation component has a `label`, such as "Main", so screen readers can tell landmarks apart.
- The current place, view and page are announced as current.
- Focus moves to the new screen's heading when a screen opens, and back to what opened it when it closes.
