# 0082: State and size class hooks

Status: Accepted · Date: 2026-12-13

## Context

The plan puts state hooks and the size class hook in `@squilp/core` (roadmap row 20). 0048 put `sizeClassFor(width)` in core and left each platform's `useSizeClass()` to phase 3; 0056 carried the state hooks into phase 3 for the first component that needs one. Popover is that component: its open state can be kept by Popover or controlled by the app. Bracket needs the same for its selected match. `@squilp/core` has no React dependency today.

## Options considered

- **Where the hooks live:** in core, which would make React a peer dependency of a package that is otherwise plain TypeScript; or in each component package, beside the components that use them, with core keeping the logic that is not React (as `sizeClassFor` already does).
- **The controlled props:** `isOpen` and `onToggle`; or `open`, `defaultOpen` and `onOpenChange`, following the `value` and `onValueChange` pattern of the API conventions.
- **useSizeClass on the web:** now, or when a web component needs the window's size class (0069).

## Decision

- **Each package has the hooks.** `@squilp/react` and `@squilp/react-native` each export `useControllableState`; the file is the same in both. `@squilp/react-native` also exports `useSizeClass()`, the window's size class from `sizeClassFor` and `useWindowDimensions`. Core stays free of React, with no new dependency. This changes where the plan put the hooks, not what they do.
- **useControllableState({ value, defaultValue, onChange })** returns the value and a setter. With `value` set the parent controls it and the setter only calls `onChange`; without it the hook keeps its own value, starting from `defaultValue`. Setting the same value does nothing.
- **Controlled props** are named for what they hold: `open`, `defaultOpen` and `onOpenChange` for Popover, as `value` and `onValueChange` are for inputs. Later components with state follow the same pattern: `X`, `defaultX` and `onXChange`.
- **No web useSizeClass yet.** Grid sizes by its own width (0069); the web hook comes with the first component that needs the window's size class.

## Consequences

- Row 20 of the roadmap is done, in the component packages rather than core.
- The API conventions' shared props table can gain an "Open or closed" row (`open`, `onOpenChange(open)`) when the owner confirms it; until then the pattern is recorded here and in the conventions' closing paragraph.
- Bracket's selected match and later components with state use the same hook.
