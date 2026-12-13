# Demo script: one token change, three platforms

Roadmap row 53, the evidence for chapter 1 of the case study ("One source, three platforms, every mode") and for Gate 3. About 90 seconds. Record it once the screen reader tests are done, so nothing in the shot changes afterwards.

## The change

`radius.control` in `packages/tokens/src/radius.tokens.json`, from `{radius.md}` to `{radius.full}`. Every Button, Icon button and text control goes from a rounded rectangle to a pill. It is easy to see at a glance, works in every color mode, and touches no contrast pair, so the contrast check stays green. Revert it after recording: it is not a design change.

## Set up before recording

1. On `main`, after a clean `pnpm install` and `pnpm build`.
2. Three windows side by side, at the same height:
   - **Web:** `pnpm --filter @squilp/storybook dev`, opened on Button's Variants story (`/?path=/story/actions-button--variants`), light mode.
   - **iOS:** the iPhone simulator running `pnpm --filter @squilp/storybook-native dev`, then `i`, on the Button story.
   - **Android:** the Pixel emulator, from the same Metro server (`a`), on the Button story.
3. An editor with `radius.tokens.json` open at the `control` token, and a terminal below it.
4. Optional fourth window: the Squilp library in Figma Desktop, on the Button page.
5. Turn off notifications. Use 1080p or above, and a large editor font.

## Shots

| Time | On screen | Voice-over |
| --- | --- | --- |
| 0:00 | All three windows: Button's variants on web, iOS and Android | "This is Squilp's Button on the web, iOS and Android. Three platforms, two codebases, one set of tokens." |
| 0:10 | The editor, at the `control` token | "Every corner radius comes from a token. Buttons use the semantic token `radius.control`, which points at the medium radius." |
| 0:20 | Change `{radius.md}` to `{radius.full}` and save | "I'll change one line: controls get the full radius." |
| 0:25 | Run `pnpm --filter @squilp/tokens build`, with `packages/tokens/dist/` open beside it: `css/tokens.css`, `react-native/`, `tailwind.css` and `figma/` | "One build writes the tokens for every platform: CSS variables, a React Native theme, Tailwind, and the Figma import." |
| 0:35 | The three windows: web updates on its own; press `r` in Metro, and iOS and Android reload | "Web picks it up straight away; the apps reload." |
| 0:45 | All three show pill buttons. Zoom into one button per platform | "Same change, everywhere, and no component code was touched." |
| 0:55 | Switch each to dark mode, then high contrast | "It holds in every mode, because the modes change colors, not shapes." |
| 1:05 | Optional: in Figma, run the token sync dry run, which shows 1 update | "The same source syncs to the Figma library, and a drift check in CI tells me when Figma is behind." |
| 1:15 | `git diff`: one line | "One line in one file. That is the whole point of the architecture." |
| 1:25 | Revert the change | (no voice) |

## After recording

- Revert the token and rebuild.
- Export at 1080p as MP4, and a 20-second GIF of 0:20 to 0:45 for the case study page.
- Add the file names to `case-study/draft.md`, under chapter 1.
- Gate 3 needs this recording. Tag the merge that passes the gate `gate-3` (0056).
