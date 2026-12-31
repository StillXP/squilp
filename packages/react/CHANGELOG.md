# @squilp/react

## 0.6.0

### Minor Changes

- 4604e8b: Button and Icon button take `variant="danger-secondary"`, an outlined red button for a destructive action beside other actions. `danger` stays the filled one.

### Patch Changes

- ad815cb: Data table: a hidden caption no longer leaves an empty strip above a table whose first column stays in place, and on phones that table's checkboxes no longer cover the names.
- 3dfae1f: Menu and Popover no longer open again when the page renders while a press outside is closing them.
- Updated dependencies [4604e8b]
- Updated dependencies [76f37dc]
  - @squilp/core@0.6.0
  - @squilp/tokens@0.6.0

## 0.5.0

### Minor Changes

- 1478d53: Data table: on the web, the row-header column stays in place when the table scrolls sideways, and the table sits on `color.background.raised`. On every platform, a cell that gives `null` is left out of its phone card.
- 3e365d1: Text field and Checkbox take `hideLabel`, for a table whose row and column already name them. Screen readers still say the label.
- 8ce6911: Sheet takes `side`: `bottom`, the default, or `start`, which docks it to the start side of the screen at full height. Use it for Side navigation opened from a menu button on a phone.

### Patch Changes

- Updated dependencies [1478d53]
- Updated dependencies [3e365d1]
- Updated dependencies [2f24aea]
- Updated dependencies [3e365d1]
- Updated dependencies [8ce6911]
  - @squilp/core@0.5.0
  - @squilp/tokens@0.5.0

## 0.4.0

### Minor Changes

- 0854279: Text area takes `ref`, which gives its field: the web's `textarea`, or React Native's `TextInput` (0149).

### Patch Changes

- @squilp/core@0.4.0
  - @squilp/tokens@0.4.0

## 0.3.0

### Minor Changes

- 29a9848: Breadcrumbs' last item takes `siblings`, the pages at its level, and then opens a menu of them (0143). Menu items take `current`, which marks the page people are on with a check.
  
  On the web, a Menu item with both `href` and `onPress` now calls `onPress` in place of following the link, as Link does. A closed Menu is also hidden again: its panel stayed on the page.
- 304418c: Add Date picker at Alpha: a date people type, with a calendar beside the field (0142). `@squilp/core` also exports the calendar date functions behind it.
  
  `@squilp/react-native` has a new peer dependency, `@react-native-community/datetimepicker`. Install it with `npx expo install @react-native-community/datetimepicker`, or with your package manager at version 9. It is native code, so an app that does not run in Expo Go needs a new build.
- 245d726: Side navigation takes `items` on a place, for up to three levels that open and close, and a `header` with an image, an avatar, a title and a description, such as the selected tournament (0144). The levels above the current place open to show it. Without them, nothing changes.
- 2bbd43b: Tag can be a link or a button (0147). `href` makes the whole tag a link, with the forward arrow in place of the status icon; `onPress` with it routes in the app, and alone makes the tag a button. `label` names it for screen readers when the words need more around them, such as "Net Gains advances to Gold bracket". Its target reaches `size.target.min` without changing its height. `onRemove` is ignored on a link or button tag.

### Patch Changes

- 66791d4: Data table's caption spans the cards on narrow screens. Without sort buttons beside it, it shrank to its longest word.
- Updated dependencies [29a9848]
- Updated dependencies [e859575]
- Updated dependencies [304418c]
- Updated dependencies [63d4eaf]
- Updated dependencies [4c7ed96]
- Updated dependencies [245d726]
- Updated dependencies [2bbd43b]
  - @squilp/core@0.3.0
  - @squilp/tokens@0.3.0

## 0.2.0

### Minor Changes

- e2f5ba7: First public release of the React and React Native components (0135).

### Patch Changes

- 53d3994: Export the types the components' props name, such as `DataTableColumn`, `SelectOption` and `TabItem`, so code can import them from the React package it uses.
- fd5b27e: `DataTableValue` is exported. Toast's metadata shows how to call `useToast().show`. The component metadata lists the fields of each type a prop names, such as `ListItem` and `DataTableColumn`. `AccordionItem`, `DataTableColumn`, `ListItem` and `TabItem` default their node type to `ReactNode`, so `DataTableColumn<Row>` and `ListItem` work without it.
- Updated dependencies [d01ea61]
- Updated dependencies [4c050dc]
- Updated dependencies [1bd5550]
- Updated dependencies [136b540]
- Updated dependencies [a4d2a1a]
- Updated dependencies [683553a]
- Updated dependencies [8e2ad42]
- Updated dependencies [d5d99a8]
- Updated dependencies [d8f96db]
- Updated dependencies [437dce5]
- Updated dependencies [fef60ee]
- Updated dependencies [fd676e7]
- Updated dependencies [d0cd150]
- Updated dependencies [518005d]
- Updated dependencies [0c1fffc]
- Updated dependencies [976f62a]
- Updated dependencies [7f35a33]
- Updated dependencies [0c4c7c9]
- Updated dependencies [1b19ff3]
- Updated dependencies [683553a]
- Updated dependencies [5082a9c]
- Updated dependencies [6ec54f9]
- Updated dependencies [1ddc244]
- Updated dependencies [3011f50]
- Updated dependencies [fd5b27e]
- Updated dependencies [da21ade]
- Updated dependencies [daf7c71]
- Updated dependencies [441e691]
- Updated dependencies [181d2d8]
- Updated dependencies [e4191bc]
- Updated dependencies [1ddc244]
- Updated dependencies [ec8efbb]
- Updated dependencies [c8ad540]
- Updated dependencies [a1841e8]
- Updated dependencies [8086fb4]
- Updated dependencies [910d6e6]
- Updated dependencies [1bde7e9]
- Updated dependencies [f2d176e]
- Updated dependencies [d0f961a]
- Updated dependencies [9e4d84c]
- Updated dependencies [7a0a87b]
- Updated dependencies [6ecc849]
- Updated dependencies [2246cea]
- Updated dependencies [b36ed63]
  - @squilp/core@0.2.0
  - @squilp/tokens@0.2.0
