# Agent evals

Ten screens an agent builds for VolleyXP's web app with Squilp, each graded by code (0133). They check that an agent using the Squilp MCP server builds what the plan asks: only Squilp components, clean against `check_usage` and lint, accessible, and code that builds.

## Run it

It costs money: each run sends every task to Claude Opus 5.5, with several turns each.

```sh
pnpm build
ant auth login   # or set ANTHROPIC_API_KEY
pnpm evals                     # every task
pnpm evals standings team-form # some tasks
```

It prints a pass or fail for each task, with the first problems found, and writes everything, including each answer's code and its tokens, to `evals/.out/report.json`. It fails when fewer than 90% of tasks pass; set `EVAL_MIN_PASS` to change that.

In GitHub it runs after each release is tagged, and by hand from the Actions tab (Agent evals, Run workflow). It needs the `ANTHROPIC_API_KEY` secret.

## How it works

- `tasks.js` holds the tasks: a request a product team would make, and the components a correct answer must use.
- `run.js` gives each task to Claude with the Squilp MCP server's tools, in the same process, and a `submit_screen` tool for the answer.
- `grade.js` grades each answer. A task passes when every grader finds nothing:
  - **components:** imports only React and Squilp, uses the components the task names, and draws no HTML element a Squilp component replaces;
  - **usage:** `check_usage` finds no raw values and no unknown components;
  - **lint:** the repo's ESLint rules for app code, Tailwind rules included;
  - **build:** it typechecks against the built `@squilp/react`;
  - **axe:** rendered with Squilp's CSS in Chromium, axe finds no WCAG 2.2 A or AA violation in light, dark or high-contrast mode.

`grade.test.js` tests the graders on fixed answers, without Claude, in `pnpm test`.
