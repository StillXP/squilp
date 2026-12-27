# 0159: Text field and Checkbox can hide their label in a table

Status: Accepted · Date: 2026-12-27

Supersedes the hidden label bullet in 0093.

## Context

VolleyXP's event editor puts fields in tables: a seed box on each team's row, and a checkbox where each court's row meets an event's column. The column header already names them, so a visible label on every row would repeat it. Text field had no way to hide its label (0093), and Checkbox left it until a table needed it (0097).

## Options considered

- **Show the label on every row.** It repeats the column header and makes each row taller.
- **Let a product draw its own input in a table.** It would lose the sizes, error and screen reader behavior.
- **`hideLabel`,** as Search field has (0101).

## Decision

- **Text field and Checkbox take `hideLabel`** (`false`), on every platform. The label is out of sight and still names the control.
- **It is for tables,** where the row and column name the control. The label still says which row: "Seed for Lopez/Reyes", "Court 1 for Open". In a form, the label stays visible.
- **A Checkbox without its label** sits in a square of `size.target.min`, all of which presses.
- **In Figma** both have `showLabel`, on by default, as Search field.

## Consequences

- Someone can hide a label where it is needed. The docs and metadata say when not to.
- The other fields wait for a product that needs it.
- Three icons join the map for the same screens: `prize`, `bracket` and `stream`. Adding icons needs no record (0056).
