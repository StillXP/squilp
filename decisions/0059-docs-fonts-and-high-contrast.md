# 0059: Fonts and high contrast on the docs site

Status: Accepted · Date: 2026-12-08

## Context

0057 left the docs site without Inter, so text fell back to the next font in `text.family.default`, and without a way to see the high-contrast mode, because Starlight's menu has only auto, light and dark. 0043 has apps load Inter themselves. Squilp's high contrast is light-based.

## Options considered

- Fonts: the Fontsource variable packages; the font files committed to the repo with hand-written `@font-face` rules; or the Google Fonts CDN.
- High contrast: a menu choice plus the device's setting (`prefers-contrast: more`) under auto; the device's setting only; or a menu choice only.

## Decision

- **Fonts:** `@fontsource-variable/inter` 5.3.1 and `@fontsource-variable/jetbrains-mono` 5.3.1 (OFL-1.1), pinned dev dependencies of `@squilp/docs`. Fontsource names its faces "Inter Variable" and "JetBrains Mono Variable", so `src/styles/fonts.css` declares their latin and latin-extended files again as "Inter" and "JetBrains Mono", the names the tokens use. The tokens do not change.
- **High contrast:** the site replaces Starlight's theme menu and theme script. The menu offers auto, light, dark and high contrast. Auto picks high contrast when the device asks for more contrast, and otherwise follows its light or dark setting. Every choice sets `data-color-mode`, and Starlight draws its light theme under high contrast. The choice stays under Starlight's storage key.
- **Icon:** the menu shows Material Symbols "contrast", inlined in the component, since Starlight has no such icon (0017).

## Consequences

- The two theme components replace Starlight's own, so a Starlight upgrade that changes them needs a look.
- Only latin and latin-extended text gets Inter; other scripts fall back to the system font.
- The "High contrast" label is in English only, which is all the site has.
