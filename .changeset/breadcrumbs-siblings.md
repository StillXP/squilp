---
'@squilp/core': minor
'@squilp/react': minor
'@squilp/react-native': minor
---

Breadcrumbs' last item takes `siblings`, the pages at its level, and then opens a menu of them (0143). Menu items take `current`, which marks the page people are on with a check.

On the web, a Menu item with both `href` and `onPress` now calls `onPress` in place of following the link, as Link does. A closed Menu is also hidden again: its panel stayed on the page.
