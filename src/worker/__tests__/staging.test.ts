/**
 * Production and staging share an account, so what each stage asks Alchemy for
 * is pinned here. `alchemy.run.ts` is run with Alchemy replaced by a recorder:
 * nothing reaches Cloudflare.
 */
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { checkStage, stagingAuthSecret } from "../../../alchemy.stages.ts";
import { originFor } from "../auth.ts";
import app from "../index.ts";
import { seedSampleTrips } from "../staging.ts";

const made = vi.hoisted(() => ({ calls: [] as { type: string; id: string; props: any }[] }));

vi.mock("alchemy", () => {
  const alchemy = async (name: string, options: { adopt: boolean }) => {
    made.calls.push({ type: "App", id: name, props: { adopt: options.adopt } });
    const stage = process.argv[process.argv.indexOf("--stage") + 1];
    return { name, stage, local: false, finalize: async () => {} };
  };
  alchemy.secret = (value: string) => ({ secret: value });
  return { default: alchemy };
});
vi.mock("alchemy/state", () => ({ CloudflareStateStore: class {} }));
vi.mock("alchemy/cloudflare", () => {
  const resource = (type: string) => (id: string, props: unknown) => {
    made.calls.push({ type, id, props });
    return { type, id };
  };
  return Object.fromEntries(
    ["D1Database", "DurableObjectNamespace", "KVNamespace", "R2Bucket", "Worker"].map((t) => [t, resource(t)]),
  );
});

const argv = process.argv;
afterAll(() => {
  process.argv = argv;
  vi.unstubAllEnvs();
});

async function resolve(...args: string[]) {
  process.argv = ["node", "alchemy.run.ts", ...args];
  made.calls.length = 0;
  vi.resetModules();
  await import("../../../alchemy.run.ts");
  return structuredClone(made.calls);
}

const SECRET_NAMES = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_PLACES_KEY", "BETTER_AUTH_SECRET"];

const expected = (stage: string, host: string, url: boolean, bindings: object) => [
  { type: "App", id: "yvr-kocho-sh", props: { adopt: true } },
  { type: "D1Database", id: "db", props: { name: `yvr-kocho-sh-${stage}-db`, migrationsDir: "db/migrations" } },
  { type: "KVNamespace", id: "sessions", props: { title: `yvr-kocho-sh-${stage}-sessions` } },
  { type: "KVNamespace", id: "places-cache", props: { title: `yvr-kocho-sh-${stage}-places-cache` } },
  { type: "R2Bucket", id: "tiles", props: { name: `yvr-kocho-sh-${stage}-tiles` } },
  { type: "DurableObjectNamespace", id: "trip-room", props: { className: "TripRoom", sqlite: true } },
  {
    type: "Worker",
    id: "api",
    props: {
      entrypoint: "src/worker/index.ts",
      compatibilityDate: "2025-09-01",
      compatibilityFlags: ["nodejs_compat"],
      bindings: {
        DEPLOY_COMMIT: "abc",
        LOCAL_DEV_AUTH: "false",
        DB: { type: "D1Database", id: "db" },
        SESSIONS: { type: "KVNamespace", id: "sessions" },
        PLACES_CACHE: { type: "KVNamespace", id: "places-cache" },
        TILES: { type: "R2Bucket", id: "tiles" },
        TRIP_ROOM: { type: "DurableObjectNamespace", id: "trip-room" },
        GOOGLE_CLIENT_ID: { secret: "GOOGLE_CLIENT_ID-value" },
        GOOGLE_CLIENT_SECRET: { secret: "GOOGLE_CLIENT_SECRET-value" },
        GOOGLE_PLACES_KEY: { secret: "GOOGLE_PLACES_KEY-value" },
        GOOGLE_MAPS_BROWSER_KEY: "maps",
        ...bindings,
      },
      domains: [host],
      url,
      observability: {
        enabled: true,
        headSamplingRate: 1,
        logs: { enabled: true, headSamplingRate: 1, invocationLogs: false, persist: true },
        traces: { enabled: false },
      },
    },
  },
];

