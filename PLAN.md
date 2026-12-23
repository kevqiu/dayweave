# Dayweave — trip map

A shared map of a trip. Stops come in from the places you already saved and the
spreadsheet you already wrote, get grouped by day, and grey out as you visit them.
Built to be used one-handed, on a phone, on hotel wifi.

Wireframes are in `design/`, and they are the specification — `CLAUDE.md` is the
law on how to read and follow them.

---

## 0. Where this is, and what to pick up next

*Last walked over the deployed Worker on 2026-09-13, at phone, tablet and desk
widths. Everything below was checked in the running app, not inferred from the
code.*

### Built and working

| | Where |
|---|---|
| Trips list — happening now, coming up, past; derived subtitles | §4d |
| Starting a trip — name, then the date range on a real calendar | §4d |
| The empty trip, with its two ways forward | §4g |
| The phone home screen — map, two-height sheet, day accordion, stops | §4c, §7 |
| Place search — Text Search, biased to the open day, KV-cached, deduped | §4b |
| Derived text everywhere — the grey line, the trip subtitle, the cities | §4c |
| The stop's actions and kebab; Navigate, Visited, notes | §4e |
| Move to day, with the BEST FIT card and a reason on every other day | §8 |
| Drag to reorder, across days, with spring-loaded opening | §4e |
| The one trip menu, and history-backed back navigation | §4h |
| The Plan view, phone and desk, with times, free slots and the tray | §4f |
| The real Google map, styled to the palette, with the drawn map as fallback | §7 |
| Optimistic writes on every edit, with a revert and a notice on failure | §2 |
| Sign in with Google — PKCE, sessions in KV, the `account` row Drive will need | §5 |
| Invites — one copyable link a trip, the card that waits on the trips list, Join | §5 |
| Who is on this trip, and membership actually enforced on every route | §5 |
| Renaming a trip and moving its dates, days reconciled rather than rebuilt | §4d |
| Naming a day, and colouring it out of a palette or a colour picker | §7 |
| Where you are sleeping — a stay over a range, and the Planner's lodging row | §5b |
| The map's two controls: fit the whole trip, and where I am | §7 |

### Next, in the order it is worth doing

1. **The Google OAuth client (INFRA.md §4).** Sign-in is built and it cannot
   work until somebody makes the client: a consent screen, and the two
   redirect URIs `<workers.dev host>/auth/google/callback` and
   `https://yvr.kocho.sh/auth/google/callback`. Until then **nobody can sign
   in**, so nobody can use the app — the screen says as much rather than
   drawing a dead button. This is at a computer, not in a session.
2. **The view-only link (§5).** `trip_share_links` is still in the schema with
   no API. It is the other half of `design/Members.dc.html` — the switch drawn
   for it now governs the invite link instead — and it is the one door that
   needs an unauthenticated read of a trip and a client that draws it with
   every edit control gone.
3. **The phone apps (§12).** Capacitor around the existing UI, iOS first.
4. **Bringing in a My Map (§3).** The KML parser is written and tested and the
   spike route works; nothing writes to `places` from it, nothing uses
   `sources`, and there is no hourly sync. `design/Import.dc.html` is drawn,
   and *Bring in a My Map* on the empty trip does nothing when tapped.
5. **Offline (§4g).** Stated as a requirement in §2 and drawn in
   `design/Offline.dc.html`; nothing is built. No service worker, no queued
   writes, no strip under the nav. The optimistic write path is the right
   shape for it, but it drops a failed write rather than holding it.
6. **Live changes (§6).** `TripRoom` is a stub Durable Object that accepts
   sockets and broadcasts. Nothing in the client opens one, so two phones on
   one trip never see each other.
7. **The wide layout (`design/Desktop.dc.html`).** The Planner grid is the only
   screen that has a desk density; the Trips list and the map still centre a
   375px frame on a 1440px window.
8. **Deleting a trip.** Renaming one and moving its dates is built — *Change
   trip* in the one dropdown — but there is still no way to delete one, and no
   artboard draws the confirmation that would need.

Infrastructure has its own backlog in **INFRA.md** — the Places key, the custom
domain, the Maps browser key, Alchemy state. One item now blocks the whole app
rather than a feature in it: **without the Google OAuth client in INFRA.md §4
there is no way to sign in**, and everything is behind signing in.

### Known bugs

1. **Tap targets are under the floor, as §11 guessed.** Measured on a 375px
   viewport: the Navigate / Visited / Add note buttons are **30px** tall and
   the search row's `+` is **32x32**. Apple asks 44 and Google 48. The
   artboards draw them at those sizes, so this is a real conflict between the
   spec and a device, and it needs settling rather than quietly rounding.
2. **Bring in a My Map is still not wired.** The map controls, invitations,
   and account menu are now functional; importing a My Map remains pending.
3. **A failed write is announced and then forgotten.** The revert is right, but
   there is no retry and nothing is queued, so an edit made on bad hotel wifi
   is simply lost. §2 promised better than this; see *Offline* above.
4. **A drag cannot be undone.** A drop commits the moment you let go, and
   §11.7 already names the fix — a toast reading *Moved to Sat Oct 3* with an
   Undo, which the op log makes cheap.

### Drawn but deliberately not built

Recorded so nobody builds them by accident: the "All stops" title on the
expanded sheet, the "Search anywhere" control, and the X inside the search
field are all **deliberate departures** with the reasoning in `CLAUDE.md`. The
Planner's travel and lodging rows and its add-a-day rails are left out because
`travel_legs` and `lodging` have no API and nothing can fill them (§5b).

Three more joined them with the invite work, all in `CLAUDE.md` too: the
**Continue with Google** button on `SignIn.dc.html`, because there is no Google
behind it and a button that says otherwise is a lie; the **Open it without an
account** line under it and the **can look, cannot change anything** wording on
the Members switch, both of which are the view-only link that is not built; and
the **email half of `Members.dc.html`** — the address field, Send invite, and
the *invited, not yet joined* list — which a copyable link replaces outright.

---

## 1. What it has to do

