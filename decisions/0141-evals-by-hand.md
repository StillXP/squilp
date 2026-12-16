# 0141: The eval workflow runs only by hand

Status: Accepted · Date: 2026-12-15

## Context

0133 runs the eval set through the API after each release is tagged. The repo has no `ANTHROPIC_API_KEY` secret, so the run after 0.2.0 failed, and it would fail after every release. 0138 added a way to run the same set on a Claude plan, without an API bill.

## Options considered

- **Add the API key:** each release is checked without anyone remembering to, at a cost each time, and only after it is live.
- **Run the workflow only by hand:** no failed run after each release and no cost by default, but someone has to run the evals.

## Decision

The owner chose to run it by hand. This replaces the "When it runs" part of 0133; the rest of 0133 stands.

- `.github/workflows/evals.yml` starts only from the Actions tab, and still needs the API key.
- `RELEASING.md` asks for a run with `pnpm evals:claude-code` (0138) before the release pull request is merged.

## Consequences

- The evals are checked before a release rather than after it, when a problem can still be fixed.
- Nothing stops a release whose evals were not run.
