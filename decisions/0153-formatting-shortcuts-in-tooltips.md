# 0153: The formatting shortcuts move from the help text to the tooltips

Status: Accepted · Date: 2026-12-23

Supersedes the shortcuts bullet in 0152.

## Context

0152 kept the Formatted text field's keyboard shortcuts in its help text, which also listed the Markdown syntax. With the icon toolbar in place, the owner asked to remove that help text.

## Options considered

- **No help text, and no mention of the shortcuts.** They still work, but nobody would find them.
- **No help text, with the shortcuts in the tooltips,** as most editors do: "Bold (Ctrl+B)", or "Bold (⌘B)" on Apple devices.

## Decision

- The field has no help text by default. A product can still pass its own `description`.
- Bold, Italic and Link show their shortcut in their tooltip. Heading and List show only their name.

## Consequences

- Screen readers hear "Bold, button" and then "Bold (Ctrl+B)" as its description. The name is repeated, but the shortcut is announced.
- The field no longer lists the Markdown syntax. The toolbar and Preview teach it instead.
- The tooltip reads the device once the page has loaded, so the server and the browser draw the same thing first.
