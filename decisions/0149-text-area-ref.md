# 0149: Text area gives its field through ref

Status: Accepted · Date: 2026-12-22

## Context

VolleyXP's tournament page gets a description that the tournament's admins write in Markdown, with a toolbar that wraps the selected text in bold, italics or a link (0150). The toolbar has to read and set the selection in the field, and Text area (0094) keeps its field private. No Squilp component takes a ref: Popover (0083) chose a context over a ref for its trigger.

## Options considered

- **A public `ref` on Text area:** the web's `textarea`, or React Native's `TextInput`. Small, and what React 19 makes a plain prop. Squilp's first public ref.
- **Selection props:** `selection` and `onSelectionChange`, as React Native's input has. No ref, but more API, and the toolbar still needs focus and undo, which only the field has.
- **VolleyXP finds the field inside Text area's markup:** no Squilp change, but it relies on Squilp's internals.

## Decision

- Text area takes `ref`, typed per platform: `Ref<HTMLTextAreaElement>` on the web, `Ref<ComponentRef<typeof TextInput>>` on React Native. It stays out of the shared props in `@squilp/core`, as the types differ.
- On the web, Text area keeps its own ref for its height and gives the same field through `useImperativeHandle`.
- Other fields take a ref when a product needs one, by the same pattern.

## Consequences

- A product can format, select and focus the text itself. What it does to the field is its own to test.
- Metadata, which comes from the shared props, does not list `ref`; the docs page does.
