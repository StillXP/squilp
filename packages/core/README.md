# @squilp/core

Logic shared by web and mobile that is not visual: state hooks, data formatting helpers, the semantic icon map and the size class hook.

Set up in phase 1.

## Data formatting

Scores, records, ranks, dates and times come from the helpers in `src/format.ts`, never from each component (decision record 0053): `formatSetScore`, `formatMatchResult`, `formatRecord`, `formatSetRatio`, `formatRank`, `formatDate`, `formatTime`, `formatDateTime` and `formatRelativeTime`. Each returns `{ text, label }`: show `text`, and give `label` to screen readers.

Dates and times use the viewer's locale and show in the venue's time zone (`venueTimeZone`). The zone is named only when the viewer's clock shows another time.

## Icon map

`icons/map.json` gives each icon a name for what it means, such as `remove`, and the Material Symbols icon it shows, such as `delete` (decision records 0017 and 0052). The build copies the path data of only those icons, Rounded at weight 400, outlined and filled, into `src/icons.generated.ts`, which git ignores. `icons`, `iconNames` and `iconViewBox` are exported; the Icon components draw `path`, or `filled` for selected states, on the view box.

To add an icon, add a line to `map.json` with a name for its meaning and the Material symbol, then build. Material Symbols is Apache 2.0: its licence ships as `icons/MATERIAL-SYMBOLS-LICENSE`.
