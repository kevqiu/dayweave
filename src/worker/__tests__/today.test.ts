import { afterEach, describe, expect, it, vi } from "vitest";
import { CLIENT } from "../ui/client.ts";

function definition(name: string) {
  const start = CLIENT.indexOf(`\nfunction ${name}(`);
  if (start < 0) throw new Error(`Missing ${name}`);
  let end = CLIENT.indexOf("{", start) + 1;
  for (let depth = 1; depth; end++) {
    if (CLIENT[end] === "{") depth++;
    if (CLIENT[end] === "}") depth--;
  }
  return CLIENT.slice(start, end);
}

const todayIso = new Function(`${definition("todayIso")}\nreturn todayIso();`) as () => string;

const zone = process.env.TZ;

function at(tz: string, instant: string) {
  process.env.TZ = tz;
  vi.useFakeTimers({ now: new Date(instant) });
  return todayIso();
}

afterEach(() => {
  vi.useRealTimers();
  if (zone === undefined) delete process.env.TZ;
  else process.env.TZ = zone;
});

describe("today is the device's date", () => {
  it("has already turned over in Japan while UTC is still on yesterday", () => {
    expect(at("Asia/Tokyo", "2026-10-02T22:00:00Z")).toBe("2026-10-03");
  });

  it("has not turned over in Vancouver while UTC is already on tomorrow", () => {
    expect(at("America/Vancouver", "2026-10-04T01:00:00Z")).toBe("2026-10-03");
  });

  it("pads the month and the day", () => {
    expect(at("UTC", "2026-01-05T12:00:00Z")).toBe("2026-01-05");
  });
});
