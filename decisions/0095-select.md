# 0095: Select

Status: Accepted · Date: 2026-12-13

## Context

Select is the third component of wave 2, Inputs. Lock In's Select (audit: Rework, "decide on a custom listbox so it can be tested and styled") was the browser's select on the web, with option groups, and on React Native a button that opened a sheet of radio options. The inventory asks for the native picker where possible. React Native has no picker of its own: the usual one, `@react-native-picker/picker`, is a dependency.

## Options considered

- **Web:** the browser's select, which brings the phone's picker and works with every screen reader but cannot style its open list, or a custom listbox, which can be styled but has to rebuild keyboard, typing to find, and mobile behavior.
- **iOS and Android:** `@react-native-picker/picker`, a new dependency with a wheel on iOS and a dialog on Android, or a list of options in React Native's own `Modal`, as Lock In did, moving onto Sheet in wave 3.
- **Option groups:** in the first version, or left out until a product needs them.
- **Placeholder:** none, so a field always has a value, or an empty first choice that names what to choose.

## Decision

- **Props:** `label` (required), `options` (required: `value`, `label`, `disabled`), `value`, `defaultValue` (`""`, no choice), `onValueChange`, `description`, `error`, `placeholder` ("Choose one"), `size` (`sm`, `md` by default, `lg`), `required`, `disabled`, and `name` on the web only. The shared type is `SelectProps` in `packages/core/src/components/select.ts`, with `selectWords` (0053). No `onBlur`: a choice is checked when it is made.
- **Web:** the browser's select inside Text field's box, its arrow replaced by the `expand` icon. The placeholder is an empty first option, which a required field cannot choose again. The open list is the browser's, so it keeps the browser's look; Combobox, next, is the custom list.
- **iOS and Android:** a button named by the label, whose value is the choice or the placeholder, opening the options at the bottom of the screen in a transparent `Modal`: a panel in `color.background.overlay` with `elevation.overlay`, titled with the label, each option a radio at least `size.target.min` tall, the chosen one in `color.background.accent-subtle` with the `confirm` icon. Choosing closes it, as do a press outside, the back button and the escape gesture. No new dependency. It moves onto Sheet in wave 3, which adds the scrim.
- **No option groups** yet.
- **Figma:** a Select set built by `packages/core/figma`, 15 variants: `size` × `state` (`default`, `focus`) × `invalid`, with `disabled` at the default state. Text properties for the label, value, description and error; booleans for the asterisk and the description. A placeholder is drawn by writing it in `value` in `color/text/muted`.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Combobox covers searching a long list and a styled list on the web.
- Option groups, when a product needs them, add an `options` shape with `label` and `options`.
- When Sheet ships, the native list moves onto it and gains the scrim.
