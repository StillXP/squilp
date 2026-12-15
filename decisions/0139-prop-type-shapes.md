# 0139: The metadata lists the fields of the types props name

Status: Accepted · Date: 2026-12-15

## Context

The first full eval run through Claude Code (0138) passed 3 of 10 tasks. Five failures came from types agents could not see: the metadata said List's `items` is `ListItem<Node>[]`, but not what a `ListItem` holds, so agents guessed `id` for `key`, gave `DataTableColumn` one type argument instead of two, and let `align` widen to `string`.

## Options considered

- **List the fields in the metadata:** generated from the shared types, so it cannot drift, and it covers every item type. It only helps agents that read it.
- **Default the node type argument:** `DataTableColumn<Row>` works, for people too, and nothing breaks. On its own it fixes one failure of the five.
- **Accept `id` as well as `key`:** what agents wrote would work, but every item type uses `key`, and there would be two names for one thing.

## Decision

The owner chose the first two.

- `packages/core/metadata/props.js` adds `fields` to a prop whose type is an interface `@squilp/core` exports, alone or in a list. Each field is described as a prop is: name, type, values, default, required and description. The existing stale-props test covers it, and `get_component` serves it.
- `@squilp/react` and `@squilp/react-native` export `AccordionItem`, `DataTableColumn`, `ListItem` and `TabItem` with the node type defaulting to `ReactNode`. The other named types take no node. `@squilp/core`'s own types are unchanged.
- The metadata writes these types as code does: `ListItem[]` and `DataTableColumn<Row>[]`.
- `key` stays the only name for an item's key.

## Consequences

- The next full run passed 9 of 10. The one failure was the same kind of gap: the metadata named `useToast` but not its `show`, so the agent called `toast({ … })`. Toast's usage now shows the call. The generator does not cover hooks, so a new hook's call is written by hand.
- Agents and people see an item's required fields without opening the type files.
- A component's metadata is longer, most of all where an item takes an icon, since each icon name is listed.
- The eval set's tasks, graders and brief are unchanged, so runs before and after compare.
