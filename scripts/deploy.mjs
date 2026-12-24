import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

// A new custom domain can take several minutes to get its certificate. The wait
// has to fit, with the rest of the job, inside the 15 minutes in the workflows.
const stages = {
  dev: [
    { origin: "https://yvr-kocho-sh-api-dev.yvr-kocho.workers.dev", waitMs: 12_000 },
    { origin: "https://dayweave.io", waitMs: 8 * 60_000 },
  ],
  staging: [{ origin: "https://staging.dayweave.io", waitMs: 8 * 60_000 }],
};
const stage = process.argv[2];
if (!Object.hasOwn(stages, stage)) {
  throw new Error(`Say which stage to deploy: dev (production) or staging, not ${stage ?? "nothing"}.`);
}
const staging = stage === "staging";

if (existsSync(".env")) process.loadEnvFile(".env");
const required = [
  "CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID", "ALCHEMY_PASSWORD", "ALCHEMY_STATE_TOKEN",
  "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_PLACES_KEY", "GOOGLE_MAPS_BROWSER_KEY", "BETTER_AUTH_SECRET",
];
const missing = required.filter((key) => !process.env[key]?.trim());
if (missing.length) throw new Error(`Missing deployment variables: ${missing.join(", ")}`);
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
if (git("status", "--porcelain")) throw new Error("Commit or remove local changes before deploying.");
const commit = git("rev-parse", "HEAD");
const result = spawnSync(process.execPath, ["node_modules/alchemy/bin/alchemy.js", "deploy", "--stage", stage], {
  stdio: "inherit",
  env: { ...process.env, ALCHEMY_STAGE: stage, DEPLOY_COMMIT: commit },
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
for (const { origin, waitMs } of stages[stage]) {
  let verified = false;
  let versionFailure = "";
  const deadline = Date.now() + waitMs;
  while (!verified && Date.now() < deadline) {
    try {
      const response = await fetch(`${origin}/version`, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
      verified = response.ok && (await response.json()).commit === commit;
      versionFailure = `status ${response.status}`;
    } catch (error) {
      versionFailure = `fetch failed: ${error.cause?.code ?? error.message}`;
    }
    if (!verified) await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  if (!verified) throw new Error(`Deployment verification failed for ${origin}: expected ${commit}, last attempt ${versionFailure}`);
  let pageVerified = false;
  let failure = "";
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const response = await fetch(origin, { cache: "no-store" });
      const html = await response.text();
      const header = response.headers.get("x-deploy-commit");
      const hasMapsKey = /window\.__MAPS_KEY__ = "[^"]/.test(html);
      const hidden = !staging || Boolean(response.headers.get("x-robots-tag")?.includes("noindex"));
      if (response.ok && header === commit && hasMapsKey && hidden) {
        pageVerified = true;
        break;
      }
      failure = `status ${response.status}, X-Deploy-Commit ${header ?? "(missing)"}, maps key ${hasMapsKey ? "present" : "missing"}${hidden ? "" : ", noindex missing"}`;
    } catch (error) {
      failure = `fetch failed: ${error.message}`;
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  if (!pageVerified) throw new Error(`Live page verification failed for ${origin}: ${failure}`);
  if (staging) {
    // Shows the migrations reached the new database.
    const response = await fetch(`${origin}/health/db`, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`Database check failed for ${origin}: status ${response.status}`);
  }
  console.log(`Verified ${origin} at ${commit}`);
}
