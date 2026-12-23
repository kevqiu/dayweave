# Deploy runbook

## How a deploy works

A push to `main` runs `.github/workflows/deploy.yml`: `npm ci`, `npm test`,
`npm run typecheck`, then `npm run deploy`. The workflow only runs on `main`
(a manual `workflow_dispatch` from another branch is skipped) and uses the
`production` environment. The concurrency group `deploy-dev` queues runs
without cancelling one already updating the shared Alchemy state.

`scripts/deploy.mjs`:

- loads `.env` when present and requires all nine variables
  (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `ALCHEMY_PASSWORD`,
  `ALCHEMY_STATE_TOKEN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
  `GOOGLE_PLACES_KEY`, `GOOGLE_MAPS_BROWSER_KEY`, `BETTER_AUTH_SECRET`);
- refuses a dirty checkout and pins the current `HEAD` as `DEPLOY_COMMIT`;
- deploys stage `dev` with Alchemy, which applies any new D1 migrations in
  `db/migrations/`;
- verifies three origins (`https://yvr-kocho-sh-api-dev.yvr-kocho.workers.dev`,
  `https://yvr.kocho.sh` and `https://dayweave.io`): `/version` must report the commit, and the
  homepage must return 200 with the matching `X-Deploy-Commit` header and a
  nonempty browser Maps key. Both checks retry before failing (`/version` on
  `dayweave.io` for up to 8 minutes, for a new certificate), and the page error names the status, header value and
  whether the maps key was present.

The nine variables must also exist as GitHub Actions repository secrets (or
environment secrets on `production`). Reuse the existing `ALCHEMY_PASSWORD`,
`ALCHEMY_STATE_TOKEN` and `BETTER_AUTH_SECRET`; changing them breaks the
state store or signs everyone out. See `ENVIRONMENT.md` and `INFRA.md`.

## Rolling back

Two ways, both safe:

1. **Revert on `main`.** `git revert <bad-commit>` and push to `main`. The
   deploy workflow runs and ships the previous code. This is the normal path
   and leaves a clear history.
2. **Deploy the previous commit by hand.** From a clean checkout of the
   previous commit, run `npm run deploy` with the nine variables in `.env`.
   The script refuses uncommitted changes, so stash or use a fresh worktree.

Neither rollback undoes database migrations. See below.

## Migrations and live data

Alchemy applies pending SQL files in `db/migrations/` to the live D1 database
during a deploy. They run against real data and are not reversible: a code
revert or a redeploy of an older commit does **not** undo a migration that
already ran. Before shipping a migration that drops or reshapes a column or
table, take a backup (`wrangler d1 export` or the Cloudflare dashboard) and
write the rollback as a forward migration rather than relying on a revert.

## Keys and redirect URIs outside the repo

Two Google credentials live in the Google Cloud console and are not in the
repo:

- **`GOOGLE_PLACES_KEY`** — server key, restricted by API to Places. Used by
  the Worker for place search.
- **`GOOGLE_MAPS_BROWSER_KEY`** — browser key, restricted by HTTP referrer to
  `dayweave.io/*`, `yvr-kocho-sh-api-dev.yvr-kocho.workers.dev/*` and
  `yvr.kocho.sh/*`. It is
  embedded in the served page. Never share it with `GOOGLE_PLACES_KEY`.

The OAuth web client's registered redirect URI is:

```
https://dayweave.io/api/auth/callback/google
```

Sign-in therefore fails on `yvr.kocho.sh` and workers.dev.

They depend on Better Auth's `basePath` (`/api/auth` in `src/worker/auth.ts`).
Changing `basePath` or adding a hostname means updating these URIs in the
Google console, or sign-in breaks in production with no test failing.
