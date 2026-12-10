---
'@squilp/core': patch
'@squilp/tokens': patch
---

`@squilp/core` exports the props that Text, Heading, Icon, Stack and Grid share across React and React Native, their lists of values and `gridColumnsBySizeClass`, and its metadata includes the five components. In `@squilp/tokens`, `text-styles.module.css` is now for components to import rather than `composes` from, and its header comment says so (0071).
