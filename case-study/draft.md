# Case study draft: Squilp

Roadmap row 54, the portfolio milestone at Gate 3. This draft follows the chapters in the plan's portfolio case study plan. Marks such as **[capture]** show evidence still to record. The numbers are as of 29 Dec 2026.

## The short version

I had built a design system, Lock In, for my volleyball league platform, VolleyXP. It grew by accepting whatever was suggested first. When I audited it, the same system reported three different versions on three surfaces. Its Button had two APIs, and the bracket, VolleyXP's most important screen, could not be read on a phone or used by keyboard.

I rebuilt it on purpose as Squilp. One token source drives web, iOS, Android and the Figma library. Every choice is written down in a decision record. Accessibility is part of "done". The rebuilt bracket is the proof that a real product can move onto it.

## 0. Before: diagnosing my own system

**The claim:** I can judge a system honestly, including one I built.

- I audited all 56 parts of Lock In against one rubric, whose first question was "can I explain why it exists, and would I choose it again today?" The results: 13 keep, 35 rework and 8 drop (the Audit tab of the inventory sheet, approved 24 Nov 2026).
- The problems were structural, not cosmetic (`case-study/before/NOTES.md`):
  - Figma said v0.3.1 with 14 components, the hub said v0.1.0 with 15, and Storybook said v0.4.0.
  - Button took `onClick` and `aria-label` on the web, but `onPress` and `accessibilityLabel` on React Native.
  - Figma imported a package name that did not exist.
  - Light and dark values were packed into one token.
  - The hub had sign-in roles and API keys: far more machinery than a design system needs to run.
- Some things were worth keeping, and I said so: spec-driven docs, a "where Figma and code differ" table on every component page, and a DataTable with a real phone layout.

**Images:** the before screenshots in `case-study/before/`.

## 1. Architecture: one source, three platforms

**The claim:** one token source drives every platform and every mode.

- **Tokens:** DTCG JSON in `packages/tokens/src`, built with Style Dictionary into CSS variables, a React Native theme for iOS and Android, a Tailwind theme, and a Figma import. The tiers are primitives, then semantic tokens, then components. Components may only use semantic tokens, and a lint rule rejects raw values in CSS Modules.
- **Modes:** light, dark and high contrast are separate token sets, not values packed together. Gate 2 checked 279 contrast pairs across the three modes; every pair reaches its target except six with written exceptions.
- **Components:** two codebases, React for the web and React Native for iOS and Android, with one API. Both use the same names, props and values: `onPress` and `label` on both, never `onClick` or `aria-label`. Shared types live in `@squilp/core`, so each component's API is written once.
- **Figma:** the variables are synced from the tokens. The components are generated from the same metadata the code uses, by scripts that run through Figma's MCP server, so the library cannot drift by hand. Two drift checks run in CI against committed snapshots:
  - one for the tokens (0051);
  - one for the components' properties (0085).
- **Demo:** one line, `radius.control`, restyles Button on web, iOS and Android (`case-study/demo-script.md`). **[capture]** the recording and its GIF.

**Diagram:** the token tiers, from the architecture whiteboard. **[capture]** an export for the page.

## 2. Process and governance

**The claim:** decisions are deliberate and traceable.

- **172 decision records** so far, each with its context, the options considered, the decision and its consequences. None is deleted: a superseded record links to its replacement. Ones worth showing:
  - **0007, reversing 0006.** I had planned league and team color theming. On reflection it added a runtime theme generator and testing for little v1 value, so I cut it and kept components on semantic accent roles, leaving a brand layer possible later. This is the record "I reversed".
  - **0046, superseding 0023's token sync.** A better tool appeared, so I trialled it on a draft file at a pinned version before trusting the library to it.
  - **0072, Figma components generated from code.** This is why the Figma library cannot drift from the components.
  - **0084, VolleyXP's product layer.** The Bracket's keys follow the drawing rather than ARIA's convention for trees, and the record says why.
- **The rule for AI agents** (`AGENTS.md`): propose, don't decide. The tools behind Lock In's mess were chosen by whoever suggested them first. In Squilp, an agent that needs a choice no record covers presents options and waits.
- **Lifecycle:** a component moves from Proposed to Alpha, Beta, Stable and Deprecated. Beta needs all three platforms, metadata, stories, tests, a docs page and a dated screen reader test.
- **Contribution:** forms on the docs site turn proposals and submissions into GitHub issues (0011, 0086), and a pull request template asks for design QA.
- **Releases:** changesets, one version shared by the packages and the Figma library, and nothing published until I approve it on npm.

## 3. Accessibility

**The claim:** inclusive by default, and proven by testing.

- WCAG 2.2 AA is part of done, not a later pass.
- Every web story runs axe in Chromium on every pull request. Native components are tested with React Native Testing Library, which queries by role and label, so a test fails when a screen reader would.
- **The bracket is the centerpiece:**
  - **Web:** a tree with one tab stop. Arrow keys follow the drawing: Right goes to the match the winner plays next, and Left to the first match that feeds it. Each match is named by a summary, such as "Quarterfinal - W1: Lopez/Reyes against Fischer/Mbeki, Final, 2 to 0 in sets, won by Lopez/Reyes".
  - **The winner** is shown in bold, with a filled set count and the word "won", never by color alone.
  - **On phones,** the bracket shows one round at a time instead of cutting off columns.
- **[capture]** the screen reader walkthroughs of Bracket with VoiceOver on iOS and the web, and TalkBack on Android, plus the test record for each wave 1 component.

## 4. Visual craft

**The claim:** a system with its own character.

- **Before and after:** VolleyXP's bracket on Lock In (`before/volleyxp-bracket-desktop.png`, `before/volleyxp-bracket-phone.png`) beside the rebuilt Bracket in light, dark and high contrast, on a desktop and a phone (`after/`, from the web Storybook). **[capture]** the same on iOS and Android.
- The foundations explorations against Lock In. **[capture]** the chosen palette, type scale and wordmark.
- **[capture]** motion details, such as the Popover opening and the focus ring.

## 5. The product: moving VolleyXP over

**The claim:** a real product moved onto the system, and the system got better for it.

- **Lock In is gone.** VolleyXP retired it on 29 Dec 2026, when nothing imported it any more (0171).
- **The product found the gaps.** Building VolleyXP's pages on Squilp is where these came from:
  - levels in Side navigation (0144), once a tournament had events with stages;
  - a Tag that is a link (0147), for where a team goes next;
  - a pinned column in Data table (0154), for pool sheets too wide for their space;
  - an outlined destructive button (0160), for Delete stage beside other settings.
- **One rule for page widths (0172).** The app had grown three widths of its own, and none for most pages. It now has one: everything starts beside the side navigation and is at most 1280px wide, with brackets using the full width. Centering the content was built first, but brackets and the top bar still started beside the navigation, so pages had two starting lines.
- **[capture]** before and after of one VolleyXP page beside the bracket.

## What I would do differently

- **[write]** after Gate 3. Candidates:
  - building the Figma generator before the first component, not after the third;
  - setting up CI secrets early, so the Figma checks could read the library directly;
  - recording the "before" videos, not just screenshots.

## Still to capture for Gate 3

- [ ] The token demo recording (`demo-script.md`).
- [x] Screen reader tests of the wave 1 components and Bracket, dated in each component's metadata and on Bracket's page.
- [x] After screenshots of Bracket on the web, in every mode (`after/`).
- [ ] After screenshots of Bracket on iOS and Android.
- [ ] Tag `gate-3` on the merge that passes the gate.
