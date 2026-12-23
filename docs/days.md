# Days

Moved from `CLAUDE.md`.

- **A day is a thing a person names and colours.** Every day header carries a
  pencil to the right of its `done/total` count, and it opens a panel under
  that header with a name field and ten swatches: the eight of `DAY_PALETTE`,
  white, and a colour input for anything else. The name is `days.label`, a
  column the first migration declared and nothing wrote to until now; the date
  stays the day's heading, because it is the thing that cannot be wrong, and
  the name sits under it beside the city. An empty name is *no* name, so the
  line goes away rather than becoming blank.

  **The day's colour dot is drawn at the size the map draws it**: 16px on a
  2.5px cream ring with the pin's own shadow, and it does not dim when the day
  is closed. `Main.dc.html` draws a 9px dot at 45% opacity, from a time when
  the colour was one step of a ramp and carried almost nothing. It is now the
  thing that says which day a pin belongs to, so it is drawn like one.

- **A trip that is happening opens on today.** The day is opened, scrolled to
  the top of the list, and its header is marked: a `greenTile` ground with a
  3px edge in the today green, on the sheet and on the desk rail. No artboard
  draws a today header; `Main.dc.html` only opens the day.
