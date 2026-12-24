import { createHmac } from "node:crypto";

/**
 * Stops a deploy or destroy that does not name its stage. Alchemy would
 * otherwise use the OS username, or `dev`, and `dev` is production: its
 * resource names point at the live database. `alchemy dev` is exempt, since it
 * only simulates resources locally.
 */
export function checkStage(argv: readonly string[]): void {
  if (argv.includes("--dev") || argv.includes("--local")) return;
  const at = argv.indexOf("--stage");
  const stage = at === -1 ? undefined : argv[at + 1];
  if (stage !== "dev" && stage !== "staging") {
    throw new Error(`Pass --stage dev (production) or --stage staging (got ${stage ?? "none"}).`);
  }
}

/** Staging signs its sessions with its own key, one-way derived from production's. */
export function stagingAuthSecret(production: string | undefined): string {
  if (!production) throw new Error("BETTER_AUTH_SECRET is missing.");
  return createHmac("sha256", production).update("dayweave staging sessions").digest("base64");
}
