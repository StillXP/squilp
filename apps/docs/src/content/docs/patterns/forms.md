---
title: Forms
description: Labels, help, errors and the submit button, the same way on every screen.
---

## Overview

A form is a set of fields with one main action. Every Squilp field takes the same three pieces of text: a `label` that is always shown, a `description` for help, and an `error`. The field connects them for screen readers, so a form needs no extra wiring.

## Choosing the field

| People need to | Use |
| --- | --- |
| Type one line, such as a name or a score | [Text field](/components/text-field/), with `type` set so phones show the right keyboard |
| Type several lines | [Text area](/components/text-area/) |
| Choose one of two to five options, all shown | [Radio group](/components/radio-group/) |
| Choose one of six or more | [Select](/components/select/) |
| Search a long list as they type | [Combobox](/components/combobox/) |
| Give a date | [Date picker](/components/date-picker/), with `min` and `max` when only some dates make sense |
| Say yes to one thing, or pick several from a short list | [Checkbox](/components/checkbox/) |
| Change a setting that takes effect at once | [Switch](/components/switch/), outside a form |

## Labels and help

- Every field has a visible label that says what to enter, except in a table whose column names it (`hideLabel`). A placeholder is not a label: it disappears when people type.
- Format help goes in `description`, such as "As it appears on the roster".
- Set `required` on each field people must fill. The field shows an asterisk, and screen readers hear "required". Say once, above the form, that the asterisk means required.
- Set `autoComplete` on fields about the person, such as name and email, so browsers and phones can fill them.

## Errors

- Check a field when people leave it or send the form, never while they are still typing.
- The error says what is wrong and how to fix it: "Enter a score from 0 to 99", not "Invalid".
- When a form is sent with errors, keep the button on, show each field's error, and move focus to the first field with one. For more than a few errors, also show an [Alert](/components/alert/) with `tone="danger"` at the top of the form that lists them.
- An error the server returns about the whole form, such as "This team name is taken", goes in an Alert at the top of the form, with `announce`.

## The main action

- One primary [Button](/components/button/) per form, labelled with what it does: "Save team", not "Submit". Secondary actions, such as Cancel, sit beside it.
- Never turn the button off to show that the form is incomplete. People cannot tell why, and screen readers may skip it. Let them press it and show the errors.
- While the form is being sent, set the button's `loading`. It keeps its place and its name, and cannot be pressed twice.
- When it is saved, confirm with a [Toast](/components/toast/), or go to the page the form was about.

## Layout

- One column, in the order people think about the answers. Put related fields in a group with a heading, such as "Home team" and "Away team".
- Space fields with `space.stack.md`, and groups with `space.stack.lg`, through [Stack](/components/stack/).
- Fields fill the form's width on phones. On wider screens, keep forms to a readable width rather than the whole page.
- Long forms on a phone go in a [Sheet](/components/sheet/), short ones in a [Dialog](/components/dialog/), with the buttons in `actions`.

## Platform notes

- **Web:** wrap the fields in a `<form>` with a `type="submit"` button, so Enter sends it.
- **iOS and Android:** the main action stays above the keyboard; put it at the end of a scrolling form, or in the Sheet's or Dialog's `actions`.

## Accessibility

- Every field has a label that screen readers read with its value, help and error.
- Errors are announced when focus reaches the field. Focus moves to the first field with an error after sending.
- Required fields are announced as required, and the form says in words what the asterisk means.
