import { createHash, randomBytes } from "node:crypto";
import { appendFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CASES } from "./cases.mjs";

const NAME = "dayweave-import-test";
const ATTEMPTS = 3;
const SPACING_MS = 10_000;
const mode = process.argv[2];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const source = (file) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");

function modules(token) {
  const hash = createHash("sha256").update(token).digest("hex");
  return {
    "worker.mjs": source("./worker.mjs"),
    "cases.mjs": source("./cases.mjs"),
    "gate.mjs": `export const TOKEN_SHA256 = "${hash}";\nexport const EXPIRES_AT = ${Date.now() + 30 * 60_000};\n`,
  };
}

async function api(path, init = {}, allow = []) {
  const { CLOUDFLARE_API_TOKEN: key, CLOUDFLARE_ACCOUNT_ID: account } = process.env;
  if (!key || !account) throw new Error("CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID are required");
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/workers${path}`, {
    ...init,
    headers: { authorization: `Bearer ${key}`, ...init.headers },
  });
  if (allow.includes(response.status)) return null;
  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.success) {
    const codes = (body?.errors ?? []).map((e) => `${e.code} ${e.message}`).join("; ");
    throw new Error(`Cloudflare API ${init.method ?? "GET"} failed: HTTP ${response.status} ${codes}`);
  }
  return body.result;
}

async function remove() {
  await api(`/scripts/${NAME}`, { method: "DELETE" }, [404]);
  console.log(`Worker ${NAME} is deleted.`);
}

async function deploy(token) {
  const form = new FormData();
  form.set("metadata", JSON.stringify({ main_module: "worker.mjs", compatibility_date: "2026-07-01", bindings: [] }));
  for (const [name, code] of Object.entries(modules(token))) {
    form.set(name, new Blob([code], { type: "application/javascript+module" }), name);
  }
  const { subdomain } = await api("/subdomain");
  await api(`/scripts/${NAME}`, { method: "PUT", body: form });
  await api(`/scripts/${NAME}/subdomain`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ enabled: true, previews_enabled: false }),
  });
  const origin = `https://${NAME}.${subdomain}.workers.dev`;
  return (path, init) => fetch(`${origin}${path}`, init);
}

async function local(token) {
  const { Miniflare } = await import("miniflare");
  const mf = new Miniflare({
    compatibilityDate: "2026-07-01",
    modules: Object.entries(modules(token)).map(([path, contents]) => ({ type: "ESModule", path, contents })),
  });
  const send = (path, init) => mf.dispatchFetch(`http://probe.local${path}`, init);
  send.close = () => mf.dispose();
  return send;
}

async function waitUntilReady(send, headers) {
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const response = await send("/ready", { method: "POST", headers }).catch(() => null);
    await response?.arrayBuffer();
    streak = response?.headers.get("x-import-test") ? streak + 1 : 0;
    if (streak === 3) return;
    await sleep(2000);
  }
  throw new Error("The test Worker did not answer within two minutes of deploying");
}

async function call(send, headers, id) {
  try {
    const response = await send(`/${id}`, { method: "POST", headers, signal: AbortSignal.timeout(90_000) });
    const text = await response.text();
    if (response.ok && response.headers.get("x-import-test")) return JSON.parse(text);
    const code = /error code: (\d+)|Error (1\d{3})/.exec(text);
    const limit = code && (code[1] ?? code[2]) === "1102" ? " (resource limit, CPU or memory)" : "";
    return { ok: false, stage: "worker", status: response.status, error: `Worker failed${code ? ", error " + (code[1] ?? code[2]) : ""}${limit}` };
  } catch (error) {
    return { ok: false, stage: "worker", error: "no answer: " + error.name };
  }
}

function report(rows) {
  const columns = ["case", "try", "ok", "stage", "pageStatus", "pageBytes", "status", "contentType", "bytes", "isVideo", "ms", "colo", "error"];
  const line = (cells) => `| ${cells.join(" | ")} |`;
  const table = [line(columns), line(columns.map(() => "---")), ...rows.map((row) => line(columns.map((c) => row[c] ?? "")))];
  const totals = ["instagram", "tiktok"].map((platform) => {
    const mine = rows.filter((row) => row.platform === platform);
    return `${platform}: ${mine.filter((row) => row.ok).length}/${mine.length} downloads were complete MP4 files`;
  });
  const where = mode === "local" ? "local workerd on this machine's own connection" : "a deployed Worker, leaving from Cloudflare";
  const text = [`Run from ${where}.`, "", ...table, "", ...totals.map((t) => "- " + t), ""].join("\n");
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
}

async function run() {
  const token = randomBytes(32).toString("hex");
  const headers = { authorization: `Bearer ${token}`, "user-agent": "dayweave-import-test-runner" };
  let send;
  const rows = [];
  try {
    send = await (mode === "local" ? local(token) : deploy(token));
    await waitUntilReady(send, headers);
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      for (const { id, platform } of CASES) {
        const result = await call(send, headers, id);
        rows.push({ ...result, case: id, platform, try: attempt });
        console.log(`${id} try ${attempt}: ${result.ok ? "ok" : result.error}`);
        await sleep(SPACING_MS);
      }
    }
  } finally {
    if (rows.length) report(rows);
    await send?.close?.();
    if (mode !== "local") await remove();
  }
}

if (mode === "delete") await remove();
else if (mode === "local" || mode === "remote") await run();
else throw new Error("usage: node experiments/import-test/run.mjs local|remote|delete");
