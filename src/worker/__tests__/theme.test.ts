import { describe, expect, it } from "vitest";
import { CLIENT } from "../ui/client.ts";
import { mapStyle, lookPinIcon } from "../ui/gmap.ts";
import { page } from "../ui/page.ts";
import { privacyPage } from "../ui/privacy.ts";
import { styles } from "../ui/styles.ts";
import {
  AVATAR_COLORS,
  COLOR,
  CSS,
  DARK_COLOR,
  DAY_BLACK,
  DAY_PALETTE,
  THEME_STORAGE_KEY,
  contrastRatio,
  relativeLuminance,
  resolveTheme,
  themeBootScript,
  themeCss,
} from "../ui/tokens.ts";

function liftClient(names: readonly string[]): string {
  return names
    .map((name) => {
      const at = [`\nfunction ${name}(`, `\nconst ${name} =`]
        .map((form) => CLIENT.indexOf(form))
        .find((i) => i >= 0);
      if (at === undefined) throw new Error(`the client no longer defines ${name}`);
      let depth = 0;
      let i = at;
      for (; i < CLIENT.length; i++) {
        const ch = CLIENT[i];
        if (ch === "{") depth++;
        else if (ch === "}") {
          depth--;
          if (depth === 0) break;
        }
      }
      const end = CLIENT[i + 1] === ";" ? i + 2 : i + 1;
      return CLIENT.slice(at, end);
    })
    .join("\n");
}

function runDayInk(theme: "light" | "dark", hex: string): string {
  const source = liftClient(["themeColor", "dayInk"]);
  const document = { documentElement: { dataset: { theme } } };
  const getComputedStyle = () => ({
    getPropertyValue: (name: string) => (name === "--c-card" ? DARK_COLOR.card : ""),
  });
  const dayInk = new Function("document", "getComputedStyle", source + "\nreturn dayInk;")(
    document,
    getComputedStyle,
  ) as (value: string) => string;
  return dayInk(hex);
}

function runPreference(options: { stored?: string | null; theme?: "light" | "dark"; setTheme?: boolean } = {}) {
  const source = liftClient(["themePreference", "chooseTheme", "mapStyles"]);
  const store = new Map<string, string>();
  if (options.stored !== null && options.stored !== undefined) store.set(THEME_STORAGE_KEY, options.stored);
  const localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  };
  const focused: string[] = [];
  const button = { focus: () => focused.push("button") };
  const document = {
    documentElement: { dataset: { theme: options.theme ?? "light" } },
    querySelector: () => button,
  };
  const calls: string[] = [];
  const window: Record<string, unknown> = {
    __MAP_STYLE__: "light-style",
    __MAP_STYLE_DARK__: "dark-style",
  };
  if (options.setTheme) {
    window.__setThemePreference = (preference: string) => calls.push(preference);
  }
  let renders = 0;
  const render = () => {
    renders++;
  };
  const api = new Function(
    "window",
    "document",
    "localStorage",
    "render",
    source + "\nreturn { themePreference, chooseTheme, mapStyles };",
  )(window, document, localStorage, render) as {
    themePreference: () => string;
    chooseTheme: (preference: string) => void;
    mapStyles: () => unknown;
  };
  return { api, store, calls, focused, renders: () => renders };
}

function runBoot(options: {
  stored?: string | null;
  systemDark?: boolean;
  throwStorage?: boolean;
  meta?: boolean;
  matchMedia?: boolean;
} = {}) {
  const attrs: Record<string, string> = {};
  const root = {
    dataset: {} as Record<string, string>,
    style: {} as Record<string, string>,
    attrs,
    setAttribute(name: string, value: string) {
      attrs[name] = value;
      if (name.startsWith("data-")) root.dataset[name.slice(5)] = value;
    },
  };
  const metaAttrs: Record<string, string> = {};
  const meta = options.meta === false
    ? null
    : {
        attrs: metaAttrs,
        setAttribute(name: string, value: string) {
          metaAttrs[name] = value;
        },
      };
  const listeners: (() => void)[] = [];
  const media = {
    matches: options.systemDark ?? false,
    addEventListener: (type: string, listener: () => void) => {
      if (type === "change") listeners.push(listener);
    },
  };
  const store = new Map<string, string>();
  if (options.stored !== null && options.stored !== undefined) store.set(THEME_STORAGE_KEY, options.stored);
  const localStorage = {
    getItem(key: string) {
      if (options.throwStorage) throw new Error("storage blocked");
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      if (options.throwStorage) throw new Error("storage blocked");
      store.set(key, value);
    },
    removeItem(key: string) {
      if (options.throwStorage) throw new Error("storage blocked");
      store.delete(key);
    },
  };
  const window: Record<string, unknown> = {
    __onThemeChange: null,
  };
  if (options.matchMedia !== false) window.matchMedia = () => media;
  const document = {
    documentElement: root,
    querySelector: (selector: string) => (selector === 'meta[name="theme-color"]' ? meta : null),
  };
  new Function("window", "document", "localStorage", themeBootScript())(window, document, localStorage);
  return { window, root, meta, metaAttrs, media, store, listeners };
}

