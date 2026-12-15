# 0094: Text area

Status: Accepted · Date: 2026-12-13

## Context

Text area is the second component of wave 2, Inputs. Lock In's Textarea, added after the audit and so without a verdict, is used only as a reference. It had `hint`, `hideLabel`, `showOptional`, an `autoGrow` switch, a `resize` handle, and a count shown only with `showCount`. Text field (0093) already settled the label, description, error, required and the words, and said the label, description and error layout would move to a shared part when a second component needed it.

## Options considered

- **Growing:** a switch, `autoGrow`, as Lock In had, or always growing from `rows` to `maxRows`, with `rows` equal to `maxRows` for a field that never grows.
- **Resize handle (web):** a drag handle, which only the web has, or none.
- **Count:** shown only with `showCount`, or whenever `maxLength` is set, as a limit nobody can see is a WCAG 3.3.2 problem.
- **At the limit:** a hard limit, which both platforms' inputs do natively, or letting people go over and showing an error.
- **Announcing the count:** on every key, which is noisy, never, or once near the limit and once at it.
- **Sharing with Text field:** copy the label, description and error, or move them to an internal `Field` on each platform.

## Decision

- **Props:** `label` (required), `value`, `defaultValue` (`""`), `onValueChange`, `onBlur`, `description`, `error`, `placeholder`, `rows` (3), `maxRows` (8), `maxLength`, `required`, `disabled`, and `name` on the web only. The shared type is `TextAreaProps` in `packages/core/src/components/text-area.ts`, with `textAreaWords` (0053). The counts take numbers, so those words are functions.
- **It always grows,** from `rows` lines to `maxRows`, then scrolls. Height comes from the field's own line height, so it follows the text style. No resize handle.
- **Count:** whenever `maxLength` is set, "86 of 500 characters" sits at the end of the line under the field, beside the error, and turns `color.text.danger` at the limit. The limit is hard, as on both platforms' inputs. The count describes the field, so it is read on focus.
- **Announced:** the characters left once when 90% of `maxLength` is used (`textAreaNearLimit`), and "Character limit reached" once at the limit. On the web through a hidden polite live region; on React Native through `AccessibilityInfo.announceForAccessibility`.
- **Looks:** the same box as Text field: `border.width.thin` in `color.border.strong`, `radius.control`, `color.background.raised`, the focus outline, the error's inset shadow and the disabled colors, with `space.inset.sm` above and below and `space.inset.md` at the sides. No sizes: `rows` sets the height. No new token.
- **Field:** the label, description and error move to an internal `Field` on each platform, used by Text field and Text area. On the web it renders the `<label>`, the description, the live region for the error and an end slot; on React Native the same, hidden from screen readers, with `fieldHint` building the input's hint.
- **Figma:** a Text area set built by `packages/core/figma`, 5 variants: `state` (`default`, `focus`) × `invalid`, and `disabled` at the default state. Text properties for the label, value, description, error and count; booleans for the asterisk, description and count.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Search field and Date picker build on `Field` too.
- Text field's markup did not change: `Field` renders what it rendered.
- Patterns docs, in this phase, cover when to show a count.
