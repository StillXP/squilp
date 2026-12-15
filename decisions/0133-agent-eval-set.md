# 0133: The agent eval set

Status: Accepted · Date: 2026-12-14

## Context

The plan's phase 4 asks for an eval set: about ten tasks an agent builds with Squilp's MCP server, graded so a release shows whether agents still build with Squilp correctly. Nothing said which model or service runs the tasks, how answers are graded, or when it runs. Each run costs money.

## Options considered

- **What runs the tasks:** Claude through the Anthropic API, with the MCP server's tools; Claude Code run headless in CI; or tasks run by hand and their answers checked in.
- **When:** on release; on every pull request, which costs money on each push; or by hand only.
- **How answers are graded:** by code only; or by a model judging each answer, which can disagree with itself from run to run.

## Decision

The owner chose Claude through the API, on release, graded by code.

- **Ten tasks** in `evals/tasks.js`: VolleyXP screens a product team would ask for (standings, live matches, a registration form, an empty schedule, a confirmation, a toast, a search, tabs, a loading state, an offline banner). Each names the components a correct answer must use.
- **The runner,** `evals/run.js`, gives each task to Claude Opus 5.5 (`claude-opus-5-5`) at high effort, with the MCP server's tools connected in the same process and a `submit_screen` tool for the answer. It stops after 20 turns. A refused request falls back to the API's default model inside the same call. Automatic prompt caching bills each turn's resent conversation at a tenth.
- **Five graders,** all code, in `evals/grade.js`. A task passes when none finds a problem:
  - only React and Squilp are imported, the named components are used, and no HTML element that a Squilp component replaces is drawn;
  - `check_usage` is clean;
  - the repo's ESLint rules for app code are clean;
  - the answer typechecks against the built `@squilp/react`;
  - axe finds no WCAG 2.2 A or AA violation, with the rules Storybook uses (0019), in light, dark and high-contrast mode. The answer is rendered to HTML with React and checked in Chromium with Squilp's CSS. Tailwind layout classes are not compiled, so they do not affect the check.
- **A release passes at 90%,** nine tasks of ten. `EVAL_MIN_PASS` changes it.
- **When it runs:** `.github/workflows/evals.yml` runs after the Tag release workflow succeeds, and by hand. Tags are made with the workflow's token, which cannot start other workflows, so it follows Tag release rather than the tags. It cannot stop a release that is already on npm; to check before approving one, run it by hand. It never runs on pull requests. The report, with each answer's code and tokens, is kept as a workflow artifact.
- **Dependencies,** as root dev dependencies:
  - `@anthropic-ai/sdk` 1.14.0, the official SDK; the newest release three weeks old;
  - `axe-core` 4.14.1, `playwright` 1.65.2, `react` 19.3.1 and `react-dom` 19.3.1, for the axe grader. All were already in the lockfile, through Storybook.
- **The graders have tests** on fixed answers, without Claude, in `pnpm test`.
- **The secret:** the workflow needs `ANTHROPIC_API_KEY` in the repo's secrets, which the owner adds. Without it the workflow fails and says so.

## Consequences

- Each release shows whether agents still build correctly with Squilp, and the report shows where they go wrong.
- A run costs money, about ten tasks of several turns each with Claude Opus 5.5. The first run measures it.
- Making a task pass by changing a grader is a change to this record.
- The MCP server gained `connectInMemory` for the runner.
