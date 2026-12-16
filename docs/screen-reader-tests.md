# Screen reader tests: wave 1

The tests that move the rest of wave 1 and Bracket from Alpha to Beta. Button and the primitives were tested on 2026-12-10. What is announced comes from each component's metadata (`accessibility.announced`), so a mismatch means the component or its metadata is wrong.

## Setup

Use the same assistive technology for each platform as Button's record:

| Platform | Assistive technology | Where |
| --- | --- | --- |
| Web | VoiceOver with Safari on iOS, and NVDA with Chrome on Windows | Storybook, from the pull request's Chromatic link or `pnpm --filter @squilp/storybook dev` |
| iOS | VoiceOver | Storybook for React Native in Expo Go on the iPhone (`pnpm --filter @squilp/storybook-native dev`) |
| Android | TalkBack, then Accessibility Scanner | The same, on the Android phone or emulator |

Before Beta, also check iOS 18 and Safari 17.5 on the rented iPhone (0024). macOS VoiceOver waits for the pass before 1.0.

For each component: open each story listed, move through it with the screen reader's next and previous gestures, and do every action listed. On the web, also use only the keyboard: Tab, Shift+Tab, Enter, Space, Escape and the arrow keys.

## Icon button

Stories: Default, Loading, Disabled.

- [ ] Announced: its label, then "button". There is no visible text, so the label is the only name.
- [ ] Loading: its label and "Loading", and busy where the screen reader says so. Pressing it does nothing.
- [ ] Disabled: dimmed or unavailable.
- [ ] Web: Tab reaches it, and Enter and Space press it. The focus ring is visible in light, dark and high contrast.

## Button group

Stories: Default, Labelled.

- [ ] Labelled: its label and "group" on entering it.
- [ ] Each button is announced as Button and Icon button are. The order matches what you see, with the primary button last.

## Link

Stories: Default, Standalone, External, OnPress.

- [ ] Announced: its text and "link".
- [ ] External: on the web, "(opens in a new tab)". On iOS and Android, the hint "Opens in your browser".
- [ ] Inline: you can tell it apart from the text around it without color, by its underline.
- [ ] Web: Enter follows it, and Space does not.

## Card

Stories: Default, WithActions, Link, Pressable.

- [ ] Static: the card itself is not announced, and its content is read in order.
- [ ] Link or Pressable: its content, then "link" or "button". There is one target and no nested one.
- [ ] WithActions: each action is reached and announced on its own.

## Popover

Stories: Default, IconTrigger, PressOutside.

- [ ] Trigger: its name, "button", and "collapsed". After opening: "expanded".
- [ ] On opening: the popover's label and "dialog", then its content. Focus moves into it.
- [ ] Web: Escape closes it and focus returns to the trigger. A press outside also closes it.
- [ ] iOS: the two-finger escape gesture closes it. Android: the back button closes it.

## Recording the results

- For each Squilp component, add one entry per platform to `accessibility.tests` in `packages/core/metadata/components/<name>.json`: the date, platform, technology, your GitHub username, and notes for anything not tested. Then change `status` to `beta`, regenerate the Figma scripts, and fill the "Test record" line on the docs page.
- Put each date in the inventory's "Last a11y test" column.
- Anything that fails: open an issue with the component, platform, technology, what was said and what should have been said.
