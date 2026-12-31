# @squilp/core

## 0.6.0

### Minor Changes

- 4604e8b: Button and Icon button take `variant="danger-secondary"`, an outlined red button for a destructive action beside other actions. `danger` stays the filled one.

## 0.5.0

### Minor Changes

- 3e365d1: Adds three icons: prize, bracket and stream.
- 2f24aea: Adds five formatting icons for text editors: bold, italic, heading, list and link.
- 3e365d1: Text field and Checkbox take `hideLabel`, for a table whose row and column already name them. Screen readers still say the label.
- 8ce6911: Sheet takes `side`: `bottom`, the default, or `start`, which docks it to the start side of the screen at full height. Use it for Side navigation opened from a menu button on a phone.

### Patch Changes

- 1478d53: Data table: on the web, the row-header column stays in place when the table scrolls sideways, and the table sits on `color.background.raised`. On every platform, a cell that gives `null` is left out of its phone card.

## 0.4.0

No changes in this release.

## 0.3.0

### Minor Changes

- 29a9848: Breadcrumbs' last item takes `siblings`, the pages at its level, and then opens a menu of them (0143). Menu items take `current`, which marks the page people are on with a check.
  
  On the web, a Menu item with both `href` and `onPress` now calls `onPress` in place of following the link, as Link does. A closed Menu is also hidden again: its panel stayed on the page.
- 304418c: Add Date picker at Alpha: a date people type, with a calendar beside the field (0142). `@squilp/core` also exports the calendar date functions behind it.
  
  `@squilp/react-native` has a new peer dependency, `@react-native-community/datetimepicker`. Install it with `npx expo install @react-native-community/datetimepicker`, or with your package manager at version 9. It is native code, so an app that does not run in Expo Go needs a new build.
- 63d4eaf: Add the `forward` icon, Material's `arrow_forward`, the counterpart of `back`.
- 245d726: Side navigation takes `items` on a place, for up to three levels that open and close, and a `header` with an image, an avatar, a title and a description, such as the selected tournament (0144). The levels above the current place open to show it. Without them, nothing changes.
- 2bbd43b: Tag can be a link or a button (0147). `href` makes the whole tag a link, with the forward arrow in place of the status icon; `onPress` with it routes in the app, and alone makes the tag a button. `label` names it for screen readers when the words need more around them, such as "Net Gains advances to Gold bracket". Its target reaches `size.target.min` without changing its height. `onRemove` is ignored on a link or button tag.

### Patch Changes

- e859575: Move Date picker to Beta, with its screen reader, voice control, keyboard and text scaling test records on web, iOS and Android.
- 4c7ed96: Move Accordion, Alert, Avatar, Badge, Bottom navigation, Breadcrumbs, Checkbox, Combobox, Data table, Dialog, Divider, Empty state, List, Menu, Pagination, Progress bar, Radio group, Search field, Select, Sheet, Side navigation, Skeleton, Slider, Spinner, Switch, Tabs, Tag, Text area, Text field, Toast, Tooltip and Top app bar to Beta, with their screen reader, keyboard and text scaling test records on every platform each one supports, their Figma components and their Code Connect templates.

## 0.2.0

### Minor Changes

