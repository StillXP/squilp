# 0054: The foundation docs pages

Status: Accepted · Date: 2026-12-07

## Context

The plan gives each foundation a docs page, with live token tables in every mode, on the Astro Starlight site that phase 3 builds. Phase 2 drafts the pages. The plan has a template for component pages but none for foundations, and it did not say where the drafts live. Data formatting is a section under Foundations in the plan, but not one of the ten.

## Options considered

- Where: Markdown in the folder Starlight reads, a plain `docs/foundations/` folder moved later, or only the Figma library's foundation pages.
- Token values: names and roles only with a test, names only without a test, or tables generated now from the build.
- Data formatting: its own page, or part of Typography.

## Decision

- **Where:** `apps/docs/src/content/docs/foundations/`, one Markdown file per foundation, with the title and description Starlight reads, so the phase 3 site picks them up unchanged.
- **Template:** Overview, Tokens, Usage, Platforms (CSS, Tailwind, React Native, Figma) and Accessibility. Pages do not link to decision records.
- **Values:** pages name semantic tokens and Tailwind classes, with no values, so they cannot go stale. `packages/tokens/foundation-pages.test.js` fails if a page names a token or class that does not exist, or if a page is missing. Live value tables come with the site.
- **Data formatting:** an eleventh page.
- **Figma:** the library's foundation pages point to the drafts on GitHub.

## Consequences

- A token rename fails the test until the pages are updated.
- The site in phase 3 adds the live tables, including the full palette with contrast that 0041 promises.
