# 0138: Run the eval set through Claude Code on a Claude plan

Status: Accepted · Date: 2026-12-14

## Context

0133 runs the eval set through the Anthropic API, which bills every run. The owner asked for a way to run it without that bill. The graders already run free in `pnpm test`; only the tasks cost money.

## Options considered

- **Claude Code in print mode, signed in to a Claude plan:** runs count against the plan's limits instead of API billing. Claude Code's own system prompt and tools are part of each run, which is closer to how agents use Squilp but is not the API runner's controlled setup.
- **Run the tasks by hand in a working session:** no code, but not repeatable, and the agent already knows the codebase.
- **A cheaper model on the API, Claude Haiku 5.5:** about forty times cheaper, but it tests a smaller agent than 0133 asks about.

## Decision

The owner chose Claude Code on a plan, as a second way to run the same set. The API runner stays for CI.

- `pnpm evals:claude-code [tasks]` runs each task with `claude -p`, using the same tasks, the same graders and the same 90% bar, and writes the same report, marked `runner: claude-code`.
- Each task runs with Claude Opus 5.5 at high effort, the model and effort of 0133. Squilp's brief is added to Claude Code's system prompt, and the answer comes back as structured output with one `code` field.
- Each task starts in an empty temporary folder, with no settings (`--setting-sources ""`), no built-in tools and only the Squilp MCP server (`--strict-mcp-config`), so nothing from this repo or the user's setup leaks in. It stops after 15 minutes.
- `ANTHROPIC_API_KEY` and `ANTHROPIC_AUTH_TOKEN` are removed from Claude Code's environment, so it signs in with the plan and never bills an API key.
- It needs the `claude` command signed in to a Claude plan. It runs by hand only. Running it in GitHub Actions with a plan's token is not part of this decision: the terms for using a plan in CI need checking first.

## Consequences

- The eval set can run without an API bill, within the plan's usage limits.
- Claude Code has no turn limit flag, so the 15-minute limit stands in for 0133's 20 turns.
- Results from the two runners are close but not identical, because Claude Code adds its own system prompt. Compare a release with earlier runs from the same runner.
- The first run, of the standings task, found that the Data table metadata names `DataTableColumn`, which `@squilp/react` does not export.
