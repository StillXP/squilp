# API conventions

React and React Native components share one API: the same component names, the same props and the same values. Where the platforms differ, such as events and accessibility props, a Squilp prop hides the difference, so product code reads the same on web and mobile. The reasons are in decision record 0031.

## Names

Docs and Figma use the component's readable name. Code uses the same words with each one capitalized and no spaces.

| Docs and Figma | Code |
| --- | --- |
| Button | `Button` |
| Text field | `TextField` |
| Top app bar | `TopAppBar` |

Props are written the same way everywhere, in Figma too: `variant=primary` in Figma is `variant="primary"` in code.

## Shared props

| Concept | Squilp | React (web) | React Native |
| --- | --- | --- | --- |
| Visual style | `variant="primary"` | The same | The same |
| Size | `size="md"` | The same | The same |
| Disabled | `disabled` | The same | The same |
| Action | `onPress` | Maps to `onClick` | `onPress` |
| Name of the control | `label` | Visible text, or `aria-label` | Visible text, or `accessibilityLabel` |
| Text or choice | `value` | The same | The same |
| Change to it | `onValueChange(value)` | Maps to the change event | Maps to the change event |
| On or off | `checked` | The same | The same |
| Change to it | `onCheckedChange(checked)` | Maps to the change event | Maps to the change event |

### label

`label` always names the control. Inputs show it. A control with no visible text, such as Icon button, uses it for screen readers only. Button's visible text is its children, and that text is its name.

### Values

Change handlers receive the new value, not an event.

### disabled

In Figma, `disabled` is a `true` or `false` variant property, the same name as the prop. `disabled=true` is drawn only for `state=default`. `state` itself exists only in Figma (0029).

## Styling

Components have no `className` or `style` prop. Space between components comes from Stack, Grid or an element the app wraps around them. A look a component cannot produce is a proposal for a new variant. Layout props are decided again with Bracket (0034).

## Rules

- Prop names and values match on both platforms. A prop that only makes sense on one is marked platform-only in the metadata.
- Squilp's own props (`onPress`, `label`) hide platform differences instead of exposing `onClick` or `accessibilityLabel`.
- The component metadata file, in `packages/core/metadata/components/`, records the API once, with any platform-only props flagged, so the docs site and the MCP server show it correctly.
- A new component needs its row below before work starts.

## Components