describe("theme tokens", () => {
  it("defines the same keys in both palettes and in the CSS map", () => {
    expect(Object.keys(DARK_COLOR).sort()).toEqual(Object.keys(COLOR).sort());
    expect(Object.keys(CSS).sort()).toEqual(Object.keys(COLOR).sort());
    for (const key of Object.keys(COLOR)) {
      const kebab = key.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase());
      expect(CSS[key as keyof typeof CSS]).toBe(`var(--c-${kebab})`);
    }
  });

  it("emits both palettes as custom properties", () => {
    const css = themeCss();
    expect(css).toContain(`--c-paper: ${COLOR.paper};`);
    expect(css).toContain(`--c-paper: ${DARK_COLOR.paper};`);
    expect(css).toContain(':root[data-theme="dark"]');
  });

  it("keeps the light palette and day colours unchanged", () => {
    expect(COLOR.paper).toBe("#FBF6EE");
    expect(COLOR.card).toBe("#FFFCF6");
    expect(COLOR.ink).toBe("#33302B");
    expect(COLOR.brand).toBe("#B78B26");
    expect(COLOR.gcardTitleDone).toBe("#8C8479");
    expect(COLOR.calOff).toBe("#CFC6B8");
    expect(COLOR.meta).toBe("#A0978A");
    expect(COLOR.faint).toBe("#B9AFA0");
    expect(COLOR.pickPastInk).toBe("#B5ACA0");
    expect(COLOR.resultFarMeta).toBe("#A8A093");
    expect(DAY_PALETTE).toEqual(["#E53935", "#EF6C00", "#D4A000", "#239447", "#1976D2", "#4936B5", "#963DB8"]);
    expect(DAY_BLACK).toBe("#202124");
  });

  it("resolves System from the device and explicit choices from the preference", () => {
    expect(resolveTheme(null, false)).toBe("light");
    expect(resolveTheme(undefined, true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("nonsense", true)).toBe("dark");
  });

  it("computes WCAG luminance and contrast", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#FFFFFF")).toBeCloseTo(1, 5);
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
  });
});

