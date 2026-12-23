# Stops

Moved from `CLAUDE.md`.

- **A stop with a note carries a scroll after its name** — an icon from
  `icons.ts`, never an emoji — on the sheet's rows, the desk rail, the
  Planner's cards and To be planned. Inline where the name wraps, beside it
  where the name truncates, so an ellipsis never cuts it off. A stop with no
  place is its own note and carries none.
- **A stop's second line is derived, never typed.** `Main.dc.html` writes it as
  `meta`: `ramen`, `park · 12 min walk`, `izakaya · 4 min walk`. Lowercase
  category, then the walk from the previous stop, joined by ` · `. The note is
  a separate thing and only appears when a person has written one. PLAN.md §4c.

- **A stop does not have to be a place.** `0001_init.sql` has always allowed
  one — `stops.place_id` is nullable and its comment reads "NULL = a note, no
  pin" — and nothing could make one, so a trip could hold only what Google
  knows about. Half of what is on a day is not that: picking up the rental
  car, getting ready, the two hours before a concert.

  The search sheet's last row makes one, and it
  reads back whatever is in the field so it is obvious what it will make. It
  takes the day and the time the sheet was opened with, exactly as a place
  does, so tapping 14:00 in the Planner and then this puts the thing at 14:00.
  Afterwards it is an ordinary stop: it drags between days and hours, takes a
  time, can be ticked off and noted.

  What it does not have is a place, so it has no pin on the map, no walk on
  its second line, and **no Open Maps button** — a stop with no place has no
  listing to open. The button opens the place's Maps listing (`mapsUrl` in
  `src/worker/store.ts`), not directions: it lands on the place itself, where
  its hours, photos and reviews are, and directions start from there.
