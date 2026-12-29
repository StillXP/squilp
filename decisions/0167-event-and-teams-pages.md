# 0167: An event has an overview and a page for each stage, and a tournament has a Teams page

Status: Accepted · Date: 2026-12-29

Extends the page structure in 0155 and 0156.

## Context

The public event page showed one bracket, so visitors to an event with pools or several brackets could not see the rest. The tournament's sidebar had a Teams item with no page.

## Options considered

- **A pool's results:** a list of its matches beside the standings; Pool sheet (0146) beside a short list of standings; or the full Standings table with Pool sheet under it at full width. The owner drew the third.
- **A stage without matches:** a page of its planned format; or no page until it has some.
- **A finished event's winners:** the main bracket's only; or every bracket's.

## Decision

- **An event's pages** are an Overview and one for each stage, listed under the event in the sidebar and the phone menu. A stage page's last breadcrumb is a menu of the stages.
- **The Overview changes with the event,** as Tournament Home does (0155): signing up, then scores, then results. Results show the main bracket's top three with their prizes, then the other brackets' first two.
- **A stage has a page once it has matches.** The Overview describes the format until then.
- **Each pool shows its Standings table, then its Pool sheet.** Where teams go next shows only in the standings (0148). Phones show the standings as a short list, with one pool open at a time.
- **Pool sheet shows a drawn match,** which two-set pools can have (0162). It counts as played.
- **The Teams page** lists teams under their event, with a search by team or player and a filter by event. Pairs show their players' names. Bigger teams show only how many they have, and their names are never sent to the browser.

## Consequences

- Set scores in a pool are one press away.
- Pool sheet worked around an empty strip in Data table above a hidden caption. That is fixed in the release with this record, so VolleyXP can drop the workaround once it updates.
