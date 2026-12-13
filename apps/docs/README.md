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
- **Contribute:** the Proposal and Submission forms, `src/content/docs/contribute/`, post to the Vercel Functions in `api/`, which turn them into GitHub issues (0011, 0086). `contribute.test.js` covers them. Until the keys below are set in Vercel, the forms say contributions are not set up yet.

## Keys for the contribution forms

Set these in the Vercel project's environment variables, for Production and Preview. None of them goes in the repo.

| Name | What it is |
| --- | --- |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | A GitHub OAuth app for sign-in. Its callback URL is `https://squilp.vercel.app/api/callback`. Sign-in asks for no scopes. |
| `CONTRIBUTE_SESSION_SECRET` | A long random string that signs the session cookie, such as the output of `openssl rand -base64 48`. |
| `CONTRIBUTE_GITHUB_TOKEN` | A fine-grained token for the Squilp repo with Issues read and write, and Projects read and write if the board is set. The issues are opened by its owner and name the contributor. |
| `CONTRIBUTE_PROJECT_ID` | Optional: the project board's node ID (`PVT_…`). Each issue is added to it. |
| `CONTRIBUTE_REPO` | Optional: `owner/name`, if not `StillXP/squilp`. |

The `proposal` and `submission` labels must exist on the repo.
