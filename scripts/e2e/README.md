# Browser test platform

Runs the real Dayweave Worker in workerd (through miniflare) on `127.0.0.1`
with local D1, KV, R2 and the Durable Object, applies every migration in
`db/migrations`, signs in through the Worker's own **Continue locally** route,
seeds trips through the HTTP routes, and drives Playwright's Chromium at
`1440x900` and `390x844`.

Nothing here touches the live account or the internet. The Worker's outbound
edge stubs Google's token endpoint, Places and Open-Meteo and refuses every
other host. The browser aborts every outside request except Google Fonts.

## Commands

```sh
npx playwright install chromium   # once, or --with-deps chromium on Linux
npm run test:e2e                  # fresh database, both sizes, screenshots
npm run serve:test                # standing server on http://127.0.0.1:8791
```

`serve:test` accepts `--port`, `--data <dir>`, `--no-seed` and `--now <iso>`.
It seeds an empty database once and stops on Ctrl+C or a line `stop` on stdin.
Open the printed URL and press **Continue locally**.

Screenshots from `test:e2e` land in `scripts/e2e/screenshots/` (gitignored).
Set `E2E_SHOTS` to write them elsewhere and `E2E_VERBOSE=1` to print outbound
stub calls and blocked browser requests.

## Fixed clock

`test:e2e` pins the calendar to `E2E_NOW` (default `2026-06-15T12:00:00Z`) in
both the Worker and the browser, so the seeded "happening now" trip and the
screenshots do not change when a run crosses midnight UTC. Relative time still
advances. `serve:test` uses the real clock unless `--now` is passed.

## What is seeded

All dates are relative to the captured day:

- **Kyushu, slowly** — seven days in progress, today is day 3. Two members,
  located stops, times, notes, opening hours, a manual note, a named day and
  two stays.
- **Lisbon in spring** — upcoming, with three stops.
- **Kyoto in autumn** — past, with three visited stops.
- **Seoul with friends** — Mika's upcoming trip, with a pending invite for the
  local user.

The second person signs in through the real Better Auth Google flow with only
the token endpoint stubbed.

## Limits

- The map is the drawn fallback: there is no Google Maps browser key and
  `maps.googleapis.com` is blocked.
- Google sign-in, Places and weather are fixtures, not real responses.
- Local D1, KV and Durable Objects are real workerd implementations, but not
  Cloudflare's network, replication or latency.
- Google Fonts is the one outside host the browser may reach; block it too if
  a run must be completely offline.
