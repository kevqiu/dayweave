# Deploy runbook

## How a deploy works

A push to `main` runs `.github/workflows/deploy.yml`: `npm ci`, `npm test`,
`npm run typecheck`, then `npm run deploy`. The workflow only runs on `main`
(a manual `workflow_dispatch` from another branch is skipped) and uses the
`production` environment. The concurrency group `deploy-dev` queues runs
without cancelling one already updating the shared Alchemy state.

`npm run deploy` is `scripts/deploy.mjs dev`: stage `dev` is production. The
script and `alchemy.run.ts` both refuse a missing or unknown stage, so
`alchemy deploy` or `alchemy destroy` by hand needs `--stage dev` or
`--stage staging`. Never rename the app (`yvr-kocho-sh`) or stage `dev`: the
live database is named after them.

`scripts/deploy.mjs dev`:

- loads `.env` when present and requires all nine variables
  (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `ALCHEMY_PASSWORD`,
  `ALCHEMY_STATE_TOKEN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
  `GOOGLE_PLACES_KEY`, `GOOGLE_MAPS_BROWSER_KEY`, `BETTER_AUTH_SECRET`);
- refuses a dirty checkout and pins the current `HEAD` as `DEPLOY_COMMIT`;
- deploys stage `dev` with Alchemy, which applies any new D1 migrations in
  `db/migrations/`;
- verifies two origins (`https://yvr-kocho-sh-api-dev.yvr-kocho.workers.dev`
  and `https://dayweave.io`): `/version` must report the commit, and the
  homepage must return 200 with the matching `X-Deploy-Commit` header and a
  nonempty browser Maps key. Both checks retry before failing (`/version` on
  `dayweave.io` for up to 8 minutes, for a new certificate), and the page error names the status, header value and
  whether the maps key was present.

The nine variables must also exist as GitHub Actions repository secrets (or
environment secrets on `production`). Reuse the existing `ALCHEMY_PASSWORD`,
`ALCHEMY_STATE_TOKEN` and `BETTER_AUTH_SECRET`; changing them breaks the
state store or signs everyone out. See `ENVIRONMENT.md` and `INFRA.md`.

## Staging

`https://staging.dayweave.io`, for trying a risky change before it is live.
Small changes can still go straight to `main`. It holds made-up trips only:
never copy production data into it.

### Put a branch on staging

GitHub → **Actions** → **Deploy staging** → **Run workflow**. Leave "Use
workflow from" on `main` and type the branch name in the **branch** field. Only
people with write access can run it, and it takes branches of this repository
only, not pull requests from forks.

It runs the branch's tests and typecheck without secrets, then applies the
branch's new migrations to the staging database, deploys, and checks
`/version`, the home page (commit, Maps key, `noindex`) and `/health/db`. There
is one staging site, so the last run wins.

The run stops if the branch's `alchemy.run.ts`, `alchemy.stages.ts`,
`scripts/deploy.mjs`, `scripts/reset-staging.mjs` or locked Alchemy version
differ from `main`'s. For an older branch, merge `main` into it. A change to
those files cannot be tried on staging: a branch cut before staging existed
would claim `dayweave.io`, and a new Alchemy version would rewrite the state
service production uses. For the same reason, never run
`alchemy deploy --stage staging` by hand from a commit without
`alchemy.stages.ts`.

### Sample trips

Sign in on staging, tap the **Staging** tab at the top of the page, then **Add
sample trips**. Trips you already have are left alone.

### Reset it

Run the same workflow with **reset** ticked. It destroys the staging Worker,
database, KV namespaces and bucket, checks the database is gone, then deploys
the branch onto empty ones. The address can take a few minutes to get its
certificate again.

Reset when you switch between branches with different migrations. A migration
is applied once, recorded by file name, and never undone:

- going back to `main` leaves the other branch's tables and columns in place;
- two branches with different files of the same name: the second one's is
  silently skipped;
- editing a migration that has already run on staging does nothing.

### What differs from production

| | Production | Staging |
| --- | --- | --- |
| Alchemy stage | `dev` | `staging` |
| Address | `dayweave.io` and workers.dev | `staging.dayweave.io` only |
| Worker | `yvr-kocho-sh-api-dev` | `yvr-kocho-sh-api-staging` |
| D1, KV, R2, Durable Object | `…-dev-…` | its own, `…-staging-…` |
| Session key | `BETTER_AUTH_SECRET` | derived from it, different |
| Search engines | indexed | `X-Robots-Tag: noindex` |
| Marked | no | **Staging** tab, `/staging/seed` |
| Deployed by | push to `main` | by hand |

