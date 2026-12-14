# 0101: Search field

Status: Accepted · Date: 2026-12-13

## Context

Search field is the ninth component of wave 2, Inputs. Lock In's Search was a `form` with the search role around an input, with a label hidden by default, `showLabel`, `onSearch`, `onClear`, three sizes, `loading`, a clear button and Escape to clear. Squilp's Text field (0093) and the shared Field already settle the label, description, sizes and box.

## Options considered

- **The label:** hidden by default, as Lock In had; visible by default with `hideLabel`; or always visible. Squilp's fields show their label, but a search box in a page header usually stands alone.
- **The landmark:** wrap every Search field in a search landmark, as Lock In did; or leave the landmark to the page. A landmark around each one fills the landmark list when a page has several, and a `form` cannot sit inside another form.
- **Clearing:** a clear button and Escape, calling `onValueChange("")`; or an `onClear` handler as well.
- **Loading:** a spinner in the box while results load, as Lock In had; or leave loading to the results.

## Decision

- **Props:** `label` (required), `hideLabel` (`false`), `value`, `defaultValue` (`""`), `onValueChange`, `onSearch`, `description`, `size` (`sm`, `md`, `lg`, as Text field), `placeholder`, `disabled`, and on the web only `name`. The shared type is `SearchFieldProps` in `packages/core/src/components/search-field.ts`, with `searchFieldWords` (0053).
- **The label shows by default.** `hideLabel` hides it from sight; it stays the field's name. The shared Field gains `hideLabel` for this, and Search field is the only component that passes it for now.
- **No landmark.** Pages put a site search in their own search landmark; the docs say so.
- **Clearing:** a Clear search button shows while there is text, empties the field and puts focus back in it; Escape clears too, without closing a dialog around it. Both call `onValueChange("")`; there is no `onClear`.
- **No `loading`, no `error` or `required`.** Loading belongs to the results, and a search is not a form field to check.
- **Web:** the browser's search input, its own clear button hidden, with `enterKeyHint="search"`. Enter calls `onSearch`.
- **iOS and Android:** a text input with the searchbox role in a box like Text field's, the keyboard's key set to Search, which calls `onSearch`.
- **Figma:** a Search field set built by `packages/core/figma`, 12 variants: `size` × empty, with text, focused with text and disabled with text. `showLabel` off stands for `hideLabel`.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Text field's box styles now live in two CSS modules; if a third field repeats them, they move into Field.
- Suggestions under the field are Combobox's job, or a later search pattern.
