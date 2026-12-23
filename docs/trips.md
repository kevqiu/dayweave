# Trips

Moved from `CLAUDE.md`.

- **A trip card's subtitle is derived too**: dates, then the cities, as
  `Sep 30 – Oct 10 · Fukuoka, Kagoshima, Hakone`. With no stops the cities half
  is absent, not empty. PLAN.md §4d.
- **The trip card's map strip carries a node per day.** `Trips.dc.html` draws
  four status pins across the 62px strip of a trip that is eleven days long, so
  what it specifies is the shape rather than the count: one node a day, at the
  centroid of that day's stops, filled by its §7 status. A day with nothing
  located on it has no node, because a node in the middle of the strip would be
  a guess about where a day nobody has planned yet is going to be.
  `src/lib/preview.ts` does the fitting and the trips endpoint hands the client
  finished percentages, so nothing in the browser reasons about coordinates.

  Two things the fit has to settle that no artboard does. **Days in one city
  land on top of one another**, and a heap of six days is a preview of one, so
  the nodes are eased apart until 17px separates their centres: the cluster
  stays where it was and opens into a constellation. **The `DAY 3 OF 11` chip
  is all but opaque**, so a node that lands in its corner is pushed out from
  under it, down or back along the strip, whichever is the smaller lie about
  where the day is. A day hidden behind a label is a day the strip failed to
  preview.

- **Both ends of a date range are fields, and the calendar is a picker.**
  `NewTrip.dc.html` opens six months of calendar and asks for two taps on it.
  That works on an artboard whose trip starts in the month already showing;
  on a phone the range is invisible until both taps land, a mis-tap silently
  restarts it, and a trip in April means scrolling for a month that may not be
  among the six. So there are two fields saying which end is which and what has
  been chosen, and tapping one opens the same calendar on that end's month.
  One calendar serves all of it: a new trip, a trip being changed, and a stay.

- **A trip can be renamed and its dates moved** (§4d's *changing the dates
  later*, written and unbuilt). *Change trip* is the third item in the one
  dropdown. Days inside both the old range and the new one keep their rows,
  which is what keeps their stops, their names and the colours somebody chose;
  anything on a day that falls outside the new range lands in To be planned,
  because the one thing a date change must never do is throw away places
  somebody found.
