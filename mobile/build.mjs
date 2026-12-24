import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { makeClock } from "../scripts/e2e/config.mjs";
import { startWorker } from "../scripts/e2e/harness.mjs";
import { client, seed, signInLocal } from "../scripts/e2e/seed.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..");
const { build } = createRequire(join(repo, "package.json"))("esbuild");

// The phone decides what "today" is, so the trip is seeded around the local date.
const now = new Date();
const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

async function fixtures() {
  const data = await mkdtemp(join(tmpdir(), "dayweave-mobile-"));
  const worker = await startWorker({ repo, port: 0, data, clock: makeClock(null) });
  try {
    await seed(worker.origin, { today });
    const who = client(worker.origin);
    await signInLocal(who);
    const list = await who.get("/api/trips");
    const trips = {};
    const people = {};
    const moves = {};
    for (const { id } of list.trips) {
      trips[id] = await who.get("/api/trips/" + id);
      people[id] = await who.get("/api/trips/" + id + "/people");
      for (const stop of [...trips[id].days.flatMap((day) => day.stops), ...trips[id].unplanned]) {
        moves[stop.id] = await who.get("/api/stops/" + stop.id + "/move-options");
      }
    }
    return { list, trips, people, moves };
  } finally {
    await worker.mf.dispose();
    await rm(data, { recursive: true, force: true }).catch(() => {});
  }
}

async function mapsKey() {
  const response = await fetch("https://dayweave.io/");
  const key = (await response.text()).match(/window\.__MAPS_KEY__ = "([^"]+)"/)?.[1];
  if (!key) throw new Error("no Maps key on https://dayweave.io/ (status " + response.status + ")");
  return key;
}

async function bundle(options) {
  const out = await build({ bundle: true, write: false, logLevel: "error", ...options });
  return out.outputFiles[0].text;
}

const pageModule = await bundle({ entryPoints: [join(repo, "src/worker/ui/page.ts")], format: "esm" });
const { page } = await import("data:text/javascript;base64," + Buffer.from(pageModule).toString("base64"));

const boot = { ...(await fixtures()), probe: process.env.DW_PROBE === "1" };
const shim = await bundle({
  entryPoints: [join(here, "src/shim.js")],
  format: "iife",
  nodePaths: [join(here, "node_modules")],
});
const inline = (code) => code.replace(/<\/script/gi, "<\/script");
const marker = '<div id="frame"></div>';
const html = page(await mapsKey(), false);
if (!html.includes(marker)) throw new Error("page() no longer has " + marker);

const injected = marker +
  "\n<script>window.__PROTOTYPE__ = " + inline(JSON.stringify(boot)) + ";</script>" +
  "\n<script>" + inline(shim) + "</script>";

await mkdir(join(here, "www"), { recursive: true });
await writeFile(join(here, "www/index.html"), html.replace(marker, () => injected));
console.log("wrote mobile/www/index.html with " + Object.keys(boot.trips).length + " stand-in trips");
process.exit(0);