| | Capability | Hard part | Built |
|---|---|---|---|
| 1 | Show every stop on one full-screen map, clustered | none, solved problem | yes, less clustering |
| 2 | Pull places in from Google | saved lists have no API, so we use My Maps — §3 | parser only |
| 3 | Plan days and times as a grid | built in, replacing the spreadsheet — §4 | yes |
| 3b | Sign in, invite people to a trip | picking an auth library that runs on Workers — §5 | no |
| 3c | Search for places and add them | biasing results to the day you are planning — §4b | yes |
| 4 | Colour by progress, group by day | two encodings, one channel — §7 | yes |
| 5 | Mark visited, add notes | none | yes |
| 6 | ~~Import flights from Gmail~~ | deferred past v1 — §5b | n/a |
| 7 | Live collaboration, no refreshing | ordering conflicts on drag-reorder — §6 | stub DO only |
| 8 | Drag a stop to another day, or "move to day" with a suggestion | the suggestion needs a distance model — §8 | yes |

---

## 2. Infrastructure

Everything on Cloudflare, declared in `alchemy.run.ts`.

```
dayweave.io
   │
   ├── Worker "web"          React SPA (Vite) served from Workers Assets
   ├── Worker "api"          Hono. REST + WebSocket upgrade
   │      ├── Better Auth   Google OAuth, sessions, per-account token refresh
   │      ├── Places proxy  Autocomplete + Details, key server-side, KV-cached
   │      ├── D1             relational truth: trips, days, stops, places, members
   │      ├── DO  TripRoom   one per trip. WebSocket hibernation, op sequencing, presence
   │      ├── R2  tiles      empty — the basemap is Google's after all, see below
   │      ├── R2  uploads    Takeout CSVs, photos
   │      ├── KV  sessions   signed session lookup, OAuth state
   │      ├── Queue          import jobs
   │      └── Workflow       ImportRun — durable multi-step import, retries per place
   │
   └── Cron                  hourly — re-read the My Maps KML
```

**Why these pieces**

- **D1** for anything you query across (a day's stops, a trip's members). SQLite semantics, one
  binding, no connection pooling to think about.
- **Durable Object per trip** is the collaboration spine. It is the single writer that assigns a
  sequence number to every op, so two phones dragging the same stop get a deterministic answer.
  WebSocket hibernation means an idle trip costs nothing while staying connected.
- **Workflows** for imports specifically. An import is: fetch list → resolve 46 places → match 34
  sheet rows → write. Any step can fail on a rate limit. Workflows checkpoint each step and retry
  just that one, which a Queue consumer would have to reimplement badly.
- ~~**R2 + Protomaps** instead of Google's map tiles.~~ **Reversed, 2026-09-13, and closed.** The
  reasoning was: one `.pmtiles` file for Japan is a few hundred MB, R2 has no egress fee, MapLibre
  styles it to the warm palette, and Google tiles cost per load, cannot be restyled past their
  presets, and force Google's furniture into a calm design.

  Three things killed it. **Google's Maps Platform terms forbid showing Places content on a
  non-Google map** — the trip's pins *are* Places content, so "Protomaps underneath, Google Places
  on top" is precisely the combination the terms name, and moving the basemap would mean moving
  place search too, losing the ratings and the Japanese POI coverage that make the rows in
  `PlaceSearch.dc.html` worth having. **"A few hundred MB" was wrong**: a country extract lands in
  the low gigabytes even capped at z14. And **two of the three objections were already answered**
  without it — `gmap.ts` styles the Google map down to `tokens.ts` and turns every default control
  off, so the only furniture is ours. The per-load cost is real, remains, and is what the Dynamic
  Maps quota is for.

  So the map is Google's, the R2 bucket stays empty, and MapLibre is not a dependency. If the
  per-load cost ever bites, the decision to revisit is *both* halves at once: basemap and search.
- **Better Auth on D1** for sign-in, sessions and the Google tokens Drive will need later. See §5.
- **No Gmail and no Sheets integration in v1.** Sign-in asks for `openid email profile` only.

**Alchemy version: pinned to `0.94.0`, not `latest`.** This matters more than a pin usually does.
`npm install alchemy` resolves to `2.0.0-beta.77`, which is a different product: v2 is
Infrastructure-as-Effects, built on the Effect library, and its own README calls it alpha with
breaking changes expected. Adopting it would make Effect the paradigm for the entire codebase and
tie an MVP to an alpha IaC tool. The 0.x line is what the ecosystem guides describe, has the
`alchemy/cloudflare/vite` integration the frontend needs, and its resource names are the ones this
document assumes. Revisit when v2 is stable.

**Frontend**: React 19 + Vite + TanStack Router. Tailwind v4 with the palette as CSS variables; no
component library, the UI is small and specific. Framer Motion only for the sheet. MapLibre is off
this list with Protomaps — the map is the Maps JavaScript API, styled in `gmap.ts`. None of this is
built: the UI today is one plain script, and PLAN.md §2's framework is a later decision.

**Offline is a requirement, not a nice-to-have.** You will open this in a basement ramen shop with
no signal. Ops are written to IndexedDB first, applied optimistically, and flushed to the DO when
the socket comes back. The DO rejects or rebases anything stale and the client re-renders. This
shapes the data model below, which is why ordering is a string and not an integer.

---

## 3. Places come from Google My Maps

*Status: the KML parser is written and tested and the spike route fetches a real map. Nothing yet
writes those places into a trip, `sources` is an empty table, and there is no hourly sync. See §0.*

**Decided.** There is no API for a Google Maps *saved list* — not in Maps Platform, not in Drive,
not in People. Every route into one is either a manual export or scraping a page that will change.

So we use **Google My Maps** instead, which is a different product with a real public endpoint:

```
https://www.google.com/maps/d/kml?mid=<map id>&forcekml=1
```

That returns KML with a `<Placemark>` per pin, each carrying name, description and **coordinates**.
No Places API call, no geocoding, no name matching, no scraping, and nothing that breaks when
Google reskins the Maps front end. A cron re-reads it hourly and new pins land in **To be planned**.

What this costs you: places get collected in My Maps rather than by tapping Save in the Maps app.
Mitigations, in order of how much they help:

