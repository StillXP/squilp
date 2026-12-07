# 0051: The drift check in CI reads a committed snapshot

Status: Accepted · Date: 2026-12-07

## Context

Gate 2 needs a passing drift check, and the roadmap asks for one in CI. The sync's drift check (0046) runs through Figma Console MCP, which needs Figma Desktop open. Figma's variables REST API needs an Enterprise plan; Squilp uses Professional (0023), where the call fails.

## Options considered

- A snapshot of the library committed at each sync, which CI compares with the token sources.
- A committed fingerprint of the tokens and a pass record: simpler, but it cannot say what differs.
- A self-hosted CI runner with Figma Desktop and Console MCP: reads the live file, but fragile and tied to one machine.

## Decision

- **Snapshot:** after a library sync passes its drift check, `packages/tokens/figma/snapshot.json` records the library's variables, from Console MCP's DTCG export, and its text, effect and grid styles, read back by the Figma script. It holds no file key, variable IDs or times.
- **Check:** `node figma/snapshot.js check` builds what the snapshot should say from the token sources and compares, with the float tolerance of the sync's drift check. Scopes are compared only where the tokens set them, because the export leaves out empty and default scopes alike.
- **In CI:** a difference is a notice on pull requests and fails the release pull request, so a token change can merge before the library is synced, and a release waits for the sync.

## Consequences

- A token change shows a notice until the next library sync commits a new snapshot.
- Hand edits in Figma between syncs are not caught by CI; the next sync's dry run shows them.
- The unit tests do not compare the committed snapshot with the tokens, or every token change would fail its own pull request; the CI step is the check.
