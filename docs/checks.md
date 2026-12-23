# Checks

Moved from `CLAUDE.md`.

## Checks

`npm test`, then `npm run typecheck`, then `npm run deploy`. Verify a UI change
against the deployed Worker and look at it, rather than trusting the tests.

**When there is no Cloudflare token on the environment there is no deploy**, and
a session can still run the thing: `src/worker/__tests__/invites.test.ts` stands
the real Worker up over `node:sqlite` with the actual migrations applied and
drives it through HTTP, Google sign-in included — the only call the flow makes
to Google is the code-for-tokens exchange, so stubbing that one `fetch` is the
whole of the stand-in. The D1 and KV bindings it shims are forty lines between
them, and the same shims behind an `http.createServer` will serve the app on
localhost for a real browser to open. That is not a substitute for looking at
the deployed Worker — it has no Places key and no Maps key — but it is the
difference between checking a route and guessing at one.