- **Import your existing saved list once.** Google Takeout exports a saved list as CSV, and My Maps
  imports CSV directly. One migration, then you are on My Maps for good.
- **Paste a place link** in the app any time. We resolve it with the Places API and write it straight
  to the trip, so a place found while walking around never needs My Maps at all.
- Layers in a My Map can mirror categories, which gives us `places.category` for free.

Places added by link still touch the Places API, so `places.refreshed_at` stays in the schema to
honour Google's content caching limits. KML pins do not, because we hold the coordinates ourselves.

---

## 4. The spreadsheet: replaced, not parsed

**Decided, and then cut further.** A sync means committing to parse layouts we have never seen,
forever, and a parser that is 70% right *continuously* is worse than useless. A one-time import is
safer, but "write a parser for arbitrary grid layouts" is still a vague, open-ended piece of work to
put in front of an MVP. **So there is no spreadsheet import at all.**

What survives is the part that was actually worth having. The reason to use a sheet is not the file,
it is the **grid**: days across, time down, the whole trip visible at once. That is a view.

**The Planner is that view.** Days as columns, hours as rows, stops as cards you drag between days
and times, a travel row for flights and trains, and a lodging row along the bottom where your
`House 🏠` row was. Click any empty cell and place search opens there, already scoped to that day and
that hour (§4b). Once this exists the spreadsheet has no job left, because the cells now know where
they are on Earth and who has been there.

Getting an existing trip in is manual: the To be planned sidebar fills from your My Map, and you drag
places onto days. For an 11-day trip that is one sitting, and it is the sitting where you would be
rethinking the plan anyway.

---

## 4b. Adding places from inside the app

*Status: built, and measured against the deployed Worker. Two departures from what follows are
recorded in `CLAUDE.md`: there is no "Search anywhere" (dropping the bias searches near the
Cloudflare edge, not near you), and the bias never gates a result, only ranks it.*

**Google Places API (New)**, proxied through the Worker so the key never reaches the browser.

Two calls:

- **Autocomplete (New)** as you type, then **Place Details** on the one you pick. Both share a
  **session token**, which is what makes them bill as a single session instead of per keystroke.
  One token per search, discarded when the search closes.
- **Text Search (New)** for the "search anywhere" case, where you want a list rather than a
  completion.

**Yes, the geographic snapping is a tunable parameter — two of them.** Both calls take either
`locationBias` or `locationRestriction` (one or the other, never both), each given as a circle of
centre plus radius in metres, up to 50 000 m.

- `locationBias` ranks nearby results higher but still returns distant ones.
- `locationRestriction` hard-filters everything outside the circle.

**Use bias, not restriction.** Restriction means you cannot search a Hakone teahouse while sitting in
Fukuoka, which is exactly what people do when planning. Distant results appear greyed with their
distance, as on the Add a place artboard, and "Search anywhere" drops the bias entirely.

Where the circle comes from, in order:

1. The **centroid of the open day's stops**, radius 3 km. Planning Friday in Fukuoka biases to
   Friday's stops, not to the trip.
2. That day's **lodging**, if the day has no stops yet.
3. The **nearest day** either side that does have stops, for an empty day in a new city.
4. The **map viewport**, as the last resort.

The Planner does the same from the cell you clicked, which is why the popover on the canvas reads
"near Kagoshima" for Monday even though you are looking at a Fukuoka trip.

**Cost control**: debounce at 250 ms, never fire below 3 characters, one session token per search,
and cache `query + rounded bias centre` in KV for an hour. Place IDs are stored indefinitely;
everything else on a place carries `refreshed_at`.

Places already on the trip are matched by `google_place_id` and shown as "on trip" rather than
offered a second time.

---

## 4c. Two lines of text, and only one of them is ours

A stop shows two pieces of text, and it matters that they never blur together.

**The description** is the small grey line under the name. It is **derived, never typed**: the
category from Places, then the walking time from the previous stop. `ramen · 6 min walk`.
It is generated, so it is never wrong in an interesting way, and nobody has to maintain it.

Earlier drafts had this line saying things like `hamburg steak · booked` and `sushi · reservation`.
That was wrong, and worth naming: we have no way of knowing a table is booked. Those strings were
invented. They are gone.

**The note** is written by a person. Free text, blank until someone types something, shown directly
under the description when it exists. This is where `Booked 13:15, they release the table if you are
late` lives.

**This is how a booking time gets in, and it should stay that way.** Uploading a confirmation email
is too much friction for something you already know; you are standing outside the restaurant, you
remember the time, you type six words. So the action row is **Navigate · Visited · Add note**, plus
the kebab. The button reads **Edit note** once a note exists, which is also how you can tell at a
glance whether anyone has written anything.

Nothing auto-generates a note. If the field is empty the card simply shows nothing, which is the
honest state and keeps the compact list compact.

---

## 4d. Starting a trip

**Two fields: a name and the dates.** Nothing else. No starting city, no explanation text, no second
step. The name comes first and is required, because a trip people are sharing needs something to be
called, and "October trip" is not a thing anyone says.

The screen asks in words rather than labelling fields: **"Where are we going?"** over the name, then
**"And when?"** over the calendar. Same voice as the rest of the app, and *we* rather than *you*,
because a trip is a thing people do together.

**The cities are derived, the name is not.** This is the split that matters: `trips.name` is typed
by a person and is the only name the app ever shows. The line under it on a trip card is a separate,
computed thing — the cities the trip's stops are actually in, in day order, as
`Fukuoka, Kagoshima, Hakone`.

**With no stops yet, that line is simply absent.** A brand new trip shows its dates and nothing else,
which is honest: we do not know where it goes, so we say nothing rather than guessing. Portugal on
the Trips artboard is that state.

An earlier draft had the name itself derive from the cities. That was clever and wrong: a name that
changes under you is unsettling on a trip three people are sharing, and it made the schema carry two
name columns to keep a typed name safe. One typed name and one derived subtitle is simpler and never
surprises anyone.

The city on each place is reverse-geocoded once at import and stored, not recomputed per render.

### Changing the dates later

