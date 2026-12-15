# 0112: Avatar

Status: Accepted · Date: 2026-12-14

## Context

VolleyXP shows teams everywhere: in match cards, standings and the Team identity part of the product layer. Most teams have a crest; some have none yet. Lock In had no avatar.

## Options considered

- **Sizes:** their own scale; Icon's; or `size.control`, so an avatar lines up with a button or field in the same row. New size tokens are allowed, but none are needed.
- **Shape:** circle only; or circle and square, as crests are drawn in squares and cut badly to circles.
- **No picture:** a generic icon; or initials, which tell teams apart.
- **Name:** a `label` prop; or `name`, which both names the image and gives the initials.

## Decision

- **Props:** `name`, `src`, `size` (`sm`, `md` default, `lg`, from `size.control`), `shape` (`circle` default, `square` with `radius.control`) and `decorative` (false). Shared in `packages/core/src/components/avatar.ts`, with `avatarInitials`: the first letter of the first two words, in capitals.
- **No picture:** the initials, in label text on `color.background.accent-subtle`, when there is no `src` or the image fails to load.
- **Accessibility:** an image named by `name`; `decorative` hides it when the name is written next to it.
- **Figma:** an Avatar set built by `packages/core/figma`, 6 variants by shape and size, with an `initials` text property. Figma takes the initials and code the name.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Team identity and Match card can use Avatar for crests.
- Names in scripts without capitals keep their first letters as they are.
