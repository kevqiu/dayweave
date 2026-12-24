import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const script = fileURLToPath(new URL("../../../.github/scripts/check-live.mjs", import.meta.url));

/** Runs the uptime check against a local site whose database fails `dbFailures` times. */
async function check(dbFailures: number) {
  let left = dbFailures;
  const server = createServer((request, response) => {
    if (request.url === "/version") return void response.end('{"commit":"abc"}');
    if (request.url === "/health/db") {
      const down = left-- > 0;
      response.statusCode = down ? 503 : 200;
      return void response.end(JSON.stringify({ ok: !down }));
    }
    response.setHeader("x-deploy-commit", "abc");
    response.end('window.__MAPS_KEY__ = "k";');
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as { port: number };

  const child = spawn(process.execPath, [script], {
    env: { ...process.env, LIVE_ORIGIN: `http://127.0.0.1:${port}`, CHECK_ATTEMPTS: "3", CHECK_WAIT_MS: "10" },
  });
  let output = "";
  child.stdout.on("data", (chunk) => (output += chunk));
  const code = await new Promise((resolve) => child.on("close", resolve));
  server.close();
  return { code, output };
}

describe("the uptime check", () => {
  it("does not fail on a brief blip", async () => {
    expect((await check(2)).code).toBe(0);
  });

  it("fails, naming the check, when the database stays down", async () => {
    const { code, output } = await check(Infinity);
    expect(code).toBe(1);
    expect(output).toContain("/health/db (status 503)");
  });
});
