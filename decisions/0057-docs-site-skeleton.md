# 0057: The docs site skeleton

Status: Accepted · Date: 2026-12-08

## Context

Phase 3 starts with the docs site skeleton and the component page template. The plan picks Astro Starlight, and 0054 put the foundation drafts where Starlight reads them. It did not say how the site looks, how the template is kept, or what the skeleton holds. 0013 has apps use Tailwind with Squilp's theme. Starlight has its own theme, set through its own CSS variables.

## Options considered

- Packages: `astro` and `@astrojs/starlight`, pinned exactly, or held back.
- Look: point Starlight's variables at Squilp's semantic tokens in one CSS file; add `@astrojs/starlight-tailwind` with the Squilp theme; or keep Starlight's default look.
- Template: a template file and a test that checks every component page has its sections in order; a layout that renders the Tokens, API and Changelog sections from the metadata now; or a frontmatter schema.
- Scope: only sections that have content; those plus live token tables; or all eight sections from the plan, with stub pages.

## Decision

- **Packages:** `astro` 7.4.14 and `@astrojs/starlight` 0.43.2, dev dependencies of the private `@squilp/docs` app in `apps/docs/`.
- **Look:** `src/styles/theme.css` points Starlight's colors and fonts at Squilp's semantic tokens, never at primitives or values. Starlight's light or dark choice sets `data-color-mode`, so the tokens follow it. Tailwind comes when a page needs layout that Starlight does not give. This is a narrow exception to 0013: the site styles Starlight through its own variables.
- **Template:** `apps/docs/component-template.mdx` has the ten sections from the plan. `component-pages.test.js` fails if a component page is missing a section or has them out of order, or if a component with a metadata file (0032) has no page. Pages are named after the metadata file, such as `icon-button.mdx`. Sections from the metadata come later, once a component has one.
- **Scope:** the home page, Getting started, Foundations and Components. Each other section comes with its own roadmap task, so there are no stub pages. The live token tables 0054 promised follow in phase 3, after the skeleton.
- **Starlight's words:** its "Overview" link to the top of the page is renamed "Top of page", because every foundation and component page starts with an Overview section.

## Consequences

- The mapping uses pairs the contrast check covers (0042). A Starlight upgrade can put two roles together in a new way, so upgrades get a look in light and dark.
- A token rename shows up on the site as a missing color, not as a build error.
- The site has no high-contrast switch yet. Starlight offers light and dark only.
- Inter is not loaded, so the site falls back to the next font in `text.family.default`.
- The site deploys to Vercel in the next task. Until then it has no URL, and Astro skips the sitemap.
