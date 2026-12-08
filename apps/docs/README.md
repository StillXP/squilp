# Docs site

Astro Starlight site: foundations, components, patterns, decisions, the contribution forms and the AI guide. Live at https://squilp.vercel.app, deployed by Vercel from main, with a preview for every pull request (decision record 0058). `vercel.json` holds the build settings.

```sh
pnpm --filter @squilp/docs dev    # http://localhost:4321
pnpm --filter @squilp/docs build  # into dist/
pnpm --filter @squilp/docs test
```

- **Look:** `src/styles/theme.css` points Starlight's colors and fonts at Squilp's semantic tokens (decision record 0057). `src/styles/fonts.css` loads Inter and JetBrains Mono from Fontsource. The theme menu offers auto, light, dark and high contrast, and sets `data-color-mode` (0059).
- **Foundations:** one page per foundation in `src/content/docs/foundations/` (0054). They name tokens but no values; a test in `@squilp/tokens` checks every name exists.
- **Components:** copy `component-template.mdx` to `src/content/docs/components/<name>.mdx`, named like the component's metadata file. `component-pages.test.js` checks the sections and that every component with metadata has a page.
