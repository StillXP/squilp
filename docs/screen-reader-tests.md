# Screen reader tests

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

## Date picker

Stories: Default, Limits, WithError, ControlledInAnotherOrder on the web; Default, Filled, Birthday, Limits, DayBeforeMonth on iOS and Android.

- [ ] Field: its label, "text field" or "edit", then the description and "For example" with a date. "Required" when required.
- [ ] Type a date, then leave the field: it is written out with its month as a word. Come back to it: the written date is read.
- [ ] Type 2/30/2026, then leave: the error is announced without moving to it, and the text stays as typed.
- [ ] Limits: type 9/21/2026, then leave. The error names the last date allowed.
- [ ] Calendar button: "Choose date for", the label and the chosen date, then "button".
- [ ] Web: opening it reads the calendar's name and the day with focus, in full with its weekday. The arrow keys, Home, End, Page Up and Page Down each read the new day. The month buttons read the new month.
- [ ] Web: a day outside the limits is read as unavailable, and Enter on it does nothing. Escape closes the calendar, and choosing a day does too; focus is on the button after both.
- [ ] iOS: VoiceOver can reach every day, the month buttons and Done. Done fills the field, and Close does not. VoiceOver lands on the calendar button, or near it, afterwards.
- [ ] Android: TalkBack can choose a day in the system's dialog. OK fills the field, and Cancel does not.
- [ ] iOS and Android: with the phone set to a language that puts the day first, the example puts the day first too, and typing in that order works.
- [ ] Voice control (Voice Control on iOS, Voice Access on Android, Voice Access on Windows): "tap Match day" reaches the field, dictating "September 13 2026" fills it, and "tap Choose date" opens the calendar.
- [ ] Text at its largest: nothing is cut off in the field, the error or the calendar.

## Added since the 16 December tests

These components are at Beta and were tested before the parts below were added, so only the new parts need testing.

### Breadcrumbs: sibling pages (0143)

Web only. Story: Siblings.

- [ ] The last step: the page's name, "button", "collapsed", and that it is the current page.
- [ ] Opening it: the menu is named "Pages at this level". Arrow keys move, and Escape closes it and returns focus to the step.
- [ ] The page you are on is announced as current in the menu.

### Menu: the current item (0143)

Story: Current, on the web and native.

- [ ] Web: the item is announced as the current page. iOS and Android: as selected.
- [ ] You can tell it apart without color, by its check.

### Side navigation: levels and header (0144)

Stories: Levels, WithHeader. Web also: OpensToTheCurrentPlace.

- [ ] A place with others in it: its name, "button", and "collapsed" or "expanded". Pressing it only opens or closes it.
- [ ] The current page is announced as current. With its level closed, the place that holds it is announced as current instead.
- [ ] The header's title and description are read once, and its pictures are not announced.
- [ ] Web: Tab does not stop in a closed level.

### Tag: links and buttons (0147)

Stories: Link, Button. Web only: the native Storybook has no story for them yet, so test them there in VolleyXP's Standings table.

- [ ] Announced: its label, then "link" or "button". The arrow is not announced.
- [ ] Voice control: saying the words you see presses it.

### Data table: pinned column (0154)

Web only. Stories: ScrollsSideways, PhoneWithEmptyCells.

- [ ] Table navigation still reads across each row, with the row and column headers, after scrolling sideways.
- [ ] Keyboard: a focused control is never hidden behind the pinned column.
- [ ] Phone: a line left out of a card is not announced.

### Sheet: from the side (0157)

Story: Start, on the web and native.

- [ ] Opening it: its title and "dialog". Focus moves into it and stays in it.
- [ ] Web: Escape and a press outside close it, and focus returns to what opened it. iOS: the two-finger escape gesture closes it. Android: the back button closes it.
- [ ] With reduced motion on, it appears without sliding.

### Checkbox and Text field: hidden labels (0159)

Checkbox story: HiddenLabel, on the web.

- [ ] The label is still announced, with the role and state, and names the row it is in.
- [ ] Voice control: "Click" or "Tap" with the label's words works, or the numbers overlay reaches it.

### Button and Icon button: danger secondary (0160)

Story: Variants.

- [ ] Announced as any other button. You can tell it apart from secondary without color, by its words and icon.

## Recording the results

- For each Squilp component, add one entry per platform to `accessibility.tests` in `packages/core/metadata/components/<name>.json`: the date, platform, technology, your GitHub username, and notes for anything not tested. Then change `status` to `beta`, regenerate the Figma scripts, and fill the "Test record" line on the docs page.
- Put each date in the inventory's "Last a11y test" column.
- Anything that fails: open an issue with the component, platform, technology, what was said and what should have been said.
