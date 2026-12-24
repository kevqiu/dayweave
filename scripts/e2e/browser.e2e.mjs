// npm run test:e2e
// Starts the real Worker on a fresh local database, seeds it through HTTP,
// and drives Playwright's Chromium at a desk and a phone size.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, before, describe, test } from "node:test";
import { chromium } from "playwright";
import { DEFAULT_NOW, FONT_HOSTS, REPO, clockScript, makeClock } from "./config.mjs";
import { startWorker } from "./harness.mjs";
import { seed } from "./seed.mjs";

const clock = makeClock(process.env.E2E_NOW ?? DEFAULT_NOW);
const shotsDir = process.env.E2E_SHOTS ? resolve(process.env.E2E_SHOTS) : join(REPO, "scripts/e2e/screenshots");

let worker;
let browser;
let ids;
let dataDir;

before(async () => {
  mkdirSync(shotsDir, { recursive: true });
  dataDir = mkdtempSync(join(tmpdir(), "dayweave-e2e-"));
  worker = await startWorker({
    repo: REPO,
    port: 0,
    data: dataDir,
    clock,
    log: (line) => {
      if (process.env.E2E_VERBOSE) console.log(line);
    },
  });
  ids = await seed(worker.origin, { today: clock.today });
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  await browser?.close();
  await worker?.mf.dispose();
  if (dataDir) rmSync(dataDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  const refused = worker?.calls.filter((line) => line.startsWith("REFUSED")) ?? [];
  assert.deepEqual(refused, [], "unexpected outbound requests");
});

const SIZES = [
  { tag: "1440x900", desk: true, options: { viewport: { width: 1440, height: 900 } } },
  {
    tag: "390x844",
    desk: false,
    options: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  },
];

for (const size of SIZES) {
  describe(`browser at ${size.tag}`, () => {
    let context;
    let page;
    const pageErrors = [];
    const blocked = [];
    const finishedExternal = new Set();

    before(async () => {
      context = await browser.newContext({ ...size.options, reducedMotion: "reduce" });
      if (clock.offsetMs !== 0) await context.addInitScript({ content: clockScript(clock.offsetMs) });
      await context.route(
        (url) => {
          const parsed = new URL(url);
          return parsed.protocol.startsWith("http") && parsed.origin !== worker.origin && !FONT_HOSTS.has(parsed.hostname);
        },
        (route) => {
          blocked.push(route.request().url());
          return route.abort("blockedbyclient");
        },
      );
      page = await context.newPage();
      page.setDefaultTimeout(15000);
      page.on("pageerror", (error) => pageErrors.push(error.message));
      page.on("requestfinished", (request) => {
        const parsed = new URL(request.url());
        if (parsed.protocol.startsWith("http") && parsed.origin !== worker.origin) finishedExternal.add(parsed.hostname);
      });
    });

    after(async () => {
      await context?.close();
    });

    const shot = async (name) => {
      await page.evaluate(() =>
        Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 2000))]),
      );
      await page.waitForTimeout(250);
      const file = `${name}-${size.tag}.png`;
      await page.screenshot({ path: join(shotsDir, file) });
      return file;
    };

    const stopRow = (name) => page.locator(size.desk ? ".rail-stop" : ".stop", { hasText: name }).first();
    const openStop = async (name) => {
      const row = stopRow(name);
      await row.waitFor();
      await row.locator(size.desk ? ".rail-stop-tap" : ".stop-tap").click();
      await page.waitForTimeout(150);
    };

    const privacyHeading = () => page.getByRole("heading", { level: 1, name: "Privacy" });

    test("signed out, open privacy from sign-in and return", async () => {
      await page.goto(worker.origin + "/");
      await page.locator(".signin-local").waitFor();
      await shot("sign-in");
      await page.getByRole("link", { name: "Privacy" }).click();
      await page.waitForURL(worker.origin + "/privacy");
      await privacyHeading().waitFor();
      await shot("privacy");
      await page.screenshot({ path: join(shotsDir, "privacy-full-" + size.tag + ".png"), fullPage: true });
      await page.getByRole("link", { name: "Back to Dayweave" }).click();
      await page.waitForURL(worker.origin + "/");
      await page.locator(".signin-local").waitFor();
    });

    test("sign in via Continue locally", async () => {
      await page.goto(worker.origin + "/");
      await page.locator(".signin-local").waitFor();
      await page.getByRole("button", { name: "Continue locally" }).click();
      await page.waitForFunction(() => document.querySelectorAll(".trip-card").length >= 3);
      assert.equal(await page.locator(".signin-local").count(), 0);
    });

    test("trips list shows the seeded trips", async () => {
      for (const name of ["Kyushu, slowly", "Lisbon in spring", "Kyoto in autumn"]) {
        await page.locator(".trip-card", { hasText: name }).waitFor();
      }
      for (const label of ["HAPPENING NOW", "COMING UP", "PAST"]) {
        await page.getByText(label, { exact: true }).waitFor();
      }
      await shot("trips");
    });

    test("signed in, open privacy from Settings and return", async () => {
      await page.locator(".me-avatar").click();
      await page.locator(".me-menu button", { hasText: "Settings" }).click();
      await page.waitForURL(worker.origin + "/settings");
      const link = page.getByRole("link", { name: "Privacy" });
      await link.scrollIntoViewIfNeeded();
      await shot("settings");
      await link.click();
      await page.waitForURL(worker.origin + "/privacy?from=settings");
      await privacyHeading().waitFor();
      await page.getByRole("link", { name: "Back to Settings" }).click();
      await page.waitForURL(worker.origin + "/settings");
      await page.locator(".settings-content").waitFor();
      await page.getByRole("button", { name: "Back to trips" }).click();
      await page.locator(".trip-card").first().waitFor();
    });

    test("open a trip", async () => {
      await page.locator(".trip-card", { hasText: "Kyushu, slowly" }).locator(".trip-card-body").click();
      await page.waitForURL(new RegExp("/trips/" + ids.kyushu + "$"));
      await page.locator(size.desk ? ".rail-stop" : ".stop").first().waitFor();
      await stopRow("Fukuoka Art Museum").waitFor();
      await shot("trip");
    });

    test("tick Visited and add a note, reload, still there", async () => {
      const stopName = size.desk ? "Shin Shin Tenjin" : "Rec Coffee Yakuin";
      const note = "E2E note at " + size.tag;

      await openStop(stopName);
      await shot("stop-open");

      const visited = page.locator(size.desk ? ".detail-btn" : ".action", { hasText: "Visited" }).first();
      await visited.waitFor();
      const visitedSaved = page.waitForResponse(
        (response) => response.request().method() === "POST" && response.url().endsWith("/visited"),
      );
      // The app re-reads the trip after a write; let that land before the note
      // so the read cannot replace the note while it is being typed.
      const visitedRefresh = page.waitForResponse(
        (response) =>
          response.request().method() === "GET" && response.url().endsWith("/api/trips/" + ids.kyushu),
      );
      await visited.click();
      assert.equal((await visitedSaved).status(), 200);
      await visitedRefresh;
      await page.waitForTimeout(150);

      await page.getByRole("button", { name: /^Add (a )?note$/ }).click();
      await page.locator("#note").fill(note);
      const noteSaved = page.waitForResponse(
        (response) => response.request().method() === "POST" && response.url().endsWith("/note"),
      );
      await page.locator(".note-actions .save").click();
      assert.equal((await noteSaved).status(), 200);
      await shot("note-saved");

      await page.reload();
      await page.locator(size.desk ? ".rail-stop" : ".stop").first().waitFor();
      await openStop(stopName);

      const visitedAfter = page.locator(size.desk ? ".detail-btn" : ".action", { hasText: "Visited" }).first();
      assert.match((await visitedAfter.getAttribute("class")) ?? "", /\bon\b/);
      const noteText = await page
        .locator(size.desk ? ".detail-note" : ".stop-note")
        .first()
        .textContent();
      assert.equal(noteText, note);
      await shot("after-reload");
    });

    test("open the Planner", async () => {
      if (size.desk) {
        await page.locator(".segmented button", { hasText: "Planner" }).click();
      } else {
        await page.locator(".trip-bar-name").click();
        await page.locator(".trip-menu button", { hasText: "Planner" }).click();
      }
      await page.waitForURL(new RegExp("/trips/" + ids.kyushu + "/plan$"));
      await page.locator(".grid-main").waitFor();
      await page.locator(".gcard").first().waitFor();
      await shot("planner");
    });

    test("theme switcher in the user menu", async () => {
      await page.goto(worker.origin + "/");
      await page.locator(".trip-card").first().waitFor();
      const rootTheme = () => page.evaluate(() => document.documentElement.dataset.theme);
      const storedTheme = () => page.evaluate(() => localStorage.getItem("dayweave.theme"));
      const metaColor = () => page.locator('meta[name="theme-color"]').getAttribute("content");
      const openMenu = async () => {
        await page.locator(".me-avatar").click();
        await page.locator(".me-menu").waitFor();
      };
      const choose = async (value) => {
        await page.locator('.me-menu [data-theme-choice="' + value + '"]').click();
      };

      await openMenu();
      assert.equal(await rootTheme(), "light");
      assert.equal(await storedTheme(), null);
      assert.equal(await page.locator('.me-menu [data-theme-choice="system"]').getAttribute("aria-pressed"), "true");

      await choose("dark");
      await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
      assert.equal(await storedTheme(), "dark");
      assert.equal(await metaColor(), "#1F1A15");
      assert.equal(await page.locator('.me-menu [data-theme-choice="dark"]').getAttribute("aria-pressed"), "true");
      assert.equal(
        await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--c-paper").trim()),
        "#1F1A15",
      );

      await page.reload();
      await page.locator(".trip-card").first().waitFor();
      assert.equal(await rootTheme(), "dark");
      assert.equal(await metaColor(), "#1F1A15");

      await openMenu();
      await choose("light");
      await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
      assert.equal(await storedTheme(), "light");
      assert.equal(await metaColor(), "#FBF6EE");
      await page.reload();
      await page.locator(".trip-card").first().waitFor();
      assert.equal(await rootTheme(), "light");

      await openMenu();
      await choose("system");
      await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
      assert.equal(await storedTheme(), null);
      await page.emulateMedia({ colorScheme: "dark" });
      await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
      assert.equal(await metaColor(), "#1F1A15");
      await page.emulateMedia({ colorScheme: "light" });
      await page.waitForFunction(() => document.documentElement.dataset.theme === "light");

      await choose("dark");
      await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
      await page.goto(worker.origin + "/privacy");
      await privacyHeading().waitFor();
      assert.equal(await rootTheme(), "dark");
      assert.equal(await metaColor(), "#1F1A15");
      const privacyColors = await page.evaluate(() => {
        const body = getComputedStyle(document.body);
        return { background: body.backgroundColor, color: body.color };
      });
      assert.equal(privacyColors.background, "rgb(31, 26, 21)");
      assert.equal(privacyColors.color, "rgb(244, 235, 221)");

      await page.goto(worker.origin + "/");
      await page.locator(".trip-card").first().waitFor();
      await openMenu();
      await choose("system");
      await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
      assert.equal(await storedTheme(), null);
    });

    test("no uncaught page errors", () => {
      assert.deepEqual(pageErrors, []);
    });

    test("only fonts reached outside the harness", () => {
      assert.deepEqual(
        [...finishedExternal].filter((host) => !FONT_HOSTS.has(host)),
        [],
        "outside hosts that finished loading: " + [...finishedExternal].join(", "),
      );
      if (process.env.E2E_VERBOSE) console.log("blocked " + blocked.length + " outside request(s)");
    });
  });
}
