# Figma components

Builds the component pages of the Figma library from `@squilp/core` (decision records 0072 and 0073). Code is the source of truth: never edit these components or their Docs, Props and Prototype frames by hand. A script rebuilds them on its next run.

Today it builds the primitives, Grid, Text, Heading, Icon and Stack, and the Actions: Button, Icon button, Button group and Link, Card and Popover, and the first of the Inputs, Text field, Text area, Select, Combobox, Checkbox, Radio group, Switch, Slider, Search field and Date picker, and the first of Feedback, Spinner, Progress bar, Badge, Skeleton, Alert, Tooltip, Toast, Dialog and Sheet, and the first of Navigation and Data display, Divider, Avatar, Tag, Empty state, Accordion, List, Tabs, Menu, Breadcrumbs, Pagination, Top app bar, Side navigation, Bottom navigation and Data table.

## What it uses

- The component metadata (`metadata/components/*.json`), the icon map and Material Symbols paths (`icons/`), and the value lists in the built package (`dist/index.js`).
- The variables and text styles from the token sync (`packages/tokens/figma`). Run the token sync first: a script stops if a variable or style it binds is missing.
- **The official Figma MCP**, which runs each script unchanged through `use_figma`.

## Steps

1. **Build** the package and the scripts: `pnpm turbo run build --filter=@squilp/core`, then `pnpm --filter @squilp/core figma`. This writes one script per page to `figma/dist/`, and two for Icon: `Icons.js` builds the icon sets, `Icon.js` the component.
2. **Run the scripts** through the official Figma MCP, unchanged, in this order: Grid, Text, Heading, Icons, Icon, Stack, Button, Icon button, Button group, Card, Link, Popover, Text field, Text area, Select, Combobox, Checkbox, Radio group, Switch, Slider, Search field, Date picker, Spinner, Progress bar, Badge, Skeleton, Alert, Tooltip, Toast, Dialog, Sheet, Divider, Avatar, Tag, Empty state, Accordion, List, Tabs, Menu, Breadcrumbs, Pagination, Top app bar, Side navigation, Bottom navigation, Data table. Icon, Button and Icon button swap between the sets Icons builds, Stack's samples use Text, Heading and Icon, Button group's use Button and Icon button, Card's use Heading and Text, Link uses Icons and Text, Popover uses Button, Heading and Text, Side navigation uses Icons and Avatar, Text field, Search field and Date picker use Icons and Icon button, and Text area, Select, Combobox, Checkbox and Radio group use Icons, so they come first. Try a change on the draft file before the library.
3. **Check the result.** Each script returns the components and frames it created, updated and removed, and the component's properties. Take a screenshot of the component set, the Props frame and the Prototype frame.

## What each page holds

Every page follows Lock In's format, on Squilp variables and text styles (0029, 0073): Docs at the top left, the component under it, the Prototype under that, and Props to the right.

- **Docs:** the summary, "When to use", "When not to use" and "Accessibility" cards from the metadata, and the import lines for the platforms the component supports.
- **Props:** a "Where Figma and code differ" summary, then a table of each code prop with its Figma property, both types and defaults, a status (Aligned, Differs, Code only or Figma only) and notes. Rows that differ are tinted yellow, and rows on one side only blue. The code type comes from the metadata and the Figma type from the component set. The status and notes come from `figmaProps` in `components.js`.

