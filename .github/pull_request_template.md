## What and why

<!-- What changes, and the roadmap row or issue it comes from. -->

Decision records: <!-- 00NN, or none -->

## Design QA

<!-- For a change anyone can see. Delete this section when nothing visible changes. -->

- **Figma:** <!-- link to the component's page or frame in the library, or the VolleyXP file -->
- **Screenshots**, light and dark:

  | Web | iOS | Android |
  | --- | --- | --- |
  | <!-- image --> | <!-- image --> | <!-- image --> |

- [ ] It matches the Figma frame, or the differences are in the component's Props table.
- [ ] Tokens only: no raw colors, sizes or durations, and semantic tokens in components.
- [ ] The same names, props and values on web and native (`docs/api-conventions.md`).
- [ ] The page scripts and `Properties.js` ran if a component's props changed, and `properties.json` is committed (`packages/core/figma/README.md`).

## Accessibility

- [ ] Stories pass axe, and play tests cover keyboard and focus.
- [ ] Screen reader labels and states checked, or the check is listed for the owner.
- [ ] Targets, contrast and reduced motion meet WCAG 2.2 AA.

## Before merging

- [ ] `pnpm test` from the root, and `pnpm lint`.
- [ ] A changeset for `@squilp/tokens` or `@squilp/core`, if either changed.
- [ ] Metadata, stories, tests and a docs page for a new component.
