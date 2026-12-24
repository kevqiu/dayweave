// Destroys the staging stage, its database and storage included, so that the
// next deploy starts empty. The stage is fixed here: there is no way to aim
// this at production.
import { spawnSync } from "node:child_process";

const result = spawnSync(process.execPath, ["node_modules/alchemy/bin/alchemy.js", "destroy", "--stage", "staging"], {
  stdio: "inherit",
  env: { ...process.env, ALCHEMY_STAGE: "staging" },
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

// Alchemy exits 0 even when a destroy fails, so ask Cloudflare.
const name = "yvr-kocho-sh-staging-db";
const response = await fetch(
  `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/d1/database?name=${name}`,
  { headers: { authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` } },
);
const body = await response.json();
if (!response.ok || !body.success) throw new Error(`Could not check the staging database: status ${response.status}`);
if (body.result.some((database) => database.name === name)) throw new Error("The staging database is still there.");
console.log("Staging destroyed.");