describe("dark palette contrast", () => {
  const text = [
    "ink",
    "inkSoft",
    "grey",
    "greyer",
    "meta",
    "faint",
    "link",
    "brandInk",
    "todayInk",
    "aheadInk",
    "shut",
    "unplanned",
    "wxRain",
    "wxSun",
    "wxCloud",
    "wxBolt",
    "noteInk",
    "detailNoteInk",
    "gcardTitleDone",
    "gcardTitleNow",
    "gcardSub",
    "gcardSubNow",
    "calInk",
    "calOff",
    "pickPastInk",
    "pickOtherCity",
    "tripBarSub",
    "modalSub",
    "signinSub",
    "segmentedInk",
    "linkUrl",
    "dateTilePastInk",
    "resultFarMeta",
    "moreInk",
    "dropHereInk",
    "noticeInk",
    "lodgingInk",
    "bestDetail",
    "bestShape",
    "toastInk",
    "pinChipInk",
    "pinFaintInk",
    "chevronInk",
    "gripInk",
    "shieldInk",
    "mapWaterLabel",
  ] as const;
  const surfaces = [
    "paper",
    "card",
    "highlight",
    "map",
    "gcolToday",
    "doneRing",
    "gcardBg",
    "gcardNowBg",
    "noticeBg",
    "bestBg",
    "lodgingBg",
    "greenTile",
    "yellowTile",
    "greyTile",
    "brandWash",
    "droppableBg",
  ] as const;

  it("keeps every text token at 4.5:1 on every surface", () => {
    for (const ink of text) {
      for (const surface of surfaces) {
        const ratio = contrastRatio(DARK_COLOR[ink], DARK_COLOR[surface]);
        expect(ratio, `${ink} on ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("keeps button, avatar, status and weather text readable", () => {
    expect(contrastRatio(DARK_COLOR.onBrand, DARK_COLOR.brandButton)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(DARK_COLOR.dangerInk, DARK_COLOR.dangerBg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(DARK_COLOR.avatarInk, DARK_COLOR.accent)).toBeGreaterThanOrEqual(4.5);
    for (const avatar of AVATAR_COLORS) {
      expect(contrastRatio(DARK_COLOR.avatarInk, avatar), avatar).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio(DARK_COLOR.todayInk, DARK_COLOR.greenTile)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(DARK_COLOR.aheadInk, DARK_COLOR.yellowTile)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(DARK_COLOR.noticeInk, DARK_COLOR.noticeBg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(DARK_COLOR.brandInk, DARK_COLOR.brandWash)).toBeGreaterThanOrEqual(4.5);
    for (const ink of ["wxRain", "wxSun", "wxCloud", "wxBolt"] as const) {
      expect(contrastRatio(DARK_COLOR[ink], DARK_COLOR.paper), ink).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(DARK_COLOR[ink], DARK_COLOR.card), ink).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("the theme boot script", () => {
  it("has no template syntax of its own", () => {
    expect(themeBootScript()).not.toContain("`");
    expect(themeBootScript()).not.toContain("${");
  });

  it("defaults to System and follows the device", () => {
    const light = runBoot();
    expect(light.window.__THEME__).toBe("light");
    expect(light.window.__THEME_PREF__).toBe("system");
    expect(light.root.dataset.theme).toBe("light");
    expect(light.root.style.colorScheme).toBe("light");
    expect(light.metaAttrs.content).toBe(COLOR.paper);

    const dark = runBoot({ systemDark: true });
    expect(dark.window.__THEME__).toBe("dark");
    expect(dark.root.dataset.theme).toBe("dark");
    expect(dark.root.style.colorScheme).toBe("dark");
    expect(dark.metaAttrs.content).toBe(DARK_COLOR.paper);
  });

  it("applies a saved choice over the device and ignores invalid values", () => {
    expect(runBoot({ stored: "dark", systemDark: false }).window.__THEME__).toBe("dark");
    expect(runBoot({ stored: "light", systemDark: true }).window.__THEME__).toBe("light");
    expect(runBoot({ stored: "system", systemDark: true }).window.__THEME__).toBe("dark");
    expect(runBoot({ stored: "sepia", systemDark: true }).window.__THEME__).toBe("dark");
  });

  it("follows the device live while System is chosen", () => {
    const boot = runBoot();
    let changes = 0;
    boot.window.__onThemeChange = () => changes++;
    boot.media.matches = true;
    boot.listeners[0]!();
    expect(boot.window.__THEME__).toBe("dark");
    expect(boot.root.dataset.theme).toBe("dark");
    expect(changes).toBe(1);
    boot.media.matches = false;
    boot.listeners[0]!();
    expect(boot.window.__THEME__).toBe("light");
    expect(changes).toBe(2);
  });

  it("does not let the device override an explicit choice", () => {
    const boot = runBoot({ stored: "dark", systemDark: false });
    boot.media.matches = false;
    boot.listeners[0]!();
    expect(boot.window.__THEME__).toBe("dark");
  });

  it("saves and clears the preference through the setter", () => {
    const boot = runBoot();
    let changes = 0;
    boot.window.__onThemeChange = () => changes++;
    (boot.window.__setThemePreference as (preference: string) => void)("dark");
    expect(boot.store.get(THEME_STORAGE_KEY)).toBe("dark");
    expect(boot.window.__THEME__).toBe("dark");
    expect(boot.metaAttrs.content).toBe(DARK_COLOR.paper);
    expect(changes).toBe(1);

    (boot.window.__setThemePreference as (preference: string) => void)("light");
    expect(boot.store.get(THEME_STORAGE_KEY)).toBe("light");
    expect(boot.window.__THEME__).toBe("light");
    expect(boot.metaAttrs.content).toBe(COLOR.paper);
    expect(changes).toBe(2);

    (boot.window.__setThemePreference as (preference: string) => void)("system");
    expect(boot.store.has(THEME_STORAGE_KEY)).toBe(false);
    expect(boot.window.__THEME__).toBe("light");
    expect(changes).toBe(3);
  });

  it("survives blocked storage, a missing meta tag and no matchMedia", () => {
    const blocked = runBoot({ throwStorage: true, systemDark: true });
    expect(blocked.window.__THEME__).toBe("dark");
    expect(() => (blocked.window.__setThemePreference as (preference: string) => void)("light")).not.toThrow();
    expect(blocked.window.__THEME__).toBe("dark");

    const noMeta = runBoot({ meta: false, systemDark: true });
    expect(noMeta.window.__THEME__).toBe("dark");

    const noMedia = runBoot({ matchMedia: false });
    expect(noMedia.window.__THEME__).toBe("light");
  });
});

describe("the client's theme helpers", () => {
  it("leaves day colours alone in light and lifts them to 4.5:1 in dark", () => {
    for (const hex of [...DAY_PALETTE, DAY_BLACK]) {
      expect(runDayInk("light", hex)).toBe(hex);
      const lifted = runDayInk("dark", hex);
      expect(lifted, hex).toMatch(/^#[0-9a-f]{6}$/);
      expect(contrastRatio(lifted, DARK_COLOR.card), hex).toBeGreaterThanOrEqual(4.5);
    }
    expect(runDayInk("dark", "not-a-colour")).toBe("not-a-colour");
  });

  it("reads the saved preference and falls back to System", () => {
    expect(runPreference().api.themePreference()).toBe("system");
    expect(runPreference({ stored: "dark" }).api.themePreference()).toBe("dark");
    expect(runPreference({ stored: "light" }).api.themePreference()).toBe("light");
    expect(runPreference({ stored: "sepia" }).api.themePreference()).toBe("system");
  });

  it("hands the choice to the boot setter and keeps focus on the menu button", () => {
    const run = runPreference({ setTheme: true });
    run.api.chooseTheme("dark");
    expect(run.calls).toEqual(["dark"]);
    expect(run.focused).toEqual(["button"]);
    expect(run.renders()).toBe(0);
  });

  it("falls back to storage and a render when the boot setter is absent", () => {
    const run = runPreference();
    run.api.chooseTheme("dark");
    expect(run.store.get(THEME_STORAGE_KEY)).toBe("dark");
    expect(run.renders()).toBe(1);
    expect(run.focused).toEqual(["button"]);
    run.api.chooseTheme("system");
    expect(run.store.has(THEME_STORAGE_KEY)).toBe(false);
    expect(run.renders()).toBe(2);
  });

  it("picks the map style for the current theme", () => {
    expect(runPreference({ theme: "light" }).api.mapStyles()).toBe("light-style");
    expect(runPreference({ theme: "dark" }).api.mapStyles()).toBe("dark-style");
  });

  it("puts System, Light and Dark in the user menu", () => {
    expect(CLIENT).toContain('data-theme-choice');
    expect(CLIENT).toContain('choice("system", "System")');
    expect(CLIENT).toContain('choice("light", "Light")');
    expect(CLIENT).toContain('choice("dark", "Dark")');
    expect(CLIENT).toContain("window.__onThemeChange");
  });
});

describe("the pages and stylesheet", () => {
  it("runs the boot script before the stylesheet and the app on the main page", () => {
    const html = page();
    const bootAt = html.indexOf(themeBootScript());
    expect(bootAt).toBeGreaterThan(-1);
    expect(html.indexOf('meta name="theme-color"')).toBeLessThan(bootAt);
    expect(bootAt).toBeLessThan(html.indexOf("<style>"));
    expect(bootAt).toBeLessThan(html.indexOf('<script type="module">'));
    expect(html).toContain(themeCss());
    expect(html).toContain("window.__MAP_STYLE_DARK__");
  });

  it("gives the privacy page the same boot script and dark palette", () => {
    const html = privacyPage();
    const bootAt = html.indexOf(themeBootScript());
    expect(bootAt).toBeGreaterThan(-1);
    expect(html.indexOf('meta name="theme-color"')).toBeLessThan(bootAt);
    expect(bootAt).toBeLessThan(html.indexOf("<style>"));
    expect(html).toContain(themeCss());
    expect(html).toContain(':root[data-theme="dark"] { color-scheme: dark; }');
    expect(html).toContain("var(--c-paper)");
    expect(html).toContain("Your units, clock and theme settings are saved only in your browser.");
  });

  it("emits the theme variables and dark overrides in the stylesheet", () => {
    const css = styles();
    expect(css).toContain(themeCss());
    expect(css).toContain(":root { color-scheme: light; }");
    expect(css).toContain(':root[data-theme="dark"] { color-scheme: dark; }');
    expect(css).toContain(".me-theme-choice");
    expect(css).toContain('[data-theme="dark"] .gcol.past');
    expect(css).toContain("var(--c-paper)");
  });

  it("gives Google Maps a dark style without changing the light one", () => {
    expect(mapStyle()).toEqual(mapStyle("light"));
    expect(mapStyle("dark")).not.toEqual(mapStyle("light"));
    expect(JSON.stringify(mapStyle("light"))).toContain(COLOR.mapFill);
    expect(JSON.stringify(mapStyle("dark"))).toContain(DARK_COLOR.mapFill);
    expect(lookPinIcon()).toContain(encodeURIComponent(COLOR.card));
  });
});
