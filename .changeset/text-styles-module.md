---
'@squilp/tokens': patch
---

The tokens build also writes `@squilp/tokens/text-styles.module.css`, one class per text style, so CSS Modules can set a style with `composes: heading-md from '@squilp/tokens/text-styles.module.css'`.
