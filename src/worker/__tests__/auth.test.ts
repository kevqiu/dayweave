import { describe, expect, it } from "vitest";
import { originFor } from "../auth.ts";

const origin = (url: string) => originFor(new URL(url));

describe("originFor", () => {
  it.each([
    "https://dayweave.io",
    "https://yvr.kocho.sh",
    "https://yvr-kocho-sh-api-dev.yvr-kocho.workers.dev",
  ])("keeps %s", (host) => {
    expect(origin(host + "/api/auth/sign-in/social")).toBe(host);
  });

  it("falls back to dayweave.io for any other host", () => {
    expect(origin("https://evil.example/api/auth/session")).toBe("https://dayweave.io");
    expect(origin("http://dayweave.io/")).toBe("https://dayweave.io");
  });

  it("keeps a local origin", () => {
    expect(origin("http://localhost:1337/")).toBe("http://localhost:1337");
  });
});
