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

## Alerts

Two things email you. Neither has been seen working in production yet.

### The site is down

`.github/workflows/uptime.yml` checks `https://yvr.kocho.sh` about every 15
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
  `dayweave.io/*` and `yvr-kocho-sh-api-dev.yvr-kocho.workers.dev/*`. It is
  embedded in the served page. Never share it with `GOOGLE_PLACES_KEY`.

The OAuth web client's registered redirect URI is:

```
https://dayweave.io/api/auth/callback/google
```

Sign-in therefore fails on workers.dev.

They depend on Better Auth's `basePath` (`/api/auth` in `src/worker/auth.ts`).
Changing `basePath` or adding a hostname means updating these URIs in the
Google console, or sign-in breaks in production with no test failing.