*Not built. There is no way to rename a trip, move its dates, or delete one — the trip menu holds
Map view, Plan view and Back to trips, and nothing else. What follows is still the plan.*

Trips get extended and cut short, so this cannot live in a settings screen. The Planner has a **plus
at each end of the day grid**: one adds a day before the trip, one adds a day after, and both are a
single click that widens `trips.start_date` or `end_date` and inserts a `days` row. Removing a day
at either end is the same control in reverse, and it refuses while that day still has stops rather
than silently orphaning them.

For a trip too long to fit on screen, arrows beside the view switcher page through it a week at a
time. The grid shows which window you are on.

---

## 4e. What a stop's menu holds

The same three or four actions everywhere, split the same way on both surfaces: the things you do
constantly stay visible, and the things you do rarely go behind a kebab.

| | Phone, on the card | Planner, on click |
|---|---|---|
| visible | Navigate · Visited · Add note | — |
| in the menu | Move to date · Remove from list | Edit · Add note · Delete |

The phone needs Navigate and Visited in the open because that is the whole job while travelling. The
Planner needs neither: you are at a desk, you are not walking anywhere, and nothing is being ticked
off. So its popover is just the three edits.

Both read **Edit note** rather than Add note once a note exists, which is how you tell at a glance
whether anyone has written anything.

**Editing a time has no menu item on the phone.** It belongs on the time itself, which is already a
tap target on every row, and an earlier draft that put "Change the time" in the kebab was one item
too many for a two-item menu. This is worth confirming on a real device.

### Drag and drop

Everything draggable is draggable the same way, and the Planner artboard shows both halves at once:

- **An event already on the grid** picks up with a grip, leaves a dashed ghost in the slot it came
  from, and follows a green drop line that names the time it would land on. Dragging sideways across
  a column moves it to that day.
- **An item in To be planned** drags out of the sidebar onto any cell. Its row stays in place as a
  dashed outline until the drop lands, so the list does not jump under your hand mid-drag.

Both write the same op: a `day_id` change, an `order_key` between its new neighbours, and a
`start_time` from the row it lands on.

---

## 4f. Planning on a phone

**In v1, and built.** A seven-column grid cannot work at 375 px at any density, so the phone Plan
view is one day per screen: the time running down the side, the gaps drawn to scale, days swiped on a pill rail.
It is Direction C from the explorations page, which earns its place after all.

**The tray along the bottom is why it is worth building.** *To be planned* has no good home anywhere
else on a phone: the Today sheet is a day at a time, and the full list buries it under eleven days.
Here it sits directly under the day you are filling, ready to drag up. That is a job nothing else in
the app does.

The desktop Planner stays the grid. They are the same view at two densities, not two features.

**As built**, the grid appears from 780 px rather than the 1440 the artboard was drawn at, and deals
as many days as fit — seven at 1280 and up, fewer below, never a column under 120 px. Times are set
on the time itself, and a stop without one waits in a band under the hours instead of being given a
time nobody chose. `CLAUDE.md` holds the four judgement calls the artboards did not settle.

---

## 4g. The states that are not the happy path

Two of these were missing entirely and both would have been found late.

**An empty trip is the first screen every single user sees**, and everything else on the canvas
assumed a full one. It has no pins, no stops, and exactly two ways forward: find a place, or bring in
a My Map. The day accordion still lists every day at `0/0`, so the shape of the trip is visible
before anything is in it.

**Offline is a stated requirement with no design.** Section 2 says the app has to work in a basement
ramen shop; nothing showed what that looks like. It now does, and the rules it sets are:

- A strip under the nav says there is no connection and counts what is waiting. It is informative,
  not an error, and nothing is blocked behind it.
- A change made offline keeps its normal appearance and gains a small clock: *marked visited, will
  sync*. The change is real to you immediately.
- Something created offline is dashed until it has been shared, because the difference between "I
  added this" and "we all have this" is the thing that matters on a shared trip.
- Collaborator avatars dim, since we cannot know who is looking.
- The map still draws, from cached tiles, and says `saved map` rather than pretending to be live.

**On reconnect, last writer wins and nothing is shown.** This is a decision, not an omission. A
conflict UI for two friends editing a trip is a lot of machinery for a case that will happen rarely
and matter less than it sounds: the loser sees the winner's value arrive live, which on a shared
trip usually reads as "oh, Mika changed it" rather than as data loss. The op log in section 6 keeps
the history if we ever want to surface it.

---

## 4h. Getting around

**One menu, and it is the chevron beside the trip name.** No hamburger, no kebab in the nav bar. A
second menu next to the first is how an app ends up with two half-answers to "where is that thing".

```
Map view      ← default, ticked when current
Plan view
──────────
Back to trips
```

The same nav runs on every screen inside a trip, so the trip name is always both the title and the
way out.

**People sits next to the avatars, not in the menu.** A small add-person button at the end of the
avatar stack opens the People screen. It belongs there because that is already where the question
"who is on this trip" is being answered, and it keeps the nav to one menu rather than two.

**Sources lives in the Planner**, at the foot of the To be planned sidebar, as a row showing which
My Map is connected and when it last synced. That is the right place: the sidebar is the thing the
My Map fills, so the source of those places belongs directly under them rather than in a settings
screen two taps away. The phone Plan view carries the same control as a small button on the tray
header.

---

## 5. Auth

*Status: **built and deployed** — Google sign-in through Better Auth, sessions in KV with D1 behind
them, invites, membership and the checks that enforce it, and all three screens:
`design/SignIn.dc.html`, the invite card on `design/Trips.dc.html`, `design/Members.dc.html`. The
anonymous cookie and the `app_user` stub are both gone, avatars are real initials from a real name,
and membership is enforced rather than merely described. What is **not** here is the view-only share
link. Sign-in needs the Google OAuth client in INFRA.md item 4 to work at all.*

