# Map

Moved from `CLAUDE.md`.

- **The three-key map legend is gone.** `Main.dc.html` puts *today · ahead ·
  done* over the top left of the map. The ring around a pin already says done
  or not, the open day in the list beside it says which day is which, and
  three words of glossary cost more of a 375px map than they explain. The
  same chip still appears, once, to say a trip has nothing on the map yet.

- **The map's two controls do something.** The artboard draws a layers button
  and a locate button, and PLAN.md's own bug list had both of them doing
  nothing. Layers had nothing behind it — §2 turns Google's basemaps off and
  there is no second one — so the pair is now *fit the whole trip* and *where
  I am*. They are drawn **only over the real Google map**: the drawn fallback
  has no camera to move, and a control that responds to nothing is worse than
  one that is not there.

  **Where you are is a dot, and it pulses only while it is live.** A light blue
  dot (`here` in `tokens.ts`) on a cream ring, drawn as an overlay rather than
  a pin because it is not a thing on the trip. Live means `watchPosition` is
  running and its last answer was a position; then a halo swells and fades
  every three seconds (held still under reduced motion). Under it sits a faint
  circle of the accuracy the phone reports, in metres, so it scales with the
  map. When the signal is lost, the tab is hidden or the map is left, the watch
  stops or errors and the dot stays where it was last seen, grey and still — a
  pulsing dot that is not moving with you is lying. Opening a trip never
  prompts: the browser is asked only by the locate button, and after that, or
  when the site is already allowed, the map follows by itself. A refusal takes
  the dot away. Nothing is stored or sent.

  **The camera is only fitted when what it is showing changes.** It used to be
  re-fitted on every render, so ticking a stop off or saving a note threw away
  a pan. `dayFitKey()` is the token: opening another day changes it and the map
  follows, and the two controls stamp it so a camera somebody moved by hand is
  left where they put it.

- **A pin's colour is its day, not its status — and the map shows the whole
  trip.** This is a deliberate departure from PLAN.md §7, which says pin fill
  carries status and nothing else, and from `Main.dc.html`, which draws the
  open day alone and legends it *today / ahead / done*.

  The reason is that the sheet beside the map already colours each day with
  the §7 ramp, and the map was colouring the same stops by clock instead — so
  the row said one thing and its pin said another. Colour now answers "which
  day is this" in the same vocabulary on both sides of the screen. Status did
  not go away: a day gone by, or a stop ticked off, is still grey, and it is
  now grey *and* small *and* half-there rather than grey and full size.

  The whole set of rules lives in `pinLook` in `client.ts` and is tested in
  `src/worker/__tests__/pins.test.ts`, which lifts the function out of the
  client script the way `plan-client.test.ts` lifts the Plan view's
  arithmetic. In short:

  - the open day is full size and **numbered**, every other day is a mini dot
    of its own colour, and anything done — a day in the past, or a stop
    ticked off — is smaller and at 70%, unless it is the one selected. A bed is
    exempt from every part of that, size included — it is never mini;
  - selecting a stop pushes the rest of that day to 75% and every other day to
    30%, and leaves the selected pin itself at full strength — dimming the
    thing you just tapped would be an odd way to point at it;
  - the number on a pin is repeated in the row as a small outlined circle, so
    a dot and a line can be matched without counting.
  - **once anything on a day has a time, only the timed stops are numbered.**
    They are listed first, by the clock — the order the Planner draws them in
    — and the rest follow under a `NO TIME` divider, the band's own words,
    with an empty circle in the day's colour and no number. Their pins stay on
    the map, unnumbered, and the day's trail runs through the numbered stops
    only. A day with no times at all is not split: the order somebody dragged
    it into is the only route it has. `mapOrder` in `client.ts` is the rule.
  - **a stop dropped between two timed stops in the list gets a time about
    halfway** (`timeBetween` in `src/lib/plan.ts`), unless its own already
    falls between them, so it lands in the Planner where it was put rather
    than in the band. Dropped among the untimed, a time it had is cleared.

  The legend was rewritten to match, because *today / ahead / done* now
  describes a scheme the map does not use. It reads *this day · other days ·
  done*, and its first swatch takes the open day's own hue rather than naming
  a colour.

  **The drawn fallback map still shows the open day only.** Its projection is
  that day's bounding box stretched over a band of the drawing; it is truthful
  about one day's relative positions and says nothing about where the next
  city is, so putting another day through it would place those stops somewhere
  specific and wrong. The pins that are there get the same colours, sizes and
  numbers.

- **Somewhere you sleep is not a stop on the route.** A place whose category
  reads as lodging (`isAccommodation` in `src/lib/derive.ts`) is drawn as a
  solid deep-green pin with a roof in it, takes no number, and is never dimmed
  or recoloured by the day being over or by something else being selected. A
  hotel is where the day begins and ends, so it stays legible whatever else is
  going on.

  It is **derived from the category, not stored in a column**: Places gives
  `hotel`, `hostel`, `japanese inn` and the app already keeps that word. So a
  stop added before the rule existed is recognised too — and a hotel Google
  files under something else is not. The word list is deliberately narrow;
  `apartment` and `campground` are left out, being as often somewhere you are
  visiting as somewhere you are staying.

## The map

`Main.dc.html` draws the map by hand, and `src/worker/ui/map.ts` reproduces that
drawing. It is the fallback, not a placeholder: it renders the day's real
coordinates as pins in their real relative positions.

When `GOOGLE_MAPS_BROWSER_KEY` is set the screen shows the real Google map
instead, with the day's stops as the artboards' status pins. **PLAN.md §2
decided against Google tiles** — per-load cost, tiles that cannot be restyled,
and Google's furniture in a calm design — and that decision was overridden
later. Two of the three objections are answered in `gmap.ts`: the style takes
the map down to the palette in `tokens.ts`, and every default control is off so
the only furniture is ours. The cost is real and remains.

The key in the page is **never** `GOOGLE_PLACES_KEY`. A Maps JavaScript key is
public by design; the Places key is a server credential. See INFRA.md.

If the Maps script does not load within 8 seconds the drawn map comes back.
That timeout is not decoration: on a network that drops the connection
silently the script tag fires no event at all, and without it the map hangs
forever. This is an app for basements.

- **Dark theme restyles the Google map with embedded JSON styles.**
  `mapStyle(theme)` in `gmap.ts` returns the light style unchanged or a dark
  style built from `DARK_COLOR`. The page exposes both as
  `window.__MAP_STYLE__` and `window.__MAP_STYLE_DARK__`; `mapStyles()` in
  `client.ts` picks one from `data-theme`, and `window.__onThemeChange` calls
  `setOptions({ styles })` on the open map and every cached trip-card map.
  Embedded JSON `styles` work without a Map ID, so no Google Cloud change is
  needed. Cloud-based styling would need a Map ID with a dark style; the app
  does not use one. The drawn fallback map and the sign-in scene read the same
  CSS variables, and `lookPinIcon()` keeps its light cream pin.
