# Bottom sheet

Moved from `CLAUDE.md`.

- **The sheet has two tabs: Destinations and Accommodations.** Everything else
  in the app is a place you go on a day. Where you sleep is not: it is one
  thing covering a run of days, and there is no honest way to put it in a
  day's list — repeated on six days it reads as six hotels, and shown on one
  it reads as a single night. So the sheet lists stays separately, with the
  dates on them, and the Plan view draws them (below). No artboard draws the
  tabs; they are the sheet's own row.

- **The bottom sheet has two heights, and the handle is real.**
  `Main.dc.html` puts a click on the handle that toggles the sheet between 312
  and 617 of its 667, so the full state is everything below the 50px top bar.
  Both are kept as a ratio and a `calc` so a phone that is not 667 tall gets
  the same proportions. The handle also drags and snaps, because a handle on a
  phone has to, and its hit area is extended to about 34px without moving the
  38x4 bar the artboard draws. Expanded, the sheet grows the Filter pill from
  `SheetFull.dc.html`.

  **Pulled all the way down it has a third height**, which no artboard draws:
  the handle and one day's header — the open day's, else today's, else the
  first — and nothing else, so the map gets the screen and the day is still
  named. The header loses its pencil and its chevron turns up; tapping it, or
  the handle, brings the list back at 312. Picking a pin on the map does too,
  because the stop it selects has to be seen. The drag snaps to whichever of
  the three heights it is left nearest.

  **`SheetFull.dc.html` titles that row "All stops" and we deliberately do
  not.** The collapsed sheet has no header at all, so a heading that appears
  only on expanding reads as the sheet turning into a different screen rather
  than the same one getting taller. The two artboards disagree because they
  were drawn as separate screens; the app has one sheet with two heights. Do
  not add the title back.