*This section was written for Better Auth, then a branch hand-rolled the Authorization Code flow
with PKCE in `src/lib/oauth.ts` instead, and that file is now deleted. The reason it went back is
worth recording, because it is not that the hand-rolled flow was wrong: it worked, it was tested,
and it was about 200 lines. It is that Better Auth had already landed on another branch and was
already deployed, with **both redirect URIs registered with Google**, and `src/worker/auth.ts` gets
the refresh-token handling that §9's Drive consent needs for free. Two implementations of one door
is one too many, and the one that was already serving real traffic is the one that stays.*

*Two things in this section are out of date and the code is what to read: sessions reach D1 directly
rather than through Drizzle, because Better Auth's Kysely adapter recognises a D1 binding on its own;
and the KV session store sits in front of D1 rather than replacing it, because KV is eventually
consistent and a session that misses its own write is a person bounced back to the sign-in screen.
`src/worker/auth.ts` has the reasoning.*

*One thing the invite work settled that this section did not. An invite is **a link, not an email**
— there is no email service and adding one so four friends can be told about a trip is a whole
dependency for one sentence — so there is one reusable, revocable link per trip, and following it
joins nobody: the yes is the Join button on `design/Trips.dc.html`'s card. CLAUDE.md has the detail.*

**Better Auth**, which is the right call. Alternatives considered:

| | |
|---|---|
| **Better Auth** | Runs on workerd with no Node shims, has first-class D1 support through Drizzle, and stores per-provider `access_token` and `refresh_token` with refresh handled for you. That last part is what makes Drive possible later. **Still the right answer eventually, and not what is built** — see below. |
| Auth.js (`@auth/core`) | Works on Workers with the D1 adapter, but you write invitations, roles and token refresh yourself. |
| Lucia | No longer a library. It became a learning resource, so there is nothing to install. |
| Clerk, WorkOS, Stack Auth | Hosted, good, and a third party plus a bill for a trip app for your friends. |
| Hand-rolled OAuth | About 200 lines and genuinely viable, but you own session rotation, CSRF, token refresh and invite tokens forever. **This is what is built**, at 180 lines across `src/lib/oauth.ts` and four routes. |

**Why the hand-rolled one was written, and why it lost.** Three of Better Auth's four liabilities
were already ours: invite tokens are §5's own design, the `state` parameter and the single-use PKCE
verifier are the CSRF story, and a random session token in KV is the rotation story. The fourth,
token refresh, is needed by nothing until Drive. What decided it at the time was that **Better Auth
could not be exercised from a session with no Cloudflare token and no OAuth client**, so installing
it would have meant shipping a sign-in nobody had ever run, while a flow small enough to test could
at least be tested.

That reasoning expired twice over. The credentials came back, so the door can be walked for real —
and by then Better Auth had already landed on another branch, was already **deployed**, and had
**both redirect URIs registered with Google**. Two implementations of one door is one too many, and
the one already serving real traffic is the one that stays. `src/lib/oauth.ts` is deleted; what
replaced it is `src/worker/auth.ts`, which is about forty lines of configuration and gets the
refresh-token handling Drive needs for free.

The part of the old reasoning that held up is the test. `src/worker/__tests__/invites.test.ts` still
walks the whole round trip against a stubbed Google — it stubs `oauth2.googleapis.com/token` now
instead of our own exchange, because Better Auth's Google provider reads the profile by decoding the
`id_token` rather than fetching userinfo, so one endpoint is still the whole of the stand-in.

The sign-in screen is one button and nothing else: no email form, no password, no second provider.
The button reads **"Continue with Google"** rather than "Connect with", because Google's sign-in
branding guidelines permit only a fixed set of strings and Connect is not among them. The `G` mark
in the wireframe is a placeholder; Google ships the real asset.

The screen also says, in one line, that we ask for a name and an email and nothing else. That is a
promise §5 has to keep, and it is why Drive is a separate later consent.

**Setup**: Google as the only social provider, sessions in a cookie with the lookup in KV, and the
tables in D1 alongside ours. That is what is built, including the KV part — but KV sits **in front
of** D1 rather than instead of it. Secondary storage on its own is the only store, and KV is
eventually consistent: the read immediately after a sign-in can miss the write, and a miss with
nothing behind it is a person bounced back to this screen for a minute. `storeSessionInDatabase`
puts the row in D1 as well, so KV saves the read it can and never costs a session.

`user`, `session`, `account` and `verification` are Better Auth's own tables, created by migration
0003 from its generated SQL. The two stand-ins that came before — `app_user` and a hand-written
`account` — are gone.

**A browser that made trips before there was a door keeps them.** The Google sign-in adopts the id
in the old `yvr_dev_uid` cookie, on the way out of the callback rather than on the next API call: if
it waited, a browser could sign in, stop, and a second Google account waving the same cookie would
take those trips. A cookie anybody can write may add trips to a session that already exists and must
never open one.

**There are no roles.** Inviting someone to a trip means you want them editing it, so membership
itself is the permission: if you are in `trip_members`, you can change anything — and as of the
invite work every route actually checks, rather than the rule living only in this paragraph. Better Auth's
organization plugin is not used either, since a trip is not an org. This can grow a role column
later without moving any data.

`trips.owner_id` survives as a record of who started the trip, not as a permission. The one thing it
should gate eventually is deleting the whole trip.

**Invites are a link you copy, not an email.** This is a change from what this section used to say,
and the reason is plain: sending an email needs an email service, and adding one so that four
friends can be told about a trip is a whole dependency, a domain to verify and a deliverability
problem, in service of one sentence. A link costs nothing and arrives by whatever people already use
to talk to each other, which for a trip is a group chat rather than an inbox.

What follows from that:

- **One reusable link per trip**, not one per person. There is no address to remember, so there is
  nothing to make it personal, and a trip is invited to as a group.
- **It still does not expire**, for the reason this section always gave: an invite to a trip in
  eight months is a normal thing to send. **Revoking is explicit** and it is the off half of the one
  switch on `design/Members.dc.html`.
- **The token is stored, not hashed.** §9 wrote `token_hash`, and a link you cannot copy a second
  time is not a link you can hand to two people. Hashing bought little here in any case: the token
  grants exactly what reading the same database already gives.
