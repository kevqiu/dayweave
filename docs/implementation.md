# Where it is implemented

Moved from `CLAUDE.md`.

## Where it is implemented

- `src/worker/ui/` — `tokens.ts` the light and dark palettes, the CSS variable
  map, the theme boot script and the day ramp, `icons.ts` the SVGs,
  `styles.ts` the stylesheet, `map.ts` the drawn map, `client.ts` the browser
  app, `page.ts` the document. No framework yet; PLAN.md §2 describes a React
  app that does not exist. `page.ts` and `privacy.ts` run `themeBootScript()`
  before `<style>`, and `styles.ts` starts with `themeCss()`. The client's
  `themeColor`, `dayInk`, `themePreference`, `chooseTheme` and `mapStyles`
  helpers are guarded so the lifted-function tests keep working, and
  `start()` calls `window.__applyTheme()` once the app is running.

  **`client.ts` is one big `String.raw` template, so it must contain no
  backticks at all** — comments included. Use `"a" + b` rather than a template
  literal, and write `design/Main.dc.html` in a comment without quoting it.

  **`styles.ts` is the same trap wearing a different coat.** It returns one
  template literal, so a backtick in a comment *inside* the function ends the
  stylesheet there. `tsc --noEmit` does not mind — the wreckage parses — so
  typecheck passes and the deploy is what fails, with esbuild pointing at a
  line. `npm test` does catch it, which is the argument for running the
  checks in the order the last section of this file gives them.

- `src/worker/auth.ts` — Better Auth, and the only place that decides who
  someone is. PLAN.md §5.
- `src/worker/index.ts` — Hono routes.
- `src/worker/store.ts` — D1 reads and writes.
- `src/lib/` — pure, tested logic: Places client, bias circle, derived text,
  order keys, the Plan view's geometry, the trip card's nodes, KML.

## Painting after the render, not during it

## Painting after the render, not during it

Three things measure the DOM: the lifted drag card, the search map layer, and
the Google map's fit. All three run **after** `render()` has assembled the
frame, never while it is being built — the element they measure against does
not exist yet during the build. The search circle was positioned against a
667px map instead of the 138px the sheet leaves, and landed behind the sheet.
