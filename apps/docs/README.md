# Docs site

Astro Starlight site: foundations, components, patterns, decisions, the contribution forms and the AI guide. Hosted on Vercel.

```sh
pnpm --filter @squilp/docs dev    # http://localhost:4321
pnpm --filter @squilp/docs build  # into dist/
pnpm --filter @squilp/docs test
```

- **Look:** `src/styles/theme.css` points Starlight's colors and fonts at Squilp's semantic tokens. Starlight's light or dark choice sets `data-color-mode` (decision record 0057).
- **Foundations:** one page per foundation in `src/content/docs/foundations/` (0054). They name tokens but no values; a test in `@squilp/tokens` checks every name exists.
- **Components:** copy `component-template.mdx` to `src/content/docs/components/<name>.mdx`, named like the component's metadata file. `component-pages.test.js` checks the sections and that every component with metadata has a page.
