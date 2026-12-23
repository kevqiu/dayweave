# Drag and drop

Moved from `CLAUDE.md`.

- **Dragging a stop** (§4e) leaves a dashed ghost in the slot it came from,
  lifts a card that follows the finger at `rotate(-1.1deg) scale(1.015)`, and
  draws a green thread where it would land labelled with the walk it adds.
  A collapsed day header turns `#FCF6E6` with a dashed edge and says
  `DROP HERE TO MOVE`.

  **Holding the card near the top or bottom of the list scrolls it**, faster
  the closer to the edge, so a stop can be carried to a day that is off
  screen. It works on whichever list is under the finger — the sheet, the desk
  rail, the Planner's hours, the drawer — and is run every frame rather than
  on `pointermove`, because a finger held still at the edge fires nothing.

  **Holding a dragged stop over a collapsed day springs it open**, so the stop
  can be placed between that day's items rather than only tacked on its end.
  No artboard draws this; it is built from the palette. Nothing moves for the
  first 500ms, because a finger passing over a day on its way somewhere else
  must not disturb it. Over the next 1000ms a skeleton accordion grows under
  the header and the card in the air shrinks from `scale(1.015)` to `0.915`
  as it straightens — the growing *is* the progress, so there is no separate
  "keep holding" indicator. At the end the day really opens.

  The skeleton has as many rows as the day has stops, up to three, so it is
  not a lie about what is about to appear. All of it is painted frame by frame
  through `requestAnimationFrame` with direct DOM writes, because the finger is
  still and `pointermove` has stopped firing, and because a `render()` would
  destroy the skeleton mid-grow.

  **What is being dropped is decided by whether a neighbour is known, not by
  which day it started on.** After a day springs open the stop is being ordered
  inside a day it did not come from, so the green thread shows; the
  `DROP HERE TO MOVE` highlight is only for a day whose list is not showing.

  **A drag's `pointermove` and `pointerup` listeners go on the `window`, never
  on the handle.** Starting a drag re-renders, which replaces the handle and
  throws away any pointer capture held on it — nothing moves and nothing
  drops. This has now been the cause of two bugs, the sheet handle and this
  one.

  **A drop is hit-tested on both axes, always.** It used to check y alone
  unless the zone was a grid column, on the reasoning that a sheet stacks its
  days so the horizontal says nothing about which one you are over. True of a
  sheet, and false of everything else — and it caused two bugs. The shut
  drawer is parked off the right edge at full height, so on y alone it matched
  every drop and swallowed the lot: nothing could be put back into To be
  planned. On the desk, a card dragged over the map landed on whichever rail
  day happened to share its y. Where a zone really is full width the extra
  check costs nothing.

  **Overlay zones are asked first.** The drawer sits over a column that spans
  nearly the whole width, so both match; the one on top has to win, or a drop
  into the drawer resolves as a drop on the calendar underneath it.
