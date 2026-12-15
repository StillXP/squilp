# 0098: Radio group

Status: Accepted · Date: 2026-12-13

## Context

Radio group is the sixth component of wave 2, Inputs. Lock In's RadioGroup was a fieldset of the browser's radios on the web and a list of pressables on React Native, with `legend`, `hideLegend`, `options` or `Radio` children, `orientation`, `description`, `error`, `required` and `disabled`. Its options took a `description`. The inventory sheet could not be reached in this session, so its audit row was not read again; the parts kept here are the ones Squilp's conventions already settle, and the rest is treated as Rework.

## Options considered

- **The group's name:** Lock In's `legend`, or `label` like every other Squilp input. The conventions name the visible name `label`.
- **Layout:** Lock In's `orientation`, or `direction` with Stack's values, `vertical` and `horizontal`.
- **Options:** an `options` array, as Select and Combobox take, or `Radio` children. Children allow anything inside an option; an array keeps one API across platforms and matches Select.
- **Hidden legend:** keep `hideLegend`, or leave it out until a product needs a group without a visible question.

## Decision

- **Props:** `label` (required), `options` (required: `value`, `label`, optional `description` and `disabled`), `value`, `defaultValue` (`""`, none chosen), `onValueChange`, `description`, `error`, `direction` (`vertical` by default, or `horizontal`), `required`, `disabled`, and on the web only `name`. The shared type is `RadioGroupProps` in `packages/core/src/components/radio-group.ts`, with `radioGroupWords` (0053).
- **No `Radio` children and no `hideLabel`.** Both wait for a product that needs them.
- **Web:** a `fieldset` with the radiogroup role, named by its legend, holding the browser's radios, each invisible over a drawn circle with a real `<label>`. The radios share `name` (or a generated one), so the browser gives arrow keys, a single Tab stop and form sending. An option's description describes its radio. The error is in a polite live region under the options.
- **iOS and Android:** a view with the radiogroup role named by the label, holding one pressable radio per option, each at least `size.target.min` tall, with `aria-checked` and the option's description as its hint. "Required" is spoken after the label; an error that appears is announced.
- **Look:** the circle is `size.icon.md`, a `border.width.thick` border in `color.border.strong`, `radius.pill`. Chosen, the border turns `color.border.accent` with a dot of `color.background.accent` half the circle's size. An error turns every circle's border `color.border.danger`. Options sit `space.inline.lg` apart in a row.
- **Figma:** two sets built by `packages/core/figma`. Radio, 10 variants, is one option: `checked` × `state` × `invalid`, with `disabled` at the default state. Radio group, 6 variants, is `direction` × `invalid` or `disabled`, holding three exposed Radio instances, so a designer sets each option's label and which is checked from the group; `showOption3` hides the third. Code Connect reads the options from those instances.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Six or more options belong in Select; the docs say so.
- Segmented control (0079) can reuse this API, `options` and `value`, with a different look.
