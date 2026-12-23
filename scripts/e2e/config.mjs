import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

/**
 * The browser tests run on a fixed clock so the seeded "happening now" trip
 * and the screenshots do not change when a run crosses midnight UTC. Both the
 * Worker and the browser get the same offset from this instant.
 */
export const DEFAULT_NOW = "2026-06-15T12:00:00Z";

/** Kept in step with alchemy.run.ts; harness.mjs checks them against it. */
export const COMPATIBILITY_DATE = "2025-09-01";
export const COMPATIBILITY_FLAGS = ["nodejs_compat"];

/**
 * Throwaway values for the bindings the Worker reads. None of these are
 * secrets and none of them leave 127.0.0.1: Google is stubbed at the
 * Worker's outbound edge and the browser never reaches it.
 */
export const THROWAWAY = {
  LOCAL_DEV_AUTH: "true",
  GOOGLE_CLIENT_ID: "local-e2e.apps.googleusercontent.com",
  GOOGLE_CLIENT_SECRET: "not-a-real-secret",
  GOOGLE_PLACES_KEY: "not-a-real-key",
  GOOGLE_MAPS_BROWSER_KEY: "",
  BETTER_AUTH_SECRET: "local-e2e-only-0123456789abcdef0123456789",
};

/** The only outside hosts the browser may reach. Everything else is aborted. */
export const FONT_HOSTS = new Set(["fonts.googleapis.com", "fonts.gstatic.com"]);

export function makeClock(nowIso) {
  if (!nowIso) {
    const real = new Date();
    return { nowIso: null, offsetMs: 0, today: real.toISOString().slice(0, 10) };
  }
  const target = Date.parse(nowIso);
  if (!Number.isFinite(target)) throw new Error(`E2E_NOW is not a date: ${nowIso}`);
  return {
    nowIso,
    offsetMs: target - Date.now(),
    today: new Date(target).toISOString().slice(0, 10),
  };
}

/**
 * Shifts Date inside a Worker bundle or a browser page by a fixed offset.
 * Relative time still advances, so timers, session expiry and the Planner's
 * now-line behave normally; only the calendar day is pinned.
 */
export function clockScript(offsetMs) {
  return `(() => {
    const RealDate = Date;
    const offset = ${JSON.stringify(offsetMs)};
    function ShiftedDate(...args) {
      if (!new.target) return new RealDate(RealDate.now() + offset).toString();
      if (args.length === 0) return new RealDate(RealDate.now() + offset);
      return new RealDate(...args);
    }
    ShiftedDate.prototype = RealDate.prototype;
    ShiftedDate.now = () => RealDate.now() + offset;
    ShiftedDate.parse = RealDate.parse;
    ShiftedDate.UTC = RealDate.UTC;
    globalThis.Date = ShiftedDate;
  })();`;
}