- **Following a link joins nobody.** `/i/<token>` puts the invite in the visitor's session and hands
  them the app. Being put on a trip by clicking a URL, before you have seen what it is, is not an
  invitation. The yes is the **Join** button on the card, and the invite survives signing in so that
  someone with no account can follow the link, arrive, sign in, and still be holding it.
- **Accepted is `trip_members`**, not a column on the invite. One link, many people, and joining
  twice joins you once.

**The view-only link is not a role.** It is an unauthenticated read of one trip, for someone who
should not have to make an account to look at the map. It never writes.

### Drive

Worth being straight about: **now that the spreadsheet import is cut, nothing in the MVP needs
Drive.** Its first real job is attaching files to a stop — a reservation PDF, a scanned rail pass,
photos — and that is post-MVP.

What we do build now is the plumbing, because retrofitting it is unpleasant:

- **Incremental authorisation.** Sign-in asks for `openid email profile` and nothing else. Drive is a
  second consent, requested the first time you attach something. A sign-in screen that asks for your
  Drive is how you lose users at the first screen.
- **Scope choice: `drive.file`.** It only ever sees files the app created or that you explicitly hand
  over through the Google Picker. It is a non-sensitive scope, so it needs no verification project.
  `drive.readonly` would see your whole Drive and is a sensitive scope with a review attached.
- Better Auth keeps the refresh token, so a Drive call months later does not bounce you through
  consent again.

---

## 5b. Flights and hotels

*Status: hotels are built. A stay is a name, an optional place, and a range of dates; it is added
from the Accommodations tab of the sheet and drawn as one bar across the Planner's lodging row,
with the day of a changeover split in half between the two. Flights and trains are not built —
`travel_legs` still has no API — and the paragraphs below are about them.*

Added by hand for now. The Planner's travel row is where they go: a plane and a train icon per day,
sitting above the lodging row, so "Shinkansen at 11:00" is visible without eating a grid cell.

Recorded for later, because the obvious path is the wrong one. Gmail's `gmail.readonly` is a
**restricted scope**: shipping it to anyone but yourself requires Google app verification plus an
independent CASA security assessment, which is a multi-week project with an annual fee.

When we come back to it, the answer is almost certainly **Cloudflare Email Routing**:
`trips@yvr.kocho.sh`, a Gmail filter that forwards confirmations there, and an Email Worker that
parses them. No OAuth, no verification, no standing access to anyone's inbox, and it works for
everyone on the trip regardless of their mail provider.

---

## 6. Realtime

*Status: `TripRoom` exists as a stub that accepts sockets, broadcasts, and hibernates. Nothing in
the client opens one, and no op is written or replayed. Two phones on one trip do not see each
other; a change lands after the other side re-reads the trip. The op log below is also what an undo
and an offline queue would be built on, so it is worth more than live cursors.*

`TripRoom` Durable Object per trip.

- Client connects over WebSocket, gets a snapshot plus the current sequence number.
- Every change is an **op**: `{type, entity, id, patch, actorId, clientSeq}`.
- The DO checks the actor is a member, assigns `seq`, writes to D1, broadcasts.
- Clients apply optimistically, then reconcile against the authoritative op.
- Conflict rule is per field, last writer wins, **except ordering**.

**Ordering uses fractional indexing.** `stops.order_key` is a string like `a0`, `a1`, `a0V`. To drop
a stop between two others you generate a key between their keys. Two people reordering at once
produce different keys rather than fighting over the same integer, and nothing has to be renumbered.
This is also what makes offline reorder work.

**Presence is out of the MVP.** Live cursors on a shared map look impressive and are a lot of work
for something two people planning a trip will rarely see at the same moment. What ships instead is
the cheap 90%: changes arrive live, and a stop shows who added it. When presence does come, it lives
only in DO memory and is never persisted.

---

## 7. Colour

You asked for two things that want the same channel:

1. Days as colour groups, so clusters read as "this is the Kagoshima day".
2. Green today / yellow ahead / grey visited or past.

With 11 days, doing both on the pin fill gives 11 hues and the progress reading disappears.

**What the wireframes do**: pin fill carries status only — soft green, soft yellow, grey. The day's
own hue appears as a small dot next to its header in the list, and on the thin route thread on the
map. Opening a day's accordion dims every other day's pins, which is what actually makes a day's
cluster readable — dimming, not hue.

*Built differently, 2026-09-13, deliberately.* **Pin fill carries the day**, and the map shows every
day of the trip rather than the open one alone. The paragraph above is still right that eleven hues
at once destroys the progress reading — which is why the size and the dimming it identifies are
doing that work instead: the open day is full size and numbered, every other day is a mini dot, and
grey still means done. What it got wrong is that the pin and the row beside it were then answering
different questions in the same channel, one by clock and one by day. Two things are exempt: a stop
ticked off or a day gone by is grey, and somewhere you sleep is a solid green pin with a roof that
never dims. CLAUDE.md has the full set of rules; `src/worker/__tests__/pins.test.ts` enforces them.

**Decided.** The alternative — hue = day, status as fill style — makes multi-day clusters legible
at a glance but makes "what have I done today" harder, and today is what you look at while
travelling.

**Day hues were a ramp, and are now a palette of eight.** The ramp ran deep green to pale yellow
through olive and orange, on the reasoning that a trip is a sequence and the colour should encode
one. That reasoning was sound and the result was not: a ramp has a single axis, and past about day
six the step between two days is smaller than the eye separates, so half of a long trip came out
the same olive. Eight colours as far apart on the wheel as this palette's register allows tell
eleven days apart; a ramp of eleven does not. Beyond eight, a golden-angle step keeps picking hues
far from the ones already used.

The first colour is still `#3F6B4A`, the green every artboard draws on day one and on the today
pin, so nothing in the drawn screens moved.

**And a day's colour belongs to whoever is planning the trip.** Every day header carries a pencil
that opens a name field and the ten swatches — the eight, white, and a colour input for anything
else. Which is the honest answer to the thing the ramp was reaching for: the app cannot know that
three of these days are the Kagoshima days and one is the day everything goes wrong, and the person
holding the phone can.

People get their own small palette that is deliberately outside the day colours, so an avatar never
reads as a day.

Palette, warm and low-saturation throughout:

```
paper    #FBF6EE     ink      #33302B     line     #E9DFCE
surface  #FFFCF6     ink-2    #8C8479     surface-2 #F6EFE2
today    #6F9A6B on #E4EEE1        ahead  #E0B355 on #F8EECF
done     #BDB4A7 on #EFE9DF
days     #3F6B4A #2F7D86 #3F6BA6 #6A5FA6 #9C5E8E #C4826A #C0913C #7E8C42   then a golden-angle step
avatars  #C4826A #6E8CA8 #8A83AE #A87A93        (people, deliberately off the day colours)
```

**The phone target is 375 x 667, not 390 x 844.** The earlier drafts were drawn at the size of a
large phone with no browser chrome, which is a viewport almost nobody has. A small phone is 375 wide,
and once the browser's address bar and toolbar are taken off, 667 is a generous estimate of what is
left. Designing at 844 quietly buys 177 px of list that does not exist, and the first real device
test is where you find out.

What that cost, in the density pass: nav bars 60 to 50, day headers 46 to 40, stop rows 48 to 42,
action buttons 36 to 30, primary buttons 50 to 44.

Type: **Newsreader** for headings, a warm literary serif. **Figtree** for UI, rounded and friendly
without being cute. Both from Google Fonts, both with real fallback stacks.

---

## 8. "Move to day" suggestion

When you tap Move to day, the sheet proposes one. The ranking is deliberately simple and explainable,
because a suggestion you cannot understand is worse than no suggestion:

1. Drop days in a different city, unless nothing else scores.
2. For each remaining day, find the insertion point that adds the least walking, using straight-line
   distance between the stop and its would-be neighbours.
3. Penalise days that are already full, and days where the stop's opening hours do not fit.
4. Show the reason in words: *"after Menya Ishii, before the Ainoshima ferry. 400 m away, adds 5 min."*

No routing API call at suggest time. Straight-line distance is close enough to rank, and we only
spend a Directions call if you ask for the real walking time.

---

## 9. Data model

D1, SQLite. Abbreviated; timestamps and audit columns omitted.

```sql
-- Better Auth owns these four. All of them are built, by migration 0003, from
--   its own generated SQL — camelCase and `date` columns included. Regenerate
--   rather than edit (§5)
user             id, email, name, emailVerified, image
                 -- filled from Google's id token. usersById is the only place
                 --   this app reads it; everywhere else a person is an id
session          id, userId, token, expiresAt, ipAddress, userAgent
                 -- a row here AND an entry in KV. KV is the cache in front, so
                 --   a read that misses its own write still finds a session
account          id, userId, providerId, accountId,
                 accessToken, refreshToken, idToken, scope, expiresAt
                 -- accountId is Google's `sub`
                 -- account.scope is how we know whether Drive was ever granted (§5)
verification     id, identifier, value, expiresAt
                 -- Better Auth's, and it uses it: the OAuth state in flight

-- ours
trips            id, name, slug, start_date, end_date, timezone, owner_id, cover_color
                 -- name is required and typed by a person. the cities under it on a trip card
                 --   are derived from places.city at read time, and absent when there are none
trip_members     trip_id, user_id, joined_at
                 -- membership IS the permission. no role column in v1
trip_invites     id, trip_id, token, invited_by, created_at, revoked_at
                 -- one live link per trip, reusable. no expiry, revoking is explicit
                 -- no email and no accepted_at: the link is copied rather than sent,
                 --   and who accepted it is trip_members (§5)
trip_share_links id, trip_id, token_hash, revoked_at
                 -- read-only, unauthenticated. not a role, a separate door

days             id, trip_id, date, label, place_label, hue
                 -- place_label is "Fukuoka" or "Fukuoka -> Kagoshima", set by hand in the Planner

places           id, trip_id, google_place_id, name, name_local, lat, lng,
                 address, city, country_code, category, maps_url, source, refreshed_at
                 -- city and country_code are reverse-geocoded once at import. city is what
                 --   the subtitle on a trip card is built from
                 -- the geographic thing, deduped per trip by google_place_id
                 -- source: my_map | search | link
                 -- refreshed_at drives the Places content refresh. KML pins never need it

stops            id, trip_id, day_id, place_id, title, note,
                 start_time, end_time, order_key, status, visited_at, visited_by,
                 created_by, deleted_at
                 -- day_id NULL  => the To be planned bucket, the sidebar
                 -- place_id NULL => a note with no pin
                 -- created_by is the avatar on the card
                 -- order_key is a fractional index string, see §6
                 -- status: planned | visited | skipped

travel_legs      id, trip_id, day_id, mode, carrier, code, depart_at, arrive_at,
                 from_place_id, to_place_id, note
                 -- mode: plane | train | ferry | bus | car. the Planner travel row
lodging          id, trip_id, place_id, name, check_in, check_out, note
                 -- spans nights, so it is a date range rather than one day

attachments      id, trip_id, stop_id, kind, r2_key, drive_file_id, name, size
                 -- post-MVP. drive_file_id is why §5 plumbs drive.file now

sources          id, trip_id, kind, config, last_synced_at, cursor, status
                 -- kind: google_my_map | manual
import_runs      id, source_id, workflow_id, status, stats, started_at, finished_at

ops              id, trip_id, seq, actor_id, entity_type, entity_id, patch
                 -- append-only. replay for offline clients, and an undo history for free
```

Presence is DO memory. Tiles are R2 objects. Nothing else is stateful.

**Deletion is soft** (`deleted_at`). Someone removing a stop on a shared trip while another person is
offline editing it needs to be undoable.

**The To be planned sidebar is not a separate table.** It is `stops WHERE day_id IS NULL`, which is
what makes dragging onto a day a single field update and keeps drag-back-off free.

## 10. Decisions made