- d01ea61: Add Accordion's shared props and metadata (0115).
- 4c050dc: Add Alert's shared props, tones, icons, words and metadata (0106).
- 1bd5550: Add Avatar's shared props, sizes, shapes, initials and metadata (0112).
- 136b540: Add Badge's shared props, tones, icons and metadata (0104).
- a4d2a1a: Add Bottom navigation's shared props and metadata, for iOS and Android (0123).
- 8e2ad42: Add Breadcrumbs' shared props and metadata, for the web (0119).
- d5d99a8: Add Button group's shared props and metadata (0079).
- 437dce5: Add Card's shared props and metadata (0081).
- fef60ee: Add Checkbox's shared props and metadata, and the mixed icon (0097).
- fd676e7: Add Combobox's shared props, words, matching and metadata (0096).
- d0cd150: Add Data table's shared props, sorting and filtering helpers, and metadata (0124).
- 518005d: Add Dialog's shared props and metadata, and the `color.background.scrim` token with its `color.shade` primitives (0109).
- 0c1fffc: Add Divider's shared props, orientations and metadata (0111).
- 976f62a: Add Empty state's shared props and metadata (0114).
- 7f35a33: Add Icon button's shared props and metadata (0078).
- 0c4c7c9: Add Link's shared props, words and metadata, and the external icon (0080).
- 1b19ff3: Add List's shared props and metadata (0116).
- 683553a: Add the location icon (Material Symbols location_on), for a place such as a court or venue (0088).
- 5082a9c: Add Menu's shared props and metadata (0118).
- 6ec54f9: Add Pagination's shared props, metadata and `paginationRange`, for the web (0120).
- 1ddc244: Add Popover's shared props and metadata (0083).
- 3011f50: Add Progress bar's shared props, progressText and metadata (0103).
- da21ade: Add Radio group's shared props and metadata (0098).
- daf7c71: Add Search field's shared props, words and metadata (0101).
- 441e691: Add Select's shared props, words and metadata (0095).
- 181d2d8: Add Sheet's shared props and metadata (0110).
- e4191bc: Add Side navigation's shared props, `NavigationItem` and metadata (0122).
- ec8efbb: Add Skeleton's shared props, shapes and metadata (0105).
- c8ad540: Add Slider's shared props, sliderValue and metadata (0100).
- a1841e8: Add Spinner's shared props, words and metadata (0102).
- 910d6e6: Add Switch's shared props and metadata (0099).
- 1bde7e9: Add Tabs' shared props and metadata (0117).
- f2d176e: Add Tag's shared props, words and metadata (0113).
- d0f961a: Add Text area's shared props, words and metadata (0094).
- 9e4d84c: Add Text field's shared props, words and metadata (0093).
- 7a0a87b: Add Toast's shared props, words, timing and metadata (0108).
- 6ecc849: Add Tooltip's shared props and metadata (0107).
- 2246cea: Add Top app bar's shared props and metadata (0121).

### Patch Changes

- fd5b27e: `DataTableValue` is exported. Toast's metadata shows how to call `useToast().show`. The component metadata lists the fields of each type a prop names, such as `ListItem` and `DataTableColumn`. `AccordionItem`, `DataTableColumn`, `ListItem` and `TabItem` default their node type to `ReactNode`, so `DataTableColumn<Row>` and `ListItem` work without it.
- b36ed63: Move Icon button, Button group, Link, Card and Popover to Beta, with their screen reader, keyboard and text scaling test records on web, iOS and Android, their Figma components and their Code Connect templates.

## 0.1.7

### Patch Changes

- ccd8dc8: Move Button to Beta, with its screen reader, keyboard and text scaling test records on web, iOS and Android, its Figma component and its Code Connect template.
- 8b3b2a1: Add Button at Alpha on web, iOS and Android, with state color tokens for hover, pressed and disabled (0076).

## 0.1.6

### Patch Changes

- eebb8b2: Move Text, Heading, Icon, Stack and Grid to Beta, with their screen reader, keyboard and text scaling test records on web, iOS and Android.

## 0.1.5

### Patch Changes

- 63e73be: Stack's metadata now says "the component's own spacing" in lowercase, so it reads as part of a sentence.

## 0.1.4

### Patch Changes

- 1794f66: `@squilp/core` exports the props that Text, Heading, Icon, Stack and Grid share across React and React Native, their lists of values and `gridColumnsBySizeClass`, and its metadata includes the five components. In `@squilp/tokens`, `text-styles.module.css` is now for components to import rather than `composes` from, and its header comment says so (0071).

## 0.1.3

No changes in this release.

## 0.1.2

No changes in this release.

## 0.1.1

No changes in this release.

## 0.1.0

### Minor Changes

- 8e4fce2: First release. `@squilp/tokens` has the foundation tokens as CSS variables, a Tailwind theme and a React Native theme. `@squilp/core` has the size class helper, the semantic icon map and the data formatting helpers.