The same Google OAuth client and both Google keys serve both, so **staging
place searches and map loads count against production's quotas and bill**.
Anyone with a Google account who finds the address can sign in to it.

The Cloudflare Free plan's daily allowances are per account, so staging traffic
also comes out of production's: 100,000 Worker requests, 1,000 KV writes,
5 million D1 rows read and 100,000 written
([Workers](https://developers.cloudflare.com/workers/platform/limits/),
[KV](https://developers.cloudflare.com/kv/platform/pricing/),
[D1](https://developers.cloudflare.com/d1/platform/pricing/)). Staging takes one
of 10 D1 databases, two of 1,000 KV namespaces, one of 100 Workers, and one of
the zone's 100 custom domains
([D1](https://developers.cloudflare.com/d1/platform/limits/),
[KV](https://developers.cloudflare.com/kv/platform/limits/),
[Workers](https://developers.cloudflare.com/workers/platform/limits/)). It adds
no charge; its empty R2 bucket is inside
[R2's free tier](https://developers.cloudflare.com/r2/pricing/).

## Alerts

Two things email you. Neither has been seen working in production yet.

### The site is down

`.github/workflows/uptime.yml` checks `https://dayweave.io` about every 15
minutes: `/version`, the home page (including the Maps key) and `/health/db`
(the database answers). A check has to fail four times, a minute apart, before
the run fails. GitHub then emails one account. While the site stays down, every
later run fails too, and each one emails.

Do this once after the workflow reaches `main`, and again if the emails stop:

1. GitHub → repository → **Actions** → **Uptime** → **⋯** → **Disable
   workflow**, then **Enable workflow**. Scheduled-run emails go to whoever last
   enabled the workflow, otherwise to whoever last changed its `cron` line, which
   may be a bot account.
2. Your GitHub **Settings** → **Notifications** → **System** → **Actions**:
   tick **Email**, and "Only notify for failed workflows".
3. **Actions** → **Uptime** → **Run workflow** to see it pass. A manual run
   does not prove who gets the scheduled email.

GitHub can start scheduled runs late or skip them, and turns schedules off in a
public repository after 60 days with no repository activity (it emails first).

### Errors while the site is up

Cloudflare has no ready-made notification for Worker errors on the Free plan.
Its **Monitors** can query Workers Logs and email you, but Cloudflare does not
say which datasets the Free plan may query, so step 3 is the test.

1. Cloudflare dashboard → **Observability** → **Alerts** → **Monitors** →
   **Create a Monitor**.
2. Detection method: **Threshold**. Dataset scope: your account.
3. Dataset: **Workers Logs**. If it is not listed, stop: this account cannot
   have this alert, and the logs below are what there is.
4. Metric: **COUNT**. Filters: script name is `yvr-kocho-sh-api-dev`, log level
   is `error` (pick the matching fields from the list).
5. Evaluation window **15m**, comparison **>**, threshold **0**.
6. Name it `Dayweave errors`, add your email as the destination, set the repeat
   interval to **24h**, check the preview, and **Create**.
7. On the monitor's **⋯** menu, **Test**, and confirm the email arrives.

Do not turn on Workers **Issues**: its destinations do not include email, and it
records request details, which include invite links.

### Reading the logs

**Workers & Pages** → `yvr-kocho-sh-api-dev` → **Observability**. An unhandled
error is an `unhandled_error` entry with the route pattern, a redacted message
and stack frames. The Free plan keeps logs for a few days. Invocation logs are
off in `alchemy.run.ts`; leave them off, and change settings there, since a
deploy overwrites the dashboard. After the first real entry, open it and check
that Cloudflare has not attached a request URL containing `/i/…`.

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
  `dayweave.io/*`, `staging.dayweave.io/*` and
  `yvr-kocho-sh-api-dev.yvr-kocho.workers.dev/*`. It is
  embedded in the served page. Never share it with `GOOGLE_PLACES_KEY`.

The OAuth web client's registered redirect URIs are:

```
https://dayweave.io/api/auth/callback/google
https://staging.dayweave.io/api/auth/callback/google
```

Sign-in therefore fails on workers.dev.

They depend on Better Auth's `basePath` (`/api/auth` in `src/worker/auth.ts`).
Changing `basePath` or adding a hostname means updating these URIs in the
Google console, or sign-in breaks in production with no test failing.
