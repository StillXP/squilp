# 0093: Text field

Status: Accepted, its hidden label bullet superseded by 0159 · Date: 2026-12-13

## Context

Text field opens wave 2, Inputs. Lock In's InputField had `label`, `hideLabel`, a `hint` above the input, `error`, `type` (text, email, password with a show and hide button, number, tel, url), `size`, `iconStart`, `suffix`, `required` with an asterisk, `showOptional`, and every input attribute. It had no React Native version in its own folder. The audit marked it Rework: rename it Text field and rebuild it on Squilp tokens. Squilp's conventions name the value `value` with `onValueChange(value)`, and the control's name `label` (0031). The owner asked for the recommendations to be applied while away.

## Options considered

- **Help text:** `hint` as Lock In had, `helper` as the inventory says, or `description`, the name ARIA and most systems use for what describes a field.
- **Where help sits:** above the input, so it is read before typing, or below it.
- **Hiding the label:** `hideLabel`, or no way to hide it, since a visible label is part of the definition of done.
- **Required and optional:** an asterisk with `required`, "(optional)" with `showOptional`, or both.
- **number:** the browser's number input, which changes the value on scroll and drops what it cannot read, or a text input with a decimal keyboard.
- **An error that appears:** announced by a live region, or only read when the field is focused again.
- **Thicker border when invalid or focused (web):** a thicker border, which moves the text, or an inset shadow and an outline.

## Decision

- **Props:** `label` (required), `value`, `defaultValue` (`""`), `onValueChange`, `onBlur`, `description`, `error`, `type` (`text` by default, `email`, `password`, `number`, `tel`, `url`), `size` (`sm`, `md` by default, `lg`), `iconStart`, `prefix`, `suffix`, `placeholder`, `required`, `disabled`, `autoComplete`, and `name` on the web only. The shared type is `TextFieldProps` in `packages/core/src/components/text-field.ts`, with `textFieldWords` for "Show password", "Hide password" and "Required" (0053).
- **No `hideLabel` and no `showOptional`.** Every field shows its label. Search field, in this wave, covers the one common field without one. `required` adds a red asterisk that screen readers skip, since they hear "required" instead.
- **description** sits between the label and the field, so it is read before typing.
- **autoComplete** takes the twelve names both platforms understand, for WCAG 1.3.5.
- **number** is a text input with the decimal keyboard (`inputmode="decimal"` on the web, `decimal-pad` on React Native). The value stays a string.
- **Looks:** the label in `label-md`, the description and error in `body-sm`, the value in `body-md` at every size, so iOS never zooms. The box is `size.control` tall, with a `border.width.thin` border in `color.border.strong`, `radius.control` and `color.background.raised`. Focus is a `border.width.thick` outline in `color.border.focus` around the box. An error makes the border `color.border.danger` and as thick as `border.width.thick`, and puts the `error` icon and message in `color.text.danger` under it. Disabled uses the disabled colors. No new token.
- **Web:** a `label` element, with the description, prefix, suffix and error linked by `aria-describedby`. `aria-invalid` and `aria-required`, not the `required` attribute, so the browser shows no bubbles of its own. The error is in a polite live region. A press anywhere in the box focuses the input. The password button is a tertiary small Icon button whose name says what it will do.
- **React Native:** the input is named by `label`, and its hint holds the error, the description, the prefix and suffix and "Required". `AccessibilityInfo.announceForAccessibility` reads an error when it appears. The border turns thick on focus, with the margin shrinking to match. Email, url and password turn off capitals and autocorrect.
- **Figma:** a Text field set built by `packages/core/figma`, 15 variants: `size` × `state` (`default`, `focus`) × `invalid`, with `disabled` only at the default state. `state` and `invalid` are Figma's alone; in code focus comes from the browser and `error` makes the field invalid. Booleans show the asterisk, description, icon, prefix, suffix and the Show password button, which stands for `type="password"`, the only type you can see. The Code Connect template writes `error` only when `invalid` is on.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Text area, Search field and Date picker can share the label, description and error layout. When a second component needs it, it moves to a shared internal part.
- Forms lay out fields with Stack. Patterns docs, in this phase, explain when to show errors.
- The inventory's Text field row is built on all three platforms.
