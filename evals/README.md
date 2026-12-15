# Agent evals

Ten screens an agent builds for VolleyXP's web app with Squilp, each graded by code (0133). They check that an agent using the Squilp MCP server builds what the plan asks: only Squilp components, clean against `check_usage` and lint, accessible, and code that builds.

## Run it

There are two ways to run the tasks. Both use Claude Opus 5.5 at high effort, the same graders and the same report.

**On a Claude plan, through Claude Code (0138).** No API bill: runs count against the plan's usage limits. Needs the `claude` command signed in to a plan; an API key in your environment is ignored.

```sh
pnpm build
pnpm evals:claude-code                     # every task
pnpm evals:claude-code standings team-form # some tasks
```

Each task runs in an empty temporary folder with no settings, no built-in tools and only the Squilp MCP server, and stops after 15 minutes.

**Through the API (0133).** It costs money: each run sends every task to Claude Opus 5.5, with several turns each.

```sh
pnpm build
ant auth login   # or set ANTHROPIC_API_KEY
pnpm evals                     # every task
pnpm evals standings team-form # some tasks
```

It prints a pass or fail for each task, with the first problems found, and writes everything, including each answer's code and its tokens, to `evals/.out/report.json`. It fails when fewer than 90% of tasks pass; set `EVAL_MIN_PASS` to change that.

In GitHub the API runner runs after each release is tagged, and by hand from the Actions tab (Agent evals, Run workflow). It needs the `ANTHROPIC_API_KEY` secret.

## How it works

- `tasks.js` holds the tasks: a request a product team would make, and the components a correct answer must use.
- `run.js` gives each task to Claude with the Squilp MCP server's tools. Through the API, the server runs in the same process and Claude answers with a `submit_screen` tool; through Claude Code, the server runs over stdio and the answer comes back as structured output.
- `grade.js` grades each answer. A task passes when every grader finds nothing:
  - **components:** imports only React and Squilp, uses the components the task names, and draws no HTML element a Squilp component replaces;
  - **usage:** `check_usage` finds no raw values and no unknown components;
  - **lint:** the repo's ESLint rules for app code, Tailwind rules included;
  - **build:** it typechecks against the built `@squilp/react`;
  - **axe:** rendered with Squilp's CSS in Chromium, axe finds no WCAG 2.2 A or AA violation in light, dark or high-contrast mode.

`grade.test.js` tests the graders on fixed answers, without Claude, in `pnpm test`.