| Page | Component | Properties |
|---|---|---|
| Grid | None, Figma cannot follow a frame's own width. A Layout frame explains how to build one from a frame and the `layout/…` grid styles. | |
| Text | Text, 9 variants | `variant`, `children` (text) |
| Heading | Heading, 6 variants | `size`, `children` (text) |
| Icon | Icon, 4 variants, plus one `Icons/<name>` set per icon in an Icons section, built by `Icons.js` | `size`, `name` (instance swap), and `filled` on the nested icon |
| Stack | Stack, 11 variants | `direction`, `gap`, `children` (slot) |
| Button | Button, 90 variants: `variant` × `size` × `state`, plus `disabled` and `loading` at the default state (0077) | `variant`, `size`, `state`, `disabled`, `loading`, `children` (text), `showIconStart` / `iconStart`, `showIconEnd` / `iconEnd` (instance swap) |
| Icon button | Icon button, 90 variants, square, with Button's states and colors (0078) | `variant`, `size`, `state`, `disabled`, `loading`, `icon` (instance swap). `label` is code only |
| Button group | Button group, 2 variants, a wrapping `children` slot with a secondary and a primary Button (0079) | `align`, `children` (slot). `label` is code only |
| Card | Card, 5 variants: `pressable` and the Figma-only `state`. `media` and `children` are slots, and `showMedia` shows the media slot (0081) | `children`, `media`. `pressable` stands for `href` or `onPress`, which are code only |
| Link | Link, 18 variants: `variant`, `external` and the Figma-only `state`. The underline is a rectangle bound to the border width variables, and the icon a fixed `Icons/next` or `Icons/external` instance (0080) | `children`, `variant`, `external`. `href` and `onPress` are code only |
| Popover | Popover, 2 variants: `open`. A `trigger` slot holding a Button, and the `children` slot under it, which is the panel itself, bound to `size/overlay/sm` and the overlay color, border, radius and `elevation/overlay`: Figma allows slots only directly in a component (0087) | `trigger`, `children` (slots), `open`. `label` and `onOpenChange` are code only; draw `defaultOpen` with `open` |
| Text field | Text field, 15 variants: `size` × `state` (`default`, `focus`) × `invalid`, with `disabled` drawn only at the default state. The label with its asterisk, the description, the box with an `iconStart` swap, prefix, suffix and the Icon button for Show password, and the error under it, all 320 wide. The box is bound to the control size, inset, radius and border tokens; the focus ring sits outside it, as on the web (0093) | `label`, `value`, `description`, `error`, `prefix`, `suffix` (text), `required`, `showLabel`, `showDescription`, `showIconStart`, `showPrefix`, `showSuffix`, `showPasswordButton`, `iconStart`. `showLabel` off is `hideLabel` (0159). `showPasswordButton` stands for `type="password"`; the other types, `placeholder`, `autoComplete`, `name` and the handlers are code only |
| Text area | Text area, 5 variants: `state` (`default`, `focus`) × `invalid`, with `disabled` only at the default state. The label with its asterisk, the description, the box three lines of `body/md` tall that grows with `value`, and the line under it with the error and the count, all 320 wide (0094) | `label`, `value`, `description`, `error`, `count` (text), `required`, `showDescription`, `showCount`. `showCount` stands for `maxLength`; `rows`, `maxRows`, `placeholder`, `name` and the handlers are code only |
| Select | Select, 15 variants: `size` × `state` (`default`, `focus`) × `invalid`, with `disabled` only at the default state. The label with its asterisk, the description, the box with the choice and the `expand` icon, and the error, all 320 wide (0095) | `label`, `value`, `description`, `error` (text), `required`, `showDescription`. `value` holds the chosen option's label; a placeholder is `value` in `color/text/muted`. `options`, `placeholder`, `name` and the handler are code only |
| Combobox | Combobox, built as Select: the same 15 variants and properties. Its prototype draws the list open under a focused field, narrowed by what was typed, with the first match highlighted (0096) | As Select. `value` holds the chosen option's label, or what was typed while the list is open |
| Checkbox | Checkbox, 15 variants: `checked` (`false`, `true`, `mixed`) × `state` (`default`, `focus`) × `invalid`, with `disabled` only at the default state. The box and the label on one row, the description and the error under the label, 320 wide (0097) | `label`, `description`, `error` (text), `required`, `showLabel`, `showDescription`. `showLabel` off is `hideLabel` (0159); `checked=mixed` stands for `indeterminate`; `name`, `value` and the handler are code only |
| Radio group | Radio, 10 variants: `checked` × `state` (`default`, `focus`) × `invalid`, with `disabled` only at the default state, one option. Radio group, 6 variants: `direction` × `invalid` or `disabled`, holding three exposed Radio instances, 320 wide (0098) | Group: `label`, `description`, `error` (text), `required`, `showDescription`, `showOption3`. Radio: `label`, `description` (text), `showDescription`. Each option's label and `checked` stand for `options` and `value`; `name` and the handler are code only |
| Switch | Switch, 6 variants: `checked` × `state` (`default`, `focus`), with `disabled` only at the default state. The label, then the track at the end of the row, 320 wide (0099) | `label`, `description` (text), `showDescription`. The handler is code only |
| Slider | Slider, 3 variants: `state` (`default`, `focus`), with `disabled` only at the default state. The label and the value, the description, then the track with the thumb at 60%, 320 wide (0100) | `label`, `value`, `description` (text), `showDescription`. `min`, `max`, `step`, `formatValue` and the handler are code only |
| Search field | Search field, 12 variants: `size` × empty, with text, focused with text, and disabled with text (`state`, `filled`, `disabled`). The label, the description, and the box with the search icon, the text and the clear button, 320 wide (0101) | `label`, `value`, `placeholder`, `description` (text), `showLabel`, `showDescription`. `showLabel` off is `hideLabel`; `name` and the handlers are code only |
| Date picker | Date picker, built as Select: the same 15 variants, with the calendar button in place of the expand icon, and none when disabled. Its prototype draws the web’s calendar open on the chosen day; iOS and Android open the system’s (0142) | `label`, `value`, `description`, `error` (text), `required`. `description` always shows and ends with the example, which code adds itself |
| Spinner | Spinner, 4 variants: `size` (`md`, `sm`, `lg`, `xl`). A still ring of `border/width/thick` in `color/text/accent`, open at the top (0102) | None. `label` and `color` are written in the handoff |
| Progress bar | Progress bar, 6 variants: `progress` (`40`, `0`, `25`, `50`, `75`, `100`); text `label`, `shown`, `description` and boolean `showDescription`. A `color/border/strong` pill filled with `color/background/accent` (0103) | `max` is written in the handoff; `shown` stands for `formatValue` |
| Badge | Badge, 28 variants: `tone` (7) by `variant` (`subtle`, `solid`) by `size` (`md`, `sm`); text `label` and boolean `showIcon`. Status tones hold their Icons glyph (0104) | `icon` is written in the handoff |
| Skeleton | Skeleton, 3 variants: `shape` (`text`, `block`, `circle`). Still bones in `color/background/subtle`; text is three `body/md` lines (0105) | `lines` and `size` are written in the handoff; the pulse is code only |
| Alert | Alert, 4 variants: `tone`; text `title` and `message`, booleans `showTitle` and `showDismiss`. A raised surface with a thick start edge in the tone's color, its icon, and a quiet close Icon button (0106) | `announce` and `action` are written in the handoff |
| Tooltip | Tooltip, 2 variants: `side` (`above`, `below`), text `content`, and its trigger, an exposed quiet Icon button (0107) | `side` is Figma's: code places it above, or below when there is no room |
| Toast | Toast, 4 variants: `tone`; text `message`, boolean `showAction` with an exposed tertiary Button, and a quiet close Icon button (0108) | The action's `onPress` and the timing are code only |
| Dialog | Dialog, 4 variants: `role` × `size`; text `title` and `description`, boolean `showDescription`, slots `children` and `actions` (0109) | `open` and `onOpenChange` are code only; code draws the scrim |
| Sheet | Sheet, 3 variants: `side` (`bottom`, `start`) × `screen` (`compact`, `regular`), with `start` drawn only at `compact`; text `title` and `description`, boolean `showDescription`, slots `children` and `actions` (0110, 0157) | `screen` is Figma's: code is as wide as the screen up to `size.overlay.md`. Set the height of `side=start` to the screen's. `open` and `onOpenChange` are code only |
| Divider | Divider, 2 variants: `orientation` (`horizontal`, `vertical`), a line of `border/width/thin` in `color/border/default` (0111) | `decorative` is written in the handoff |
| Avatar | Avatar, 6 variants: `shape` (`circle`, `square`) by `size` (`md`, `sm`, `lg`); text `initials` (0112) | Figma takes the initials, code the `name`. A picture is an image fill; `src` and `decorative` are written in the handoff |
| Tag | Tag, 14 variants: `tone` (Badge's 7) by `size` (`md`, `sm`); text `label`, boolean `showRemove` (0113) | `showRemove` stands for `onRemove`; `icon` is written in the handoff |
| Empty state | Empty state, 2 variants: `screen` (`regular`, `compact`); text `title` and `description`, booleans `showDescription` and `showIcon`, an exposed Icon, slot `action` (0114) | `screen` is Figma's. `headingLevel` is written in the handoff |
| Accordion | Accordion, 2 variants: `expanded` (`false`, `true`); text `title`, slot `content`. One instance is one section (0115) | Stack one instance per item. `headingLevel` is written in the handoff |
| List | List, 6 variants: `pressable` (`false`, `true`), `state` (`default`, `hover`, `pressed`, `focus`), `disabled`; text `title` and `description`, booleans `showDescription`, `showLeading` and `showTrailing`, slots `leading` and `trailing`. One instance is one row (0116) | Stack one instance per item, with Dividers between. `state` is Figma's. `label` and `href` are written in the handoff |
| Tabs | Tabs, 2 variants: `fitted` (`false`, `true`); four exposed Tab instances, booleans `showTab3` and `showTab4`, slot `content`. Tab, 7 variants: `selected`, `state` (`default`, `hover`, `focus`), `disabled`; text `label` (0117) | Set each tab from the Tabs instance. `state` is Figma's. `label` is written in the handoff |
| Menu | Menu, 2 variants: `icons` (`true`, `false`); four exposed Menu item instances, booleans `showItem3` and `showItem4`. Menu item, 7 variants: `state` (`default`, `hover`, `focus`), `danger`, `disabled`; text `label`, booleans `showIcon` and `current`, an exposed Icon (0118, 0143) | Drawn open, without its trigger. `state` is Figma's. `label` is written in the handoff |
| Breadcrumbs | Breadcrumbs, 3 variants: `levels` (`3`, `2`, `1`); exposed subtle Link instances, text `current`, boolean `showSiblings` (0119, 0143) | Web only. `showSiblings` stands for `siblings`. Each `href`, the siblings and `label` are written in the handoff |
| Pagination | Pagination, 2 variants: `layout` (`regular`, `compact`), Figma's; exposed Page instances. Page, 5 variants: `current`, `state` (Figma's); text `label` (0120) | Web only. `count` is the last page's number. `href` and `label` are written in the handoff |
| Top app bar | Top app bar, 2 variants: `back` (`true`, `false`); text `title`; exposed Icon buttons `action 1` and `action 2`, booleans `showAction1`, `showAction2` and `showMore` (0121) | Drawn at `size/overlay/sm`. Action labels and the menu's items are written in the handoff |
| Side navigation | Side navigation, 4 variants: `icons` × `header` (`false`, `true`); slot `items` holding one Navigation item per row; text `title` and `description`, booleans `showDescription` and `showImage`, an exposed Avatar. Navigation item, 15 variants: `level` (`1`, `2`, `3`) × `current` × `state` (Figma's); text `label`, booleans `showIcon` and `showArrow`, an exposed Icon and Navigation arrow. Navigation arrow, 2 variants: `expanded` (0122, 0144) | The current place uses the filled icon. The image is a fill. Rows have `space/stack/xs` between them at every level, and indents are drawn for navigation with icons. Each `href` and `label` are written in the handoff |
| Bottom navigation | Bottom navigation, 3 variants: `places` (`4`, `3`, `5`); exposed Bottom navigation items. Bottom navigation item, 4 variants: `current`, `state` (`default`, `pressed`, Figma's); text `label`, an exposed Icon (0123) | iOS and Android only. Drawn at `size/overlay/sm`. The current place uses the filled icon. Each `href` and `label` are written in the handoff |
| Data table | Data table, 4 variants: `layout` (`table`, `stacked`), `selectable`; text `caption`, boolean `showCaption`. Table header cell, 8 variants: `sort` (`off`, `none`, `ascending`, `descending`), `align` (`start`, `end`); text `header`. Table cell, 4 variants: `align`, `selected`; text `value`. Table checkbox, 3 variants: `checked` (`false`, `true`, `mixed`) (0124) | `layout=table` at `size/overlay/md`, `layout=stacked` at `size/overlay/sm`. The rows, the sort and the selection are written in the handoff |

## Updating

A script updates a component set in place: it keeps the set and its variants and reuses their layers, so instances in other files keep their link and overrides. It removes a variant the code no longer has. The Docs, Props and Prototype frames are rebuilt each time. Paints and effects start from the variable's resolved value: Figma keeps the value a script passes in when a node is bound again to the same variable.

## The data check

A script holds its data, the docs text and icon paths, as `PAGE`, with checksums as `CHECK`. Before it changes anything it checks the data, and stops with the part that changed, such as `icon search`, if a character differs. A wrong digit in a path would otherwise draw a wrong icon without an error. The code is not checked: Figma reprints a script before running it.

## Known limits

- The Figma MCP takes scripts up to 50,000 characters, and the test fails above the limit. Each script holds only the code its page uses (the `// #kinds` blocks in `inFigma`), so the scripts are 18,000 to 31,000 characters. `Icons.js` is the longest, because of the paths.
- The agent sends each script as text, so a long script can arrive with a typo. The data check catches it, and the run is repeated.
- Stack's align, justify and wrap are the slot's auto layout settings, not properties, to keep the set at 11 variants. They reset when an instance's direction or gap changes.
- A slot cannot use grid auto layout, which is one reason Grid has no component.
- Heading's level and Text's `as` are not in Figma: they change nothing you can see.
- Color is the text or glyph layer's fill variable, not a property.
- Button's ring offset and radius are worked out from `border.width.thick` and `radius.control` when the script runs, so a change to those reaches Figma on the next run of Button's script.
- Button's icons are masks over a rectangle in the text color, so a swapped icon keeps the button's color (0077).
## Code Connect

`code-connect.js` writes Code Connect templates to `figma/dist/code-connect/`, from the same metadata and value lists, so Dev Mode and the Figma MCP show the React code for an instance (0074). Text, Heading, Icon, Stack, Button, Icon button, Button group, Card, Link, Popover, Text field and Text area each have one, and so does every `Icons/<name>` set, which tells the Icon template its name and `filled`. Grid has no Figma component, so it has none.

1. Once, put a Figma personal access token with the Code Connect write and file content read scopes in the repository's `.env` file, which git ignores, as `FIGMA_ACCESS_TOKEN=…`. The library key comes from `packages/tokens/figma/tokens.config.local.json`: the templates name a placeholder, and the `figma.config.json` written beside them replaces it.
2. Run `pnpm --filter @squilp/core figma:connect` after the page scripts. It writes the templates and publishes them with the Code Connect CLI.
3. Check one instance in Dev Mode, or read a frame's mappings with the Figma MCP's `get_code_connect_map`.

`library-nodes.json` holds the node IDs of the component sets in the library. The page scripts update sets in place, so they stay the same; a new component adds its set's ID there. The test fails if a template has no ID or an ID has no template.

Limits:

- Figma Professional allows one active Code Connect library and one framework: the Squilp library, and React (0023). A plan admin sets them in Figma's Code Connect settings.
- The official Figma MCP's `add_code_connect_map` refuses Professional plans, so publishing goes through the CLI.
- Heading's level is not in Figma. The template uses the level whose default size matches, and adds `size` only for display.
- Stack's align, justify and wrap are not properties, so the snippet leaves them out. An instance nested two slots deep shows Figma's generated markup instead of its snippet.

## The property check

CI cannot read the library (0051), so `properties.json` records each component set's properties: their types, variant options and defaults. After the page scripts run, write `dist/Properties.js` with `node figma/properties.js script`, run it unchanged through the official Figma MCP (it changes nothing), save its result and run `node figma/properties.js write <result.json>` (0085).

`node figma/properties.js check`, in CI, compares the snapshot with the metadata and `figmaProps`:

- Every row with a Figma `property` names a property the set has.
- An Aligned row has the code prop's name, the same variant options and the same default. A row that Differs may add options, such as Stack's `none` gap, but not lack any.
- Every Figma property has a row, except `state` and `show<Name>`, which shows the `<name>` property (0031), and the ones listed in `figmaOnlyProps` in `properties.js`, each with its reason (0140). A listed property the set no longer has also fails.
- Where a variant names a code value its own way, such as Data table's `layout`, `figmaOptions` maps the two.

A difference is a notice on a pull request and fails the release pull request, as the token snapshot check does.
