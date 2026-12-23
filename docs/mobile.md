# Phone layout and gestures

Moved from `CLAUDE.md`.

- **A row of the phone's list swipes left to Time, Note and Delete.** Three
  56px buttons behind the row, Delete in the `shut` ink, the two others on the
  highlight. One row is open at a time, and a tap on any row puts it back. The
  gesture is settled in the DOM, not by a `render()`, so the row slides from
  where the finger left it; `state.swipeStopId` only remembers which is open.
  The grip still drags, because a swipe never starts on it.

## Back means back

## Back means back

Every screen and every sheet pushes a history entry, so the phone's back
gesture closes the search, then the stop, then the trip, in the order they were
opened. A layer closed by its own X or scrim calls `closeLayer()`, which asks
the browser to go back; the `popstate` listener is the only thing that actually
closes anything. One source of truth, so the two can never drift.
