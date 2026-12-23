# Planner and Plan view

Moved from `CLAUDE.md`.

## Move to day

- **Move to day explains itself in words** (§8): a green BEST FIT card naming
  the stops it would slot between, then every other day with the reason it is
  not the answer — *already past*, *different city · 290 km away*, *travel day
  · 8 km detour*. The sentences are built on the server so nothing in the
  client reasons about distance.

- **The Plan view is one grid at every width — one column on a phone.** It was
  two screens: PLAN.md §4f reasoned that a seven-column grid cannot work at
  375px, so the phone drew the day as a clock, a list of rows with the times
  down the side, and the desk drew the week as a grid.

  The premise was right and the conclusion was wrong. The answer to "seven
  columns will not fit" is **one column**, not a different screen. A day at
  375px with real hours in it is a calendar, and you can see the shape of the
  day and the holes in it; a list of rows is an agenda, which is a different
  thing and loses exactly that. So `screenGrid` is the whole Plan view now, and
  `gridDays()` returns 1 below 780px. The clock — `screenPlan`, `dayClock`,
  `planRow`, the phone's own tray strip — is gone, along with its CSS.

  What the phone keeps of its own: the pill rail picks the day (so the column
  header does not repeat the date, and carries the city and the count
  instead), a sideways swipe steps a day, and To be planned is a drawer rather
  than a panel. `#frame` fills the viewport up to `1440 x 900` only for the
  wide grid; the phone stays 375, because `Desktop.dc.html` is not built.

  **780 is where more than one column starts working, and it is not the
  artboard's 1440.** 1440 is the width the Planner was drawn at, not the width
  it needs: what it needs is a column per day wide enough to read a place name
  in, and room for the tray beside them. So above 780 the grid deals **as many
  days as fit** — seven at 1280 and up, fewer below, never a column under
  120px and never fewer than three. The height half of the query keeps a phone
  on its side out of it.

  **To be planned is a drawer on the right, on a phone.** At a desk it is a
  column beside the grid and always open, because there is room for both and
  nothing is covered. At 375px there is no such room, so it slides in over the
  calendar and is shut by default — the calendar is what the screen is for and
  the drawer is where you go to fetch something. Two consequences follow from
  that and are built:

  - **Dragging a card out of it closes it.** The point of picking something up
    in there is to put it down on the day, and the day is underneath.
  - **Dragging a card back against the right edge opens it.** A shut drawer is
    a drop target you cannot see into; holding a card there slides it out so
    the card can go among the others rather than through a slot. It waits
    350ms first, the same reason a collapsed day in the sheet waits before
    springing open: a finger crossing the edge on its way to the last column
    must not drag the drawer out from under it. It is done with a class rather
    than a `render()`, because a render mid-drag would replace the handle and
    the card in the air.

  **It opens where the day is.** A calendar that opens on 08:00 with the day
  below the fold has hidden what it was opened for, and on a trip where
  nothing has a time yet everything is in the band under the hours. So the
  first render of a page scrolls to the earliest card, or the band, or the
  hour it is now — and only the first, because after that the scroll belongs
  to whoever is reading it.

  **Everything the two densities measure lives in `src/lib/plan.ts`**, where it
  is tested: the row heights, the free slots, the hours a column covers, where
  a card sits and what time a drop lands on. The browser needs the same
  arithmetic and there is no bundler between them, so
  `src/worker/ui/plan-client.ts` carries it again as a script — and
  `plan-client.test.ts` runs that script and checks it agrees with
  `src/lib/plan.ts` on a table of inputs, so the copy cannot drift quietly.

  Things the artboards do not settle, decided here:

  - **Where you sleep is pinned above the hours.** `Planner.dc.html` rules a
    lodging strip and this file used to say it was not built, because
    `lodging` is a table with no API and the row would have been furniture
    with nothing behind it. There is something behind it now: a stop whose
    category reads as lodging is an accommodation node, so the strip is fed by
    the trip's own stops. It sits **above** the hours and outside the
    scroller, because a hotel is not an event at a time — it is the fact the
    whole day hangs off — so it should not scroll away with the morning. A bed
    is drawn there and only there: it is skipped in the column, so it does not
    also turn up in the `NO TIME` band.
  - **Untimed stops wait in a band under the hours.** Every card on
    `Planner.dc.html` has a time and most stops on a real trip have none
    (PLAN.md §11). Giving them one nobody chose is exactly the placeholder this
    file forbids, so they sit in a `NO TIME` band at the foot of their column,
    dashed, and drag up on to the hours to get the time they land on. Dragging
    one back down clears it.

    **Smart Plan puts a place only where it is open.** It fits each visit
    inside one of that weekday's opening sessions (`openStart` in
    `src/lib/smart-plan.ts`), starting at the opening when that is later than
    the slot, and leaves a place in the band on a day it is shut rather than
    give it a time the Planner would then flag. A place with no hours is open
    whenever the day is.
  - **A time is set on the time.** PLAN.md §4e puts editing a time on the time
    itself rather than in a menu, so the clock gutter is the control on a
    phone — a faint plus where a stop has no time yet — and the Planner's
    popover carries it as *Set a time* / *Edit time*, which is what the
    artboard's *Edit* can actually do: the name comes from the place and the
    note has its own item. No artboard draws the editor itself; it is the note
    editor's sheet with a time field. The popover also carries *View in Maps*
    for a stop with a place, and every icon in it is drawn at 15px in a 16px
    box, whatever size it is registered at elsewhere.
  - **A card in To be planned opens the same popover**, less the time: a time
    on something with no day is not a plan, and Smart Plan passes over
    anything that already has one. It hangs under the card rather than beside
    it, because the list scrolls. The card keeps its plus, which puts it on
    the day.
  - **The lodging row is one bar per stay, not one cell per day, and it sits
    above the hours rather than under them.** `Planner.dc.html` rules it at
    the foot of the grid, where it is below the fold on any column that has
    scrolled. Where you are sleeping is the frame the day sits inside, so it
    is read before the day: the strip is directly under the day headers.

    `Planner.dc.html` writes the hotel's name into every column it covers, so
    "The Blossom Hakata" is drawn three times in a row and reads at a glance as
    three hotels. A stay is one thing spanning days, so it is drawn as one bar
    spanning columns. The day you change hotels belongs to both of them and the
    artboard has no answer for that — it prints one name per cell and picks —
    so that day is split down the middle: the stay you are leaving keeps the
    left half, the one you are arriving at takes the right, and the seam falls
    on the change. Three stays on one day would put two of them in one half;
    that is a trip nobody is planning, and lanes for it would cost the strip
    the height that makes it legible. A bar running off the edge of the page
    squares that end off and dashes it. All of it is `lodgingBars` in
    `src/lib/plan.ts`, tested there and mirrored into `plan-client.ts`.

    On a phone there is one day showing and nothing to span, so the stays for
    that day sit as chips under the rail — both of them, in order, on the day
    of a change.

  - **The travel row is not built.** `Planner.dc.html` rules a second strip
    under the grid for flights and trains. `travel_legs` is a table with no API
    and no way to put anything in it, so drawing the row would be furniture
    with nothing behind it. The same goes for the add-a-day rails either side
    of the grid.
