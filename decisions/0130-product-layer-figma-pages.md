# 0130: The product layer's Figma pages

Status: Accepted, which file the pages live in superseded by 0137 · Date: 2026-12-14

## Context

0125 to 0129 left the Figma pages of Team identity, Stat tile, Standings table, Schedule list and Filter bar until the Squilp library was published with the components they use. The owner has now published it, except Card and List, which are still unpublished. 0092 built Bracket's page by hand and said a generator would wait until the product layer had more parts than Bracket's three, or the page drifted from the code.

## Options considered

- **By hand, as 0092:** a page per part, each with its Docs frame and a component set made of library instances, variables and text styles. Quick, but kept in step with the code by hand.
- **A generator for the product layer,** as 0072's for the library: it needs metadata files and a script; the five parts are small, and most of their layout is the library components they hold.
- **Stat tile and Schedule list:** wait for Card and List to be published; or draw the card and the list rows locally. Drawing them locally would copy library components and drift from them.

## Decision

- **By hand, as 0092.** Each page has its Docs frame and a component set whose every color, size, space, radius, border and type value is bound to a library variable or style:
  - **Team identity:** size sm, md or lg; text properties name and detail, and showDetail. The crest is the library's square Avatar, exposed so its initials can be set.
  - **Standings table:** layout table, drawn at `size-class/medium`, or stacked, at `size/overlay/sm`, as Data table draws them. It is made of the library's Table header cell and Table cell, with the Team cell holding Team identity and a success Badge. Text properties caption and note, with showCaption and showNote; the rows are example content.
  - **Filter bar:** layout row, which wraps, or stacked. It is made of the library's Search field, Select, Tag and Button, exposed so their labels and values can be set; showSearch, showActive, showCount and count.
- **Stat tile and Schedule list wait** until the library publishes Card and List.
- **A generator still waits.** The parts are small and mostly library instances; it comes when the pages drift from the code.

## Consequences

- The Figma condition for Beta is met for Team identity, Standings table and Filter bar; they still need the owner's screen reader tests.
- A change to one of these parts must update its Figma page in the same pull request, as 0092 says for Bracket.
- The pages have no Code Connect, as 0092.
