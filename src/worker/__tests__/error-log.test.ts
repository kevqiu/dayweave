import { afterEach, describe, expect, it, vi } from "vitest";
import app from "../index.ts";
import { safeMessage } from "../../lib/error-log.ts";

const TOKEN = "0f3a9c1d5e7b2a4c6e8f0a1b2c3d4e5f";
const EMAIL = "mika@example.com";

function brokenDatabase(message: string) {
  return {
    prepare: () => {
      throw new Error(message);
    },
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("an unhandled error in the Worker", () => {
  it("is logged with its route pattern and message, and nothing from the request", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const env = { DB: brokenDatabase(`D1 is unavailable for ${EMAIL} at /i/${TOKEN}`) };

    const response = await app.request(
      `https://yvr.kocho.sh/i/${TOKEN}?code=abc123`,
      { headers: { cookie: "session=very-secret-cookie" } },
      env as never,
    );

    expect(response.status).toBe(500);
    expect(await response.text()).toBe("Internal Server Error");
    expect(log).toHaveBeenCalledTimes(1);
    expect(log.mock.calls[0]![0]).toMatchObject({
      event: "unhandled_error",
      method: "GET",
      route: "/i/:token",
      message: "D1 is unavailable for [email] at /i/[redacted]",
    });
    const written = JSON.stringify(log.mock.calls);
    for (const secret of [TOKEN, EMAIL, "very-secret-cookie", "abc123"]) {
      expect(written).not.toContain(secret);
    }
  });

  it("withholds a parse error, which quotes the request body", () => {
    let thrown: unknown;
    try {
      JSON.parse("private note about dinner");
    } catch (error) {
      thrown = error;
    }
    expect(safeMessage(thrown as Error)).not.toContain("private");
  });

  it.each([
    ["Bearer abc.def", "abc.def"],
    ["cookie: sid=hunter2", "hunter2"],
    ["fetch https://x.test/a?q=ramen+bar failed", "ramen"],
    ["session AbCdEfGhIjKlMnOpQrStUvWxYz012345 expired", "AbCdEfGh"],
  ])("redacts %s", (message, secret) => {
    expect(safeMessage(new Error(message))).not.toContain(secret);
  });
});

describe("GET /health/db", () => {
  it("says only that the database answered", async () => {
    const env = { DB: { prepare: () => ({ first: async () => ({ 1: 1 }) }) } };
    const response = await app.request("https://yvr.kocho.sh/health/db", {}, env as never);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it("answers 503 without the reason when the database does not", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const env = { DB: brokenDatabase("no such table: trips") };
    const response = await app.request("https://yvr.kocho.sh/health/db", {}, env as never);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false });
  });
});