| Component | Code | Its own props and values | Platform-only |
| --- | --- | --- | --- |
| Text | `Text` | `variant`: `body-lg`, `body-md` (default), `body-sm`, `label-lg`, `label-md`, `label-sm`, `caption`, `overline`, `code`. `color`: `default` (default), `muted`, `accent`, `danger`, `success`, `warning`, `info`, `live` | `as`: `p` (default) or `span`, web |
| Heading | `Heading` | `level`: 1 to 6, required. `size`: `display`, `xl`, `lg`, `md`, `sm`, `xs`, by default from `level` | None |
| Icon | `Icon` | `name`: from the icon map, required. `size`: `sm`, `md` (default), `lg`, `xl`. `color`: `current` (default) or a Text color. `filled`. `label`: names the icon; without it, decorative | None |
| Stack | `Stack` | `direction`: `vertical` (default), `horizontal`. `gap`: `xs` to `xl` vertical, `xs` to `lg` horizontal. `align`: `start`, `center`, `end`, `stretch` (default). `justify`: `start` (default), `center`, `end`, `between`. `wrap` | None |
| Grid | `Grid` | `columns`: 1 to 12, or one per size class; by default the layout grid. `gap`: `xs` to `lg`; by default the layout grid's gutter | None |
| Button | `Button` | `children`: the text, required. `variant`: `primary` (default), `secondary`, `tertiary`, `danger`, `danger-secondary`. `size`: `sm`, `md` (default), `lg`. `iconStart`, `iconEnd`: from the icon map. `loading`. `fullWidth` | `type`: `button` (default), `submit`, `reset`, web |
| Icon button | `IconButton` | `icon`: from the icon map, required. `label`: the name, required. `variant`: as Button, `tertiary` by default. `size`: as Button, square. `loading` | `type`: `button` (default), `submit`, `reset`, web |
| Button group | `ButtonGroup` | `children`: Buttons and Icon buttons, required. `align`: `start` (default), `end`. `label`: names the group | None |
| Link | `Link` | `children`: string, required. `href`: string, required. `variant`: `inline` (default), `standalone`, `subtle`. `external`: boolean. `onPress`: replaces following `href` | None |
| Card | `Card` | `children`: node, required. `media`: node. `href`: string, makes the card a link. `onPress`: with `href` replaces following it, alone makes the card a button | None |
| Popover | `Popover` | `children`: node, required. `trigger`: one Button or Icon button, required. `label`: string, required. `open`, `defaultOpen` (`false`), `onOpenChange` | None |
| Select | `Select` | `label`: string, required. `options`: `{ value, label, disabled }[]`, required. `value`, `defaultValue` (`""`), `onValueChange`. `description`, `error`, `placeholder`. `size`: as Button. `required`, `disabled` | `name`, web |
| Date picker | `DatePicker` | `label`: string, required. `value`, `defaultValue` (`""`), `onValueChange`: the day as `YYYY-MM-DD`, or `""`. `onBlur`. `description`, `error`. `min`, `max`: `YYYY-MM-DD`. `size`: as Button. `required`, `disabled`. `autoComplete`: `off` (default), `bday`. `locale` | `name`, web |
| Combobox | `Combobox` | As Select, with the placeholder "Type to search" | `name`, web |
| Checkbox | `Checkbox` | `label`: string, required. `hideLabel` (`false`). `checked`, `defaultChecked` (`false`), `onCheckedChange`. `indeterminate` (`false`). `description`, `error`. `required`, `disabled` | `name`, `value`, web |
| Radio group | `RadioGroup` | `label`: string, required. `options`: `{ value, label, description?, disabled? }[]`, required. `value`, `defaultValue` (`""`), `onValueChange`. `description`, `error`. `direction`: `vertical` (default), `horizontal`. `required`, `disabled` | `name`, web |
| Switch | `Switch` | `label`: string, required. `checked`, `defaultChecked` (`false`), `onCheckedChange`. `description`. `disabled` | None |
| Slider | `Slider` | `label`: string, required. `value`, `defaultValue` (`min`), `onValueChange`. `min` (`0`), `max` (`100`), `step` (`1`). `formatValue`. `description`. `disabled` | `name`, web |
| Search field | `SearchField` | `label`: string, required. `hideLabel` (`false`). `value`, `defaultValue` (`""`), `onValueChange`, `onSearch`. `description`. `size`: `sm`, `md` (default), `lg`. `placeholder`. `disabled` | `name`, web |
| Spinner | `Spinner` | `label` (`Loading`). `size`: Icon's, `sm` to `xl`, `md` default. `color`: Icon's, `accent` default | None |
| Progress bar | `ProgressBar` | `label`, `value`, `max` (100), `formatValue`, `description`. Values past the ends stop at them | None |
| Badge | `Badge` | `children` (the words). `tone`: `neutral` (default), `accent`, `info`, `success`, `warning`, `danger`, `live`. `variant`: `subtle` (default), `solid`. `size`: `sm`, `md` (default). `icon`, `showIcon` (true) | None |
| Skeleton | `Skeleton` | `shape`: `text` (default), `block`, `circle`. `lines` (1). `size`: Icon's, for a circle, `xl` default | None |
| Alert | `Alert` | `children` (the message), `title`, `tone`: `info` (default), `success`, `warning`, `danger`. `announce` (false), `action`, `onDismiss` | `onDismiss` |
| Tooltip | `Tooltip` | `children` (a Button or Icon button), `content` | None |
| Toast | `ToastProvider`, `useToast` | `useToast().show({ message, tone, action })` returns an id; `dismiss(id)`. `tone` as Alert's; `action`: `{ label, onPress }` | `action.onPress` |
| Dialog | `Dialog` | `title`, `description`, `children`, `actions`, `open`, `onOpenChange`, `role` (`dialog`, `alertdialog`), `size` (`sm`, `md`) | `onOpenChange` |
| Sheet | `Sheet` | `title`, `description`, `children`, `actions`, `open`, `onOpenChange`. `side`: `bottom` (default), `start` | `onOpenChange` |
| Divider | `Divider` | `orientation`: `horizontal` (default), `vertical`. `decorative` (false) | None |
| Avatar | `Avatar` | `name` (names it and gives the initials), `src`. `size`: `sm`, `md` (default), `lg`, from `size.control`. `shape`: `circle` (default), `square`. `decorative` (false) | None |
| Tag | `Tag` | `children` (the words). `tone` and `size`: Badge's. `icon`, `onRemove` (shows a remove button). `href`: makes the whole tag a link. `onPress`: with `href` replaces following it, alone makes the tag a button. `label`: names a link or button tag | None |
| Empty state | `EmptyState` | `title`, `description`, `icon`, `action`, `headingLevel` (2) | None |
| Accordion | `Accordion` | `items`: `{ value, title, content, disabled? }[]`, required. `value`, `defaultValue` (`[]`), `onValueChange`: the open sections. `headingLevel` (3) | `headingLevel`, web |
| List | `List` | `items`: `{ key, title, description?, leading?, trailing?, href?, onPress?, disabled? }[]`, required. `label` | None |
| Tabs | `Tabs` | `items`: `{ value, label, content, disabled? }[]`, required. `value`, `defaultValue` (the first tab not disabled), `onValueChange`. `label`: names the row. `fitted` | None |
| Menu | `Menu` | `trigger`: a Button or Icon button, required. `label`, required. `items`: `{ key, label, icon?, onPress?, href?, current?, danger?, disabled? }[]`, required. `open`, `defaultOpen` (`false`), `onOpenChange` | None |
| Breadcrumbs | `Breadcrumbs` | `items`: `{ label, href?, onPress?, siblings? }[]`, required, the current page last. `siblings`, on the last item: `{ key, label, href?, onPress?, current? }[]`. `label` (`Breadcrumbs`) | Web only |
| Pagination | `Pagination` | `count`, required. `value`, `defaultValue` (`1`), `onValueChange`. `href`: `(page) => string`, makes pages links. `label` (`Pagination`) | Web only |
| Top app bar | `TopAppBar` | `title`, required. `onBack`: shows a back button. `actions`: `{ key, icon, label, onPress?, disabled? }[]`, up to two. `menu`: Menu's items, behind More actions. `headingLevel` (`1`), web only | None. The app's safe area pads it for the status bar |
| Side navigation | `SideNavigation` | `items`: `{ key, label, icon?, href?, onPress?, items? }[]`, required, up to three levels, icons on the first only. `value`: the current place's key. `header`: `{ title, description?, image?, avatar? }`. `label` (`Main`) | None |
| Bottom navigation | `BottomNavigation` | `items`: `{ key, label, icon, href?, onPress? }[]`, three to five, required. `value`: the current place's key. `label` (`Main`) | iOS and Android only. The app's safe area pads it for the home indicator |
| Data table | `DataTable` | `columns`: `{ key, header, cell?, value?, sortable?, align?, rowHeader? }[]`, `rows`, `rowKey` and `caption`, required. `sort`/`defaultSort`/`onSortChange`, `query`, `manual`, `selectable`, `selected`/`defaultSelected`/`onSelectedChange`, `loading`, `empty`, `hideCaption`, `compactLayout` (`stack`, `scroll`) | Sorts and filters the rows unless `manual`. Stacks rows as cards on phones |
| Text area | `TextArea` | `label`: string, required. `value`, `defaultValue` (`""`), `onValueChange`, `onBlur`. `description`, `error`, `placeholder`. `rows` (3), `maxRows` (8), `maxLength`, `required`, `disabled` | `name`, web |
| Text field | `TextField` | `label`: string, required. `hideLabel` (`false`). `value`, `defaultValue` (`""`), `onValueChange`, `onBlur`. `description`, `error`. `type`: `text` (default), `email`, `password`, `number`, `tel`, `url`. `size`: as Button. `iconStart`, `prefix`, `suffix`, `placeholder`, `required`, `disabled`, `autoComplete` | `name`, web |

