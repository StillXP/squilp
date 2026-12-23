# 0152: The formatting toolbar uses icon buttons, and Squilp gains five formatting icons

Status: Accepted, its shortcuts bullet superseded by 0153 · Date: 2026-12-23

Supersedes the toolbar's buttons in 0150.

## Context

0150 gave the Formatted text field's toolbar five small tertiary Buttons labelled with words: Bold, Italic, Heading, List and Link. Trying it in Storybook, the owner asked for icons instead. Squilp's icon map (0017, 0052) had no formatting icons.

## Options considered

- **Keep the words.** They need no new icons and read the same to everyone, but take most of a phone's width, and editors almost everywhere use icons for these.
- **Icon buttons with tooltips.** Squilp's Icon button needs a label, so screen readers lose nothing, and Tooltip shows the name on hover and focus. Squilp needs five icons, a release and their Figma components.

The owner chose icon buttons.

## Decision

- Squilp's icon map gains a Formatting group: `bold` (Material Symbols format_bold), `italic` (format_italic), `heading` (title), `list` (format_list_bulleted) and `link` (link).
- The toolbar holds small tertiary Icon buttons, each in a Tooltip. Each format kind uses the icon of the same name. The tooltip shows the button's name, the same words as its label, so screen readers hear it once.
- The shortcuts stay in the field's help text, not in the tooltips.

## Consequences

- The toolbar fits one row on a phone with room to spare.
- Heading's "T" is the least obvious icon; its tooltip does more of the work.
- VolleyXP needs a Squilp release with the icons before the change merges.
- The icons need their Figma components, built by the generated Icons script, and Code Connect once the library is published.
