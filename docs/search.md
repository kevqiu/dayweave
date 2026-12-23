# Search

Moved from `CLAUDE.md`.

- **Search rows are 52px** with a 30px rounded icon tile, and read
  `Ramen · 4.3 · 450 m from Ohori Park` — category, rating, then distance from
  the nearest stop already on the day (else the bias anchor). A place already
  on the trip gets the `#F6EFE2` row, `Already on Sat Oct 3`. **The list shows
  five**, and a *Show N more* row under them reveals the rest; the map's
  suggestion pins follow what is showing. Google is asked for twenty, which
  costs the same request as ten.
- **A search keeps to the trip, and to the day when the day has stops.**
  This reverses the rule that used to be here, that the bias only ranks and
  never gates: on a day with something on it, "ramen" coming back with a shop
  in Tokyo or Ohio is noise, not choice. `src/lib/nearby.ts` is the rule, and
  it is two ranges:

  - **The day.** When the day being added to has located stops, a result more
    than 30 km from all of them is dropped, and the rest are ordered by the
    distance to whichever stop is nearest. An empty day — or To be planned —
    has nothing to measure from, so it keeps Google's order and can reach
    anywhere on the trip. That is where planning the Hakone day from Fukuoka
    still works.
  - **The trip.** Whatever the day, a result has to be in a country the trip
    already has a stop or a stay in, or within 500 km of one. Another city in
    Japan is a fair thing to add to a Japan trip; the same name in the USA is
    not. A trip with nothing located on it keeps everything.

  A pasted Maps link is never dropped: it is one place somebody chose. When
  everything Google found was out of range the list says so — *Nothing within
  30 km of this day's stops* — rather than *Nothing found*.
- **A Google Maps link is a search.** The artboard's *Paste a Google Maps
  link* row opened a second field for the link, a step that only existed
  because the first field did not know a link when it saw one. Now a query
  that is a Maps link (`isMapsLink`, `src/lib/maps-link.ts`, held to its
  browser copy by a test) is followed on the server, the place it names is
  looked up, and it comes back as one ordinary result row, added by the same
  plus. The row is gone, and so is the *Add as a note* row while a link is in
  the field.
- **There is no "Search anywhere", and there should not be.** The artboard
  draws one and §4b describes it, but measured against the deployed Worker it
  does the opposite of its name. Dropping `locationBias` does not search
  anywhere: Google falls back to the caller's location, which is the
  Cloudflare edge serving the request. "onsen" with it on returned San
  Francisco, Desert Hot Springs and two places in Oregon. It also bought
  nothing — "hakone teahouse", "nara park" and "tsutaya books daikanyama"
  returned identical results with and without the bias, because a name is
  specific enough on its own. The bias only orders generic queries, and
  ordering those by the day you are planning is the whole point.

- **The search view has no top bar.** `PlaceSearch.dc.html` runs the map to the
  top of the frame with the sheet over its lower 28px. The map there shows the
  trip's stops as small green pins, the bias circle dashed in terracotta, and
  the result being looked at as one bigger terracotta pin. Tapping a row looks
  at it; only the `+` adds it. **Adding closes the search**: the list comes
  back open on the day the place went to, with the new row scrolled into view.

  **The way out is a "Back to trip" button above the field, not the X the
  artboard draws inside it.** An X in a search field reads as "clear what I
  typed" as readily as "leave", and this is the one screen with no top bar to
  fall back on. It uses the same arrow and 13px label as *Back to trips* in
  `TripMenu.dc.html`. Do not put the X back. The drop writes one op: a day, and an order key between
  the two rows it landed between.
