# 0166: VolleyXP names team sizes, places and brackets the way players do

Status: Accepted · Date: 2026-12-29

## Context

The app said "2 per team". The dashboard mockups said a team finished in the "Quarterfinal". Two brackets in one event gave their matches the same title (0156).

## Options considered

- **Team size:** "2 per team"; or the name players use.
- **How a team finished:** the round it lost in; or a number.
- **A Silver bracket's winner:** 1st in Silver; or a place in the whole division, after every team in Gold.
- **Titles when an event has several brackets:** the event and round only; or the bracket's name as well, which can be cut off on a narrow card.

## Decision

- **Team sizes are Doubles, Triples, Quads and Sixes.** A size with no common name reads "5 per team".
- **A finish is always a number out of the teams that played,** such as "1st of 32". Teams that go out in the same round share a place: 5th, 9th, 13th. Places run across the division, so with eight teams in Gold, Silver's winner is 9th. Teams out in pools come last.
- **A match's title names its bracket** when its event has more than one: "Coed Quads · Silver · Final".

## Consequences

- When a division ends in several pools, each pool's winner is 1st.
