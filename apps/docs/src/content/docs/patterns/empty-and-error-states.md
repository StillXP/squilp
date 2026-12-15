---
title: Empty and error states
description: What a page shows while it loads, when it has nothing to show, and when something goes wrong.
---

## Overview

Every list, table and page has four states besides its content: loading, empty, nothing found, and couldn't load. Each has one component and one way of writing, so people can tell them apart at a glance.

| State | Show | Example |
| --- | --- | --- |
| Loading, layout known | [Skeleton](/components/skeleton/) in the shape of the content | A standings table's rows |
| Loading, layout unknown | [Spinner](/components/spinner/) with a label, where the content will appear | "Loading bracket" |
| Loading, progress known | [Progress bar](/components/progress-bar/) | "Uploading roster, 40 of 120 players" |
| Empty | [Empty state](/components/empty-state/) with one way forward | "No matches yet" and "Add a match" |
| Nothing found | Empty state with a way to clear the search or filters | "No teams match 'Sand'" and "Clear filters" |
| Couldn't load | [Alert](/components/alert/), `tone="danger"`, with a retry action | "Couldn't load standings" and "Try again" |

## Loading

- Show nothing for the first fraction of a second, so quick loads do not flash. Then show a Skeleton or a Spinner.
- A Skeleton has the same shapes and sizes as the content, so nothing moves when it arrives. Set `aria-busy` on the region that is loading.
- A button that started the wait shows its own `loading`, not a separate Spinner.
- Content already on screen stays while it updates. See [Live and network states](/patterns/live-and-network-states/).

## Empty

- Say what would be here and why it is not yet: "No matches yet. Matches appear here once the schedule is published."
- Give one way forward when there is one, as the Empty state's `action`. When people cannot do anything about it, give none.
- Keep the page's heading and actions around the Empty state, so people know where they are.

## Nothing found

- Repeat what people searched for or filtered by, and offer to clear it: "No teams match 'Sand'." with "Clear search".
- Never show the plain empty state here; it would say there is nothing at all.

## Couldn't load

- Say what failed and what people can do: "Couldn't load standings. Check your connection and try again."
- Keep any content that did load. Put the Alert where the missing content would be, or at the top of the page when the whole page failed.
- Give a retry action. When retrying cannot help, such as a page that does not exist, say so and link somewhere useful.
- Never show error codes or stack traces. Log them for the team instead.

## Writing

- Plain words, in a sentence or two. No blame: "Couldn't save the score", not "You entered an invalid score".
- Name the thing: "No matches yet", not "No data".
- Buttons say what they do: "Try again", "Add a match", "Clear filters".

## Accessibility

- A Spinner's label is read where it appears; a Skeleton's region is busy until its content arrives.
- An Alert that appears after the page loads sets `announce`, so it is read when it appears.
- When an error replaces content that had focus, move focus to the Alert.
