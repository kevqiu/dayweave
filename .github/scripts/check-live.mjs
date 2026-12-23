// Fails when the live site is down. Each check gets several tries spread over a
// few minutes, so a brief blip or a deploy in progress does not alert.
const origin = process.env.LIVE_ORIGIN ?? "https://yvr.kocho.sh";
const attempts = Number(process.env.CHECK_ATTEMPTS ?? 4);
const waitMs = Number(process.env.CHECK_WAIT_MS ?? 60_000);

const checks = {
  "/version": async (response) =>
    typeof (await response.json()).commit === "string" ? null : "no commit in the answer",
  "/": async (response) => {
    if (!response.headers.get("x-deploy-commit")) return "no X-Deploy-Commit header";
    return /window\.__MAPS_KEY__ = "[^"]/.test(await response.text()) ? null : "no Maps key in the page";
  },
  "/health/db": async (response) =>
    (await response.json()).ok === true ? null : "the database did not answer",
};

async function run(path) {
  try {
    const response = await fetch(origin + path, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    if (response.status !== 200) return `status ${response.status}`;
    return await checks[path](response);
  } catch (error) {
    return `request failed: ${error.name}`;
  }
}

let failing = Object.keys(checks).map((path) => [path, "not run"]);
for (let attempt = 1; attempt <= attempts && failing.length; attempt++) {
  if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, waitMs));
  const results = await Promise.all(failing.map(async ([path]) => [path, await run(path)]));
  for (const [path, problem] of results) console.log(`try ${attempt} ${path}: ${problem ?? "ok"}`);
  failing = results.filter(([, problem]) => problem);
}

if (failing.length) {
  console.log(`::error::${origin} is failing: ${failing.map(([path, problem]) => `${path} (${problem})`).join(", ")}`);
  process.exitCode = 1;
}
