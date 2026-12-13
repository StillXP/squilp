# 0086: The contribution forms' functions

Status: Accepted · Date: 2026-12-13

## Context

Roadmap row 43 builds the Proposal and Submission forms and the function that creates GitHub issues. 0011 chose forms on the docs site with GitHub sign-in that create issues. 0021 has Vercel host the function, beside the docs site. The docs site is a static Astro Starlight site with no adapter (0054, 0058). The keys, a GitHub OAuth app and a token, are not approved yet, so the code has to work without them and wait for them.

## Options considered

- **Where the function runs:**
  - Vercel Functions in the docs app's `api/` folder, with web-standard Request and Response and no dependency.
  - Astro's Vercel adapter, with server endpoints: a new dependency, and the site stops being fully static.
  - A separate app.
- **Who opens the issue:**
  - The contributor, through their own token, which needs the `public_repo` scope over all their public repositories.
  - A Squilp token with issue access to this repository only, naming the contributor in the issue.
- **The session:** a signed cookie; or a store such as Vercel KV, which is another service.

## Decision

- **Vercel Functions in `apps/docs/api/`**, with no dependency:
  - `login` and `callback` run GitHub sign-in;
  - `me` says who is signed in and whether the forms are set up;
  - `contribute` makes the issue.

  Files starting with `_` hold shared code, which Vercel does not serve.
- **Sign-in asks for no scopes.** It only learns the login. The access token is used once and not kept.
- **A Squilp token opens the issue.** It is a fine-grained token for this repository, and the issue body names the contributor (`Proposed by @login`). The function adds the issue to the project board when a board is set.
- **The session** is a cookie holding the login and an expiry, signed with HMAC-SHA-256. It is HttpOnly, Secure, SameSite=Lax, and lasts 8 hours. The function only takes posts whose Origin is the docs site.
- **The forms** check fields on the server and send the problems back by field.
  - **Proposal:** name, kind, the problem, real use cases, what Squilp has today, and optional prior art. These are the plan's fields.
  - **Submission:** the proposal's issue number, a pull request in the repository, the platforms, the date of the screen reader test, and every requirement in the plan's table, all of which must be checked.
- **The pages** sit under Contribute in the sidebar. Native controls stand in until wave 2's inputs. An error summary takes focus and links to each field, and the controls use only Squilp tokens.
- **Without keys**, every function answers that contributions are not set up yet, and the pages say to open a GitHub issue instead.

## Consequences

- The owner creates the OAuth app, the token, the session secret and the labels, then sets them in Vercel (`apps/docs/README.md`).
- The public Contributions page, which reads the issues, is still to come.
- Neither the form nor the function has rate limiting. GitHub sign-in is the only gate, and the token's own limits apply.
- When Squilp's Text field, Select and Checkbox ship, the forms move to them.