describe("what each stage asks Alchemy for", () => {
  beforeAll(() => {
    for (const name of SECRET_NAMES) vi.stubEnv(name, name + "-value");
    vi.stubEnv("GOOGLE_MAPS_BROWSER_KEY", "maps");
    vi.stubEnv("DEPLOY_COMMIT", "abc");
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  it("leaves production as it was", async () => {
    expect(await resolve("--stage", "dev")).toEqual(
      expected("dev", "dayweave.io", true, { BETTER_AUTH_SECRET: { secret: "BETTER_AUTH_SECRET-value" } }),
    );
  });

  it("gives staging its own resources, address and session key", async () => {
    const key = stagingAuthSecret("BETTER_AUTH_SECRET-value");
    expect(key).not.toBe("BETTER_AUTH_SECRET-value");
    expect(await resolve("--stage", "staging")).toEqual(
      expected("staging", "staging.dayweave.io", false, {
        BETTER_AUTH_SECRET: { secret: key },
        STAGE: "staging",
      }),
    );
  });

  it.each([[[]], [["--stage"]], [["--stage", "prod"]], [["--stage", "Staging"]], [["--destroy"]]])(
    "asks for nothing when run with %j",
    async (args) => {
      await expect(resolve(...args)).rejects.toThrow("Pass --stage");
      expect(made.calls).toEqual([]);
    },
  );

  it("lets alchemy dev run without a stage", () => {
    expect(() => checkStage(["--dev"])).not.toThrow();
  });
});

describe("sign-in origins", () => {
  const origin = (url: string, stage?: string) => originFor(new URL(url), stage);

  it("keeps production from accepting staging's address", () => {
    expect(origin("https://staging.dayweave.io/")).toBe("https://dayweave.io");
  });

  it("gives staging its own address and nothing else", () => {
    expect(origin("https://staging.dayweave.io/", "staging")).toBe("https://staging.dayweave.io");
    expect(origin("https://dayweave.io/", "staging")).toBe("https://staging.dayweave.io");
  });
});

describe("the staging marks", () => {
  const get = (path: string, env: object) => app.request("https://staging.dayweave.io" + path, {}, env as never);
  const production = { DEPLOY_COMMIT: "abc", GOOGLE_MAPS_BROWSER_KEY: "maps", LOCAL_DEV_AUTH: "false" };
  const staging = { ...production, STAGE: "staging" };

  it("badges staging pages and hides them from search engines", async () => {
    for (const path of ["/", "/privacy"]) {
      const response = await get(path, staging);
      expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
      expect(response.headers.get("x-deploy-commit")).toBe("abc");
      expect(await response.text()).toContain('href="/staging/seed"');
    }
    expect((await get("/version", staging)).headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });

  it("changes nothing on production", async () => {
    const response = await get("/", production);
    expect(response.headers.get("x-robots-tag")).toBeNull();
    expect(await response.text()).not.toContain("/staging/seed");
    expect((await get("/staging/seed", production)).status).toBe(404);
  });
});

describe("the made-up trips", () => {
  it("are added once, to the person who asked, with hours marked as known", async () => {
    const sqlite = new DatabaseSync(":memory:");
    const dir = new URL("../../../db/migrations/", import.meta.url);
    for (const file of readdirSync(dir).sort()) sqlite.exec(readFileSync(new URL(file, dir), "utf8"));
    sqlite.exec("INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt) VALUES ('u', 'U', 'u@example.test', 0, 0, 0)");

    const statement = (sql: string, params: any[] = []) => ({
      bind: (...next: any[]) => statement(sql, next),
      first: async () => sqlite.prepare(sql).get(...params) ?? null,
      all: async () => ({ results: sqlite.prepare(sql).all(...params) }),
      run: async () => ({ meta: sqlite.prepare(sql).run(...params) }),
    });
    const db = {
      prepare: (sql: string) => statement(sql),
      batch: async (all: ReturnType<typeof statement>[]) => Promise.all(all.map((s) => s.run())),
    } as unknown as D1Database;

    await seedSampleTrips(db, "u", "2026-06-15");
    await seedSampleTrips(db, "u", "2026-06-15");

    const count = (sql: string) => Number(Object.values(sqlite.prepare(sql).get()!)[0]);
    expect(count("SELECT COUNT(*) FROM trips WHERE owner_id = 'u'")).toBe(2);
    expect(count("SELECT COUNT(*) FROM stops")).toBe(8);
    expect(count("SELECT COUNT(*) FROM lodging")).toBe(1);
    expect(count("SELECT COUNT(*) FROM places WHERE hours_at IS NULL")).toBe(0);
  });
});
