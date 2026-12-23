// npm run serve:test -- [--port 8791] [--data <dir>] [--no-seed] [--now <iso>]
// Starts the real Worker on 127.0.0.1, seeds an empty database once, and
// serves until Ctrl+C or a line "stop" on stdin.
import { join } from "node:path";
import { createInterface } from "node:readline";
import { parseArgs } from "node:util";
import { REPO, makeClock } from "./config.mjs";
import { startWorker } from "./harness.mjs";
import { seed } from "./seed.mjs";

const { values: args } = parseArgs({
  options: {
    port: { type: "string", default: "8791" },
    data: { type: "string", default: join(REPO, "scripts/e2e/.data") },
    "no-seed": { type: "boolean", default: false },
    now: { type: "string" },
  },
});

const clock = makeClock(args.now ?? null);
const worker = await startWorker({
  repo: REPO,
  port: Number(args.port),
  data: args.data,
  clock,
  log: (line) => console.log(line),
});

const empty = !(await worker.db.prepare("SELECT 1 FROM trips LIMIT 1").first());
let ids = null;
if (empty && !args["no-seed"]) {
  ids = await seed(worker.origin, { today: clock.today });
  console.log("Seeded trips for " + ids.today + ": Kyushu, slowly (in progress), Lisbon in spring, Kyoto in autumn");
}

console.log("Dayweave " + worker.commit.slice(0, 7) + " on " + worker.origin);
console.log("Open it in a browser and press Continue locally. Type stop or press Ctrl+C to shut down.");

let stopping = false;
const stop = async () => {
  if (stopping) return;
  stopping = true;
  await worker.mf.dispose();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
createInterface({ input: process.stdin }).on("line", (line) => {
  if (line.trim() === "stop") stop();
});