The props each component shares are one type in `packages/core/src/components/` (0067). The reasons for the primitives are in 0068 and 0069, and for Button in 0076, Icon button in 0078, Button group in 0079, Link in 0080, Card in 0081, Popover in 0083, Text field in 0093, Text area in 0094, Select in 0095, Combobox in 0096, Checkbox in 0097, Radio group in 0098, Switch in 0099, Slider in 0100, Search field in 0101, Date picker in 0142, Spinner in 0102, Progress bar in 0103, Badge in 0104, Skeleton in 0105, Alert in 0106, Tooltip in 0107, Toast in 0108, Dialog in 0109, Sheet in 0110 and 0157, Divider in 0111, Avatar in 0112, Tag in 0113 and 0147, Empty state in 0114, Accordion in 0115, List in 0116, Tabs in 0117, Menu in 0118, Breadcrumbs in 0119 and 0143, Pagination in 0120, Top app bar in 0121, Side navigation in 0122 and 0144, Bottom navigation in 0123 and Data table in 0124. Open and closed state follows 0082: `open`, `defaultOpen` and `onOpenChange`, through `useControllableState`. 0076 keeps `fullWidth` as an exception to the rule of no layout props.

On React Native, `SquilpProvider` sets the color mode (0070). It has no web counterpart, because `data-color-mode` does the same job there.
