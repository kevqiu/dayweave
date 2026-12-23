# Working on this repo

Dayweave is a shared map of a trip: stops come in from the places you already
saved and the spreadsheet you already wrote, get grouped by day, and grey out as
you visit them. Built to be used one-handed, on a phone, on hotel wifi.

Read `PLAN.md` for what the product is and why each decision went the way it
did. Read `ENVIRONMENT.md` before trying to deploy, and `INFRA.md` for the
state of the live account — every item in it is closed bar two Google quotas.
This file is the map; the detailed rules live in `docs/`.

## Non-negotiables

- **The design in `design/` is the specification for the UI, and the UI is
  expected to match it 1:1.** `design/*.dc.html` are not mockups to be loosely
  inspired by. Every colour, size, weight, radius and gap in them is a
  decision. When you build or change a screen, open the matching artboard and
  copy the values out of it. Do not invent a palette, do not round 13.5px to
  14px, and do not substitute a component library.
- **Read the artboard before building a screen.** `design/canvas.json` maps
  each artboard to its screen; several artboards are `Main.dc.html` with one
  state changed, and the `<script data-dc-script>` block is the interaction
  spec. See `docs/artboards.md`.
- **Tokens live in `src/worker/ui/tokens.ts`.** Change them there and nowhere
  else. See `docs/design-tokens.md`.
- **Nothing is a placeholder.** Where the app does not know something, leave it
  out rather than filling it with a dash. See `docs/artboards.md`.
- **No framework.** `src/worker/ui/` is plain TypeScript and `String.raw`
  templates; PLAN.md §2 describes a React app that does not exist. See
  `docs/implementation.md`.

## Where the rules live

| Area | File |
| --- | --- |
| Artboards, how to read them, the artboard table, nothing-is-a-placeholder | `docs/artboards.md` |
| Tokens: frame, type, surfaces, ink, lines, accent, avatars, status, day colours | `docs/design-tokens.md` |
| Stops: note scroll, derived second line, stops with no place | `docs/stops.md` |
| Trips: card subtitle, map strip nodes, date range picker, rename/move dates | `docs/trips.md` |
| Days: naming and colouring a day, opening on today | `docs/days.md` |
| Weather: the day-header chip, Open-Meteo, caching, failure | `docs/weather.md` |
| Phone: row swipe, back navigation | `docs/mobile.md` |
| Bottom sheet: two tabs, two heights, handle, third height | `docs/sheet.md` |
| Map: legend, controls, location dot, camera fit, pin colour, accommodation, fallback/Google map | `docs/map.md` |
| Search: rows, trip/day range, Maps links, no Search anywhere, search view | `docs/search.md` |
| Planner: Move to day, Plan view grid, phone column, To be planned drawer, lodging, untimed band, Smart Plan, time editing | `docs/planner.md` |
| Opening hours: flag, bar, fix notice, drag hatching, regular hours only | `docs/hours.md` |
| Drag and drop: ghost, autoscroll, spring-open, hit-testing, overlay zones | `docs/drag-and-drop.md` |
| Desktop: wide layout, Desktop.dc.html, Planner columns, single-column screens | `docs/desktop.md` |
| Auth: sign-in screen, Google button, Better Auth, tables, basePath, signed-out route | `docs/auth.md` |
| Invites and membership: invite link, following a link, membership enforcement | `docs/invites.md` |
| Settings: 12/24-hour clock | `docs/settings.md` |
| Implementation map, backtick traps, painting after render | `docs/implementation.md` |
| Optimistic writes, refresh, provisional ids, failure notices | `docs/writes.md` |
| Checks and the local Worker stand-in | `docs/checks.md` |
| Deploy: how a release works, rollback, migrations, external keys | `docs/deploy.md` |

## Working rules

- `src/worker/ui/client.ts` is one big `String.raw` template, so it must contain
  no backticks at all — comments included. `styles.ts` is the same trap: a
  backtick in a comment inside the function ends the stylesheet, and
  `tsc --noEmit` does not catch it. See `docs/implementation.md`.
- Writes are optimistic; the re-read is made once by the last write to land.
  See `docs/writes.md`.
- Every screen and sheet pushes a history entry; `popstate` is the only thing
  that closes a layer. See `docs/mobile.md`.
- Measure the DOM after `render()`, never during it. See
  `docs/implementation.md`.
- Do not edit Better Auth's tables by hand; regenerate. `basePath` is
  `/api/auth` and is a deployment fact. See `docs/auth.md`.
- Do not add the sheet's "All stops" title, the search X, or the sign-in
  view-only line back. See the area docs.

## Proving work

- Run `npm test`, then `npm run typecheck` (and `npm run deploy` when you have
  a Cloudflare token). Paste the output in your report; do not claim a check
  you did not run.
- For any UI change, take screenshots at **1440x900** and **390x844** and look
  at them. Verify against the deployed Worker when one is available; the local
  Worker stand-in in `docs/checks.md` is not a substitute for looking.
- Reproduce a bug before fixing it, and show the reproduction.
- Say plainly what was not checked.
