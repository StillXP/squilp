# @squilp/tokens

## 0.6.0

### Minor Changes

- 76f37dc: Add `layout.width.form` (640 px) for forms and messages, and `layout.width.sidebar` (256 px) for side navigation. Tailwind gets `max-w-form` and `w-sidebar`.

## 0.5.0

No changes in this release.

## 0.4.0

No changes in this release.

## 0.3.0

No changes in this release.

## 0.2.0

### Minor Changes

- 683553a: Add color.border.success, the border for a positive state such as a winner's path, and size.overlay.md, the width of dialogs such as a match's details (0088).
- d8f96db: Add size.card.sm, the fixed width of cards in columns, such as a bracket's matches (0090).
- 518005d: Add Dialog's shared props and metadata, and the `color.background.scrim` token with its `color.shade` primitives (0109).
- 1ddc244: Add size.overlay.sm, the widest small overlays such as popovers grow (0083).
- 8086fb4: Add the strong text styles, text.strong.md and text.strong.sm: bold at body-md's and caption's sizes, for words that must stand out (0091).

## 0.1.7

### Patch Changes

- 8b3b2a1: Add Button at Alpha on web, iOS and Android, with state color tokens for hover, pressed and disabled (0076).

## 0.1.6

No changes in this release.

## 0.1.5

No changes in this release.

## 0.1.4

### Patch Changes

- 1794f66: `@squilp/core` exports the props that Text, Heading, Icon, Stack and Grid share across React and React Native, their lists of values and `gridColumnsBySizeClass`, and its metadata includes the five components. In `@squilp/tokens`, `text-styles.module.css` is now for components to import rather than `composes` from, and its header comment says so (0071).

## 0.1.3

### Patch Changes

- 8a13ad7: The tokens build also writes `@squilp/tokens/text-styles.module.css`, one class per text style, so CSS Modules can set a style with `composes: heading-md from '@squilp/tokens/text-styles.module.css'`.

## 0.1.2

### Patch Changes

- bfbcaa7: The tokens build also writes `@squilp/tokens/tokens.json`: every token an app or component may use, with its CSS variable, Tailwind classes, value per color mode and alias chain. The MCP server reads it.

## 0.1.1

### Patch Changes

- f8d1e66: The React Native theme has type declarations. Each value keeps its literal type, so text styles fit React Native's style types with no cast.

## 0.1.0

### Minor Changes

- 8e4fce2: First release. `@squilp/tokens` has the foundation tokens as CSS variables, a Tailwind theme and a React Native theme. `@squilp/core` has the size class helper, the semantic icon map and the data formatting helpers.
