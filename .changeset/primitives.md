---
'@squilp/core': patch
'@squilp/react': patch
'@squilp/react-native': patch
'@squilp/tokens': patch
---

Add the primitives Text, Heading, Icon, Stack and Grid to `@squilp/react` and `@squilp/react-native`, at Alpha, with `SquilpProvider` for color modes on React Native. `@squilp/core` exports the props each component shares, their lists of values and `gridColumnsBySizeClass`, and its metadata includes the five components. In `@squilp/tokens`, `text-styles.module.css` is now for components to import rather than `composes` from, and its header comment says so (0071).