| | | |
|---|---|---|
| Places in | **Google My Maps**, KML endpoint, hourly sync | §3 |
| Spreadsheet | **Replaced** by the Planner grid. No import, no export in v1 | §4 |
| Place search | **Places API (New)**, `locationBias` circle centred on the open day | §4b |
| Stop text | Description derived, note typed. Bookings are notes, not imports | §4c |
| Mobile planner | **In v1.** One day per screen, with the To be planned tray | §4f |
| Navigation | One dropdown on the trip name. Invite with the avatars, Sources in the Planner | §4h |
| Conflicts | Last writer wins, silently. Deliberate for v1 | §4g |
| Stop actions | Navigate, Visited, note on the phone. Edit, note, delete in the Planner | §4e |
| Trip name | Typed and required. Cities under it are derived, and hidden when empty | §4d |
| Auth | **Google only, no roles, invites never expire.** Hand-rolled OAuth rather than Better Auth, with the reasoning in §5 | §5 |
| Invites | **A link you copy**, one a trip, revocable. No email service | §5 |
| Drive | Plumbed but unused in v1. `drive.file`, asked incrementally | §5 |
| Flights | **Out of v1.** Hand-entered in the Planner travel row | §5b |
| Colour | **Status on the pins**, day as a dot in its own colour | §7 |
| Presence | Live cursors **out of v1**. Live changes stay in | §6 |

## 11. Still open

*Three of these were answered by walking the deployed app on 2026-09-13; the
answers are folded in below and the live ones are listed in §0.*

1. **Naming the sidebar.** You suggested Planned or Scheduled. I used **Planned**, because the list
   holds places that are *not* on a day yet, so Scheduled would say the opposite of what it means.
   Shortlist and Ideas both work too. Easy to change.
2. **Trip scale** — is 11 days and ~50 stops the shape, or should this hold a 30-day trip with 300?
   It changes the Planner's column widths and forces horizontal paging, not the schema.
3. ~~**Times** — many stops will have none. End of the day, or hold a position in the order anyway?~~
   **Settled by the Plan view.** A stop keeps its place in the day's order whether or not it has a
   time; the phone's time gutter simply shows a plus where there is none, and the Planner's grid
   holds untimed stops in a band under the hours until someone drags one on to a time. Nothing is
   pushed to the end of the day, and no time is invented.
4. **Visited** — per person or per trip? If Mika eats the ramen and you do not, is it visited?
5. **Tap targets on the phone.** Now measured rather than guessed: the action buttons are **30 px**
   tall and the search row's add button is **32 x 32**, against Apple's 44 and Google's 48. The
   artboards draw them at those sizes, so this is the spec and a real device disagreeing, and it
   wants a decision — grow them and depart from the artboards, or keep them and extend the hit area
   invisibly the way the sheet handle already does.
6. ~~**Which timezone is "today"?**~~ **Settled: the device's.** The phone is in the country you are
   standing in, so its date is the one that matters. The client sends it with every call and the
   Worker falls back to UTC. `trips.timezone` is still read by nothing.
7. **Undoing a drag.** There is no rearrange mode and so no Done button, which means a drop is
   committed the moment you let go. Still true of the sheet, and now of the Planner grid too. On a live shared list that wants an undo, most likely a toast
   reading "Moved to Sat Oct 3" with an Undo action. The op log in section 6 already makes this
   cheap, but nothing in the wireframes shows it yet.
8. **Getting data out.** CSV export is cut from v1. Worth adding back before anyone trusts this with
   a trip they cannot afford to lose, since there is no longer a spreadsheet holding a second copy.

## 12. Phone apps

*Decided 2026-12-22. Only the first piece below is built.*

**Capacitor, not a rewrite.** The phone UI already exists: the app bundles the page the Worker
serves and adds a little native code around it. iOS ships first. Android builds from the same
commit from the start, so iOS-only assumptions cannot creep in, and is released after iOS is
approved. React Native or Swift is reconsidered only if the prototype feels wrong in the hand.

**The prototype is a gate.** On a real iPhone, installed from Xcode: the map loads, dragging and
the sheet feel right, Google sign-in completes. The map is the known risk, because its key is
restricted by website and the app's pages are not served over `https`. If only the map fails, keep
Capacitor and put Google's native map underneath.

| | Decision |
|---|---|
| App ID | `io.dayweave.app` on both stores. Permanent once published |
| Domain | `dayweave.io`. `yvr.kocho.sh` is removed with no redirect, so its old invite links no longer work |
| Store listing | Free, all countries, individual Apple account, contact `support@dayweave.io` |
| Devices | iPhone, iPhone Duo and iPad, portrait and landscape |
| Planner | In the app as well as on the web, Smart Plan included |
| Today | The device's own date, sent with every call |
| Tap targets | Invisible hit areas where there is room. Nothing is redrawn |
| Sign-in | Google and Apple, on the web and in the app |
| Two sign-ins, one person | Settings connects a second one. If it already has an account, offer to merge: sign in to both, see which trips move, confirm. No undo |
| Deleting an account | In Settings. Lists what goes and who inherits what, shows the account's email, and asks for it to be typed. Immediate, no undo |
| Trips of a deleted owner | Shared: to the member who joined next earliest. Solo: deleted. Their stops on other trips stay, under an anonymous avatar |
| Offline | Trips already opened can be read, app only. Signing out erases them. Edits still need signal |
| Search limits | 50 a person and 300 in all each day, plus a cap in Google. Check the price before setting them |
| Screens with no artboard | Built in the existing style, approved from screenshots |

**Wide layouts, web and app alike.** From about 640px across, whatever the height, the Planner
shows several days with **To be planned open beside them**; when room is short, a day goes before
the tray does. The map on a sideways phone takes the desk's arrangement: days on the left, map on
the right, a selected stop's details over the map.

**Keeping them the same.** One client, one commit, one version tag. Every difference goes through
one `isNativeApp` check in one file, and the UI tests run a second time with it on. The API only
adds things while a released app still uses the old shape; the app sends its version, and the
server can answer "update required". No live JavaScript updates in v1.

**The order**, one pull request each:

1. "Today" follows the device
2. The move to `dayweave.io`
3. Account deletion and the privacy page
4. App sign-in, the iPhone prototype, and the Android build
5. Sign in with Apple, connecting and merging accounts
6. Landscape, iPad and Duo layouts
7. Offline reading, invite links that open the app, the version check, search limits
8. Store submission
