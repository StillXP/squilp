# 0170: Visitors can start a tournament, register or join a team before they have an account

Status: Accepted · Date: 2026-12-29

## Context

Creating a tournament, registering a team and joining one all began by asking for an account, before a visitor had done anything. The home page said little about what VolleyXP does.

## Options considered

- **When to ask:** first; after a short form; or after the whole tournament is set up, which needs guest accounts, a database change and a way to clear out unfinished ones.
- **Where to ask:** on the sign-in page; or in a dialog, so nothing typed is lost.
- **Search for signed-out visitors:** a search field; or only the Find a tournament button.

## Decision

- **The account comes last,** in a dialog where people can also sign in. Creating a tournament asks for its name and days first, registering asks for the team's name, and joining shows the team first. Nothing is stored until there is an account.
- **One account form** serves the dialogs and the sign-in and sign-up pages.
- **Signed-out visitors get an opening section** on the home page: what VolleyXP does, a live bracket drawn with the real components, and two buttons, Create a tournament and Find a tournament. Signed-in people go straight to the tournaments, with a search field.
- **It claims only what exists,** so it does not mention payments.

## Consequences

- Anyone with an invite link sees the names of the players on that team.
- Signed-out visitors can't search. That can come back when the list grows.
- There is no way to reset a password, which needs an email service.
