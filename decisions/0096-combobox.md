# 0096: Combobox

Status: Accepted · Date: 2026-12-13

## Context

Combobox is the fourth component of wave 2, Inputs: one choice from a list too long to scroll, found by typing. Lock In has no Combobox, so there is nothing to keep or rework. Select (0095) covers short lists with the browser's own select, and leaves searching and a styled list to Combobox. No dependency is approved for it.

## Options considered

- **Web pattern:** the ARIA combobox with list autocomplete, written here, or a headless library such as Downshift or React Aria, a new dependency.
- **Web list placement:** a manual native popover anchored to the box with CSS anchor positioning, as Popover does (0083), or an absolutely placed list that needs a z-index.
- **What can be chosen:** only an option, or any typed text. Free text with suggestions is Search field's job.
- **iOS and Android:** a text box with a list under it, which the keyboard covers on a phone, or Select's list at the bottom of the screen with a search box above it.
- **Matching:** a label that starts with the words, or one that contains them.

## Decision

- **Props:** as Select (0095), with the placeholder "Type to search": `label`, `options`, `value`, `defaultValue`, `onValueChange`, `description`, `error`, `placeholder`, `size`, `required`, `disabled`, and `name` on the web only. The shared type is `ComboboxProps` in `packages/core/src/components/combobox.ts`, with `comboboxWords` (0053) and `comboboxMatches`, which keeps the options whose labels contain the typed words, in any case.
- **Web:** the ARIA combobox with list autocomplete and no automatic selection, written here with no dependency. Typing opens and narrows the list; Down and Up move the highlight, shown with `aria-activedescendant` and a focus outline; Enter chooses; Escape closes the list, then clears the text. Only an option can be chosen: leaving the field puts back the last choice, unless the text was emptied, which clears it, or matches a label exactly, which chooses it. How many options match is announced as the list narrows. The list is a manual popover anchored under the box, as wide as it, at most eight options of `size.control.sm` tall. A hidden input sends the value with a form.
- **iOS and Android:** Select's button and list, with a search box above the list, focused on opening, that narrows it and announces how many match. The list is shared with Select as the internal `ChoiceSheet`, which moves onto Sheet in wave 3.
- **One choice only.** Choosing several waits until a product needs it.
- **Figma:** a Combobox set built as Select's, 15 variants with the same properties. Its prototype draws the list open under a focused field. The highlighted option uses `color/background/subtle`, since hover colors are not in the Figma variables.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Search field (row 19) covers free text with suggestions.
- Choosing several, grouped options and options loaded as people type are later changes to this record's props.
- Select and Combobox share their native list; a change to one shows in both.
