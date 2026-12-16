# Releasing

Squilp releases are staged on npm by CI and go live only when the owner approves them with two-factor (decision records 0036, 0037 and 0055). No npm token is stored anywhere.

## When to release

At each roadmap gate, and between gates only when a consumer needs a fix (decision record 0075). Leave the "chore: release" pull request open until then: changesets keep collecting in it.

Before merging it, bring the Figma library up to date, so the library and the packages share the version:

1. Run the Figma page scripts on the library, in the order in `packages/core/figma/README.md`, then `pnpm --filter @squilp/core figma:connect`.
2. Publish the library from Figma's Assets panel.

Also run the agent evals on your Claude plan, `pnpm build` then `pnpm evals:claude-code`, and read the report if fewer than 9 of 10 pass (0138, 0141).

## Every release

1. Pull requests that change a published package carry a changeset. GitHub Actions collects them in a pull request called "chore: release".
2. Approve that pull request's checks (GitHub's bot opens it, so they wait for a click) and merge it with a merge commit, not a squash: the Release workflow stages only when the merge commit names `changeset-release/main`. The Release workflow stages every public package whose version is not on npm yet.
3. Approve each staged package on npmjs.com, or with `npm stage list` and `npm stage approve <id>`: only the new version, `@squilp/tokens` first, then `@squilp/core`, then the React packages, which need both. Older versions that were never approved stay in the list until they are rejected.
4. Run the Tag release workflow from the Actions tab. It tags each live version and makes its GitHub release.

If staging fails, fix the cause and run the Release workflow by hand from the Actions tab.

## Once, before the first release

Do these in order. Steps 4 to 6 must finish within 2 days, or the trusted publishers expire.

1. In the repo settings, under Actions, General, turn on "Allow GitHub Actions to create and approve pull requests".
2. In the repo settings, under Environments, create an environment named `npm` and limit it to the `main` branch.
3. Update npm to 11.15 or later (`npm install --global npm@latest`) and sign in (`npm login`).
4. Create each package on npm. For `@squilp/tokens` and `@squilp/core`:
   1. Run `pnpm build`, then, in the package's folder, `npm stage publish --access public`. This creates the package with a `0.0.0-stage` placeholder.
   2. Check that the package shows on npmjs.com. Leave its 0.0.0 stage alone: never approve it, and do not reject it before the first real version is live. For the React packages, rejecting it first left the package missing from npm.
5. Add a trusted publisher to each package, with `npm trust github <package> --repo StillXP/squilp --file release.yml --env npm --allow-stage-publish`, or on its settings page on npmjs.com:
   - Publisher: GitHub Actions
   - Organization or user: `StillXP`
   - Repository: `squilp`, all lowercase. npm matches the name exactly, so `Squilp` fails with a 404 from the token exchange.
   - Workflow filename: `release.yml`
   - Environment: `npm`
   - If the page offers it, allow staged publishing.
6. Merge the "chore: release" pull request for 0.1.0, then follow steps 3 and 4 of Every release.

7. Once the first real version is live, reject the 0.0.0 stage: `npm stage list`, then `npm stage reject <id>`.

A package that stops being private later needs steps 4 and 5 before its first release, and step 7 after it.
