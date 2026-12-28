# 0160: Button and Icon button have an outlined destructive variant

Status: Accepted · Date: 2026-12-28

Adds to the variants in 0076.

## Context

0038 chose two destructive buttons: outlined with an icon beside a main action, and filled where the destructive action is the main one. It left Button's API to decide how to offer them, and 0076 added only the filled one, `danger`. VolleyXP's event editor needs the other: Delete stage sits at the end of a panel of settings, where a filled red button would be the loudest thing in it, and a tertiary one looks like any other action.

## Options considered

- **`variant="danger-secondary"`:** a red secondary button. It names the emphasis, as the other variants do.
- **`variant="danger-outline"`:** it names the look, and would be wrong if the look changed.
- **`variant="secondary"` with a `danger` prop:** the most flexible, but it allows combinations nobody has designed, and gives two ways to get the filled button.

## Decision

- **`danger-secondary`** joins `buttonVariants`, on every platform. Icon button takes Button's variants (0078), so it has it too.
- **Look:** `color.border.danger` around `color.text.danger`, with no fill. Hover and pressed both fill with `color.background.danger-subtle`. Disabled looks as secondary does.
- **No new tokens.** The contrast check already covers these pairs in every color mode. A darker pressed fill would need its own text color to stay readable.
- **When to use it:** a destructive action beside other actions, with an icon. `danger` stays for the main action, usually in the Dialog that confirms it.

## Consequences

- Button and Icon button go from 72 to 90 variants each in Figma.
- VolleyXP can use it for Delete stage, and for removing courts and teams.
