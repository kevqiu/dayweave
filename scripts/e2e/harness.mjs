// Starts the real Dayweave Worker in workerd (via miniflare) on 127.0.0.1,
// with local D1, KV, R2 and the Durable Object, all migrations applied, and
// every outbound request stubbed or refused.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { build } from "esbuild";
import { Log, LogLevel, Miniflare } from "miniflare";
import {
  COMPATIBILITY_DATE,
  COMPATIBILITY_FLAGS,
  REPO,
  THROWAWAY,
  clockScript,
} from "./config.mjs";
import { outbound } from "./outbound.mjs";

/**
 * The compatibility date, flags and binding names live in alchemy.run.ts for
 * deploys. The harness cannot import that file without running Alchemy, so it
 * checks the source instead and fails loudly if the two drift apart.
 */
function checkAlchemyConfig(repo) {
  const source = readFileSync(join(repo, "alchemy.run.ts"), "utf8");
  const date = source.match(/compatibilityDate:\s*"([^"]+)"/)?.[1];
  if (date !== COMPATIBILITY_DATE) {
    throw new Error(`alchemy.run.ts compatibilityDate is ${date ?? "missing"}; harness expects ${COMPATIBILITY_DATE}`);
  }
  const flags = (source.match(/compatibilityFlags:\s*\[([^\]]*)\]/)?.[1] ?? "")
    .match(/"([^"]+)"/g)
    ?.map((flag) => flag.slice(1, -1)) ?? [];
  if (JSON.stringify(flags) !== JSON.stringify(COMPATIBILITY_FLAGS)) {
    throw new Error(`alchemy.run.ts compatibilityFlags are ${JSON.stringify(flags)}; harness expects ${JSON.stringify(COMPATIBILITY_FLAGS)}`);
  }
  for (const binding of [
    "DEPLOY_COMMIT",
    "LOCAL_DEV_AUTH",
    "DB",
    "SESSIONS",
    "PLACES_CACHE",
    "TILES",
    "TRIP_ROOM",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "GOOGLE_PLACES_KEY",
    "GOOGLE_MAPS_BROWSER_KEY",
    "BETTER_AUTH_SECRET",
  ]) {
    if (!new RegExp(`\\b${binding}\\b`).test(source)) {
      throw new Error(`alchemy.run.ts no longer declares the ${binding} binding`);
    }
  }
}

/** D1 takes one statement at a time, so split on semicolons outside comments and strings. */
export function statements(sql) {
  const out = [];
  let current = "";
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    if (ch === "-" && sql[i + 1] === "-") {
      while (i < sql.length && sql[i] !== "\n") i++;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") {
      const end = sql.indexOf(ch, i + 1);
      current += sql.slice(i, end + 1);
      i = end + 1;
      continue;
    }
    if (ch === ";") {
      if (current.trim()) out.push(current.trim());
      current = "";
      i++;
      continue;
    }
    current += ch;
    i++;
  }
  if (current.trim()) out.push(current.trim());
  return out;
}

async function migrate(db, repo) {
  await db.prepare("CREATE TABLE IF NOT EXISTS _harness_migrations (name TEXT PRIMARY KEY)").run();
  const done = new Set(
    (await db.prepare("SELECT name FROM _harness_migrations").all()).results.map((row) => row.name),
  );
  const dir = join(repo, "db/migrations");
  const applied = [];
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".sql")).sort()) {
    if (done.has(file)) continue;
    const list = statements(readFileSync(join(dir, file), "utf8")).map((statement) => db.prepare(statement));
    await db.batch([...list, db.prepare("INSERT INTO _harness_migrations VALUES (?)").bind(file)]);
    applied.push(file);
  }
  return applied;
}

async function bundleWorker(repo, clock) {
  const banner = clock && clock.offsetMs !== 0 ? clockScript(clock.offsetMs) : "";
  const built = await build({
    entryPoints: [join(repo, "src/worker/index.ts")],
    bundle: true,
    write: false,
    format: "esm",
    target: "es2022",
    platform: "neutral",
    mainFields: ["module", "main"],
    conditions: ["workerd", "worker", "browser", "import", "module", "default"],
    external: ["cloudflare:*", "node:*"],
    banner: banner ? { js: banner } : undefined,
    logLevel: "error",
  });
  return built.outputFiles[0].text;
}

function headCommit(repo) {
  try {
    return execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}

export async function startWorker({ repo = REPO, port = 0, data, clock = null, log = () => {} }) {
  repo = resolve(repo);
  if (!data) throw new Error("startWorker needs a data directory");
  data = resolve(data);
  mkdirSync(data, { recursive: true });
  checkAlchemyConfig(repo);

  const contents = await bundleWorker(repo, clock);
  const commit = headCommit(repo);
  const calls = [];
  const mf = new Miniflare({
    host: "127.0.0.1",
    port,
    cf: false,
    log: new Log(LogLevel.WARN),
    modules: [{ type: "ESModule", path: "index.mjs", contents }],
    compatibilityDate: COMPATIBILITY_DATE,
    compatibilityFlags: COMPATIBILITY_FLAGS,
    bindings: { ...THROWAWAY, DEPLOY_COMMIT: commit },
    d1Databases: { DB: "dayweave-e2e-db" },
    kvNamespaces: { SESSIONS: "dayweave-e2e-sessions", PLACES_CACHE: "dayweave-e2e-places" },
    r2Buckets: { TILES: "dayweave-e2e-tiles" },
    durableObjects: { TRIP_ROOM: { className: "TripRoom", useSQLite: true } },
    d1Persist: join(data, "d1"),
    kvPersist: join(data, "kv"),
    r2Persist: join(data, "r2"),
    durableObjectsPersist: join(data, "do"),
    outboundService: (request) =>
      outbound(request, (line) => {
        calls.push(line);
        log("outbound " + line);
      }),
  });

  const url = await mf.ready;
  const origin = String(url).replace(/\/$/, "");
  const db = await mf.getD1Database("DB");
  const applied = await migrate(db, repo);
  return { mf, db, applied, commit, calls, origin, bundleBytes: contents.length };
}
