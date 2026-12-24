/**
 * Design tokens, copied out of `design/*.dc.html`.
 *
 * The artboards are the specification (see CLAUDE.md), so every value here is
 * transcribed rather than chosen. If one of these looks wrong, the artboard is
 * what to check, and the artboard wins.
 *
 * `COLOR` is the light palette the artboards draw. `DARK_COLOR` is the dark
 * palette: no artboard draws it, so it is built from the same warm paper
 * vocabulary rather than a neutral grey. `CSS` turns both into the custom
 * properties `styles.ts` and `privacy.ts` read, so a colour is changed here and
 * nowhere else.
 */

export const COLOR = {
  brand: "#B78B26",
  brandLight: "#E8C45B",
  brandWash: "#FBF1CF",
  brandButton: "#F5DE91",
  brandSolid: "#D5AB38",
  brandInk: "#514936",
  /** Text and icons sitting on a brand-coloured button. */
  onBrand: "#33302B",
  /** Page ground, on every phone artboard. */
  paper: "#FBF6EE",
  /** A raised card or a field sitting on the paper. */
  card: "#FFFCF6",
  /** A selected row, an open day header, the "on trip" row. */
  highlight: "#F6EFE2",
  /** The map ground and the muted tiles behind an icon. */
  map: "#EFE8DB",
  mapFill: "#F0E9DC",

  ink: "#33302B",
  inkSoft: "#6B645B",
  grey: "#9A9184",
  greyer: "#A8A093",
  meta: "#A0978A",
  faint: "#B9AFA0",

  line: "#F1E9DA",
  border: "#E9DFCE",
  borderWarm: "#E4D9C5",
  sheetEdge: "#EFE6D6",

  /** Terracotta: the caret, the owner avatar, the bias circle. */
  accent: "#C4826A",
  /** Link text. */
  link: "#514936",

  /** Status, PLAN.md section 7. Pin fill carries status and nothing else. */
  today: "#6F9A6B",
  ahead: "#E0B355",
  done: "#BDB4A7",
  todayRing: "#E4EEE1",
  aheadRing: "#F8EECF",
  doneRing: "#EFE9DF",

  todayInk: "#4E7A4B",
  aheadInk: "#96752F",

  /** The tile behind a food icon in the search list, and its stroke. */
  greenTile: "#E4EEE1",
  greenStroke: "#4E7A4B",
  yellowTile: "#F8EECF",
  yellowStroke: "#96752F",
  greyTile: "#F0E9DC",
  greyStroke: "#A59C90",

  /**
   * The warm attention card: the pending invite at the top of
   * `design/Trips.dc.html`, and the day header a drag is hovering over. Not an
   * error and not a success — something is waiting for you.
   */
  noticeBg: "#FCF6E6",
  noticeBorder: "#DCC58A",
  noticeInk: "#97803F",

  /**
   * A stop at a time its place is shut. The ink the app already writes
   * "Remove from list" in, rather than a red: the day palette goes all the way
   * round the wheel and starts on one, so a red flag would read as day one.
   * The struck-through clock beside it is what carries the meaning.
   */
  shut: "#A06B52",

  /** The bucket that is not a day. */
  unplanned: "#94897A",

  /**
   * The weather chip on a day header, `design/weather-options.html` option B.
   * The rain ink is the avatar blue (#6E8CA8) taken darker so a 10.5px
   * percentage reads; blue because rain is water, and it sits nowhere near
   * the day palette's own blue at chip size. The sun is the ahead yellow
   * taken warmer, and the bolt is the brand gold.
   */
  wxRain: "#4F7392",
  wxSun: "#C48F12",
  wxCloud: "#8C8479",
  wxBolt: "#B78B26",

  /**
   * Where you are on the map, and its pulse. A light sky blue, kept well
   * lighter than the day palette's #1976D2 so the dot never reads as a day.
   */
  here: "#5BAEEA",

  /** Initials on an avatar circle. */
  avatarInk: "#FFF9F0",
  /** The cream ring around a map pin or day dot. */
  pinRing: "#FFFCF6",
  dayRing: "#FFFCF6",
  /** The roof on an accommodation pin. */
  pinRoof: "#FFFCF6",
  /** The bed mark in a row, and the bed pin when its day is not open. */
  bed: "#202124",
  bedInk: "#202124",

  /** Destructive actions. */
  danger: "#963F32",
  dangerBg: "#963F32",
  dangerInk: "#FFFFFF",
  toastBorder: "#E0C2B4",
  toastInk: "#8A5230",

  /** Notes and secondary prose. */
  noteInk: "#736C62",
  noteBar: "#E0D5BF",
  detailNoteInk: "#55504A",

  /** Planner cards and columns. */
  gcardBg: "#FFFAE9",
  gcardBorder: "#E9DAB2",
  gcardDoneBorder: "#DFD6C7",
  gcardNowBg: "#E9F1E6",
  gcardNowBorder: "#C6DBC2",
  gcardUntimedBorder: "#DFD3BE",
  gcardTitleDone: "#8C8479",
  gcardTitleNow: "#35502F",
  gcardSub: "#817969",
  gcardSubNow: "#6C8A66",
  gcolToday: "#FBF5E9",
  nowDot: "#3F6B4A",

  /** The Move to day suggestion card. */
  bestBg: "#F2F7F0",
  bestBorder: "#BFD4BB",
  bestShape: "#7A7268",
  bestDetail: "#5E7A5C",
  bestPreviewBorder: "#C6D6C2",
  bestPreviewOn: "#E4EEE1",

  /** Accommodation cards and the hours bar. */
  lodgingBg: "#EEF4EC",
  lodgingBorder: "#CBDCC6",
  lodgingInk: "#3F6B4A",
  hoursOpenBorder: "#CBDCC6",

  /** Calendar and form fields. */
  calInk: "#4A443C",
  calOff: "#CFC6B8",
  focusBlue: "#1976D2",

  /** Small surfaces and secondary lines that were literal in the stylesheet. */
  tripCardMapBg: "#E9F1E6",
  progressTrack: "#EFE6D6",
  toggleOff: "#E4D9C5",
  moreBg: "#EFE7DA",
  moreInk: "#8C8479",
  grabber: "#DCD1BD",
  grabberFull: "#C9BDA6",
  dashed: "#C7B98F",
  droppableBg: "#FCF6E6",
  dropHereInk: "#96752F",
  pickPastInk: "#B5ACA0",
  pickOtherCity: "#C08A6E",
  tripBarSub: "#8C8479",
  modalSub: "#8C8479",
  signinSub: "#8C8479",
  segmentedInk: "#8C8479",
  linkUrl: "#8C8479",
  dateTilePastInk: "#8C8479",
  resultFarMeta: "#A8A093",

  /** Icons whose colour is baked into the SVG at page render. */
  shieldInk: "#A59C90",
  pinChipInk: "#8C8479",
  pinFaintInk: "#A59C90",
  chevronInk: "#A59C90",
  gripInk: "#A59C90",
  trashInk: "#B08070",
  swatchPaleInk: "#33302B",
  swatchTick: "#FFFCF6",

  /** The drawn map, the trip-card strip and the sign-in scene. */
  mapPark: "#E2E9D7",
  mapWater: "#D9E4E3",
  mapWaterLabel: "#7C9491",
  mapGrid: "#E7DFD0",
  mapRoad: "#FCF9F2",
  mapRoadHighway: "#FFFCF6",
  cardMapWater: "#D4E4D0",
  cardMapRoad: "#F4F9F2",
  trailPark: "#E2E9D7",
  trailWater: "#D9E4E3",
  trailGrid: "#E3DCCD",
  trailRoad: "#FFFCF6",
  trailSurface: "#ADA394",
  trailNumberInk: "#FFFFFF",

  /** The map legend's two fixed swatches. */
  legendOther: "#8C8C4C",
  legendDone: "#BDB4A7",

  /** Translucent surfaces. */
  mapChipBg: "rgba(255,252,246,0.94)",
  tripCardDayBg: "rgba(255,252,246,0.92)",
  paperFade: "rgba(251,246,238,0)",
  scrim: "rgba(51,48,43,0.34)",
  scrimLight: "rgba(51,48,43,0.22)",
  trayScrim: "rgba(51,48,43,0.14)",
  backdrop: "#33302B80",
  biasFill: "rgba(196,130,106,0.06)",
  pinHalo: "rgba(111,154,107,0.20)",
  gshutStripe: "rgba(160,107,82,0.10)",
} as const;

/**
 * The dark palette. Warm charcoal paper, cream ink, the same terracotta and
 * gold accents, and the same day, status and avatar colours so a colour keeps
 * meaning across themes. Every text pair is checked for 4.5:1 in
 * `src/worker/__tests__/theme.test.ts`.
 */
export const DARK_COLOR: { [K in keyof typeof COLOR]: string } = {
  brand: "#D9B04A",
  brandLight: "#C9A24A",
  brandWash: "#3A3122",
  brandButton: "#E8C45B",
  brandSolid: "#D5AB38",
  brandInk: "#E8C45B",
  onBrand: "#1F1A15",
  paper: "#1F1A15",
  card: "#2A231C",
  highlight: "#342B22",
  map: "#262019",
  mapFill: "#2C251D",

  ink: "#F4EBDD",
  inkSoft: "#CFC2B0",
  grey: "#B0A391",
  greyer: "#A99C8A",
  meta: "#A69A88",
  faint: "#A69A88",

  line: "#3A3128",
  border: "#463B2F",
  borderWarm: "#514436",
  sheetEdge: "#40362B",

  accent: "#D99A80",
  link: "#E8C08A",

  today: "#6F9A6B",
  ahead: "#E0B355",
  done: "#BDB4A7",
  todayRing: "#263326",
  aheadRing: "#3A3220",
  doneRing: "#322D26",

  todayInk: "#9CCB96",
  aheadInk: "#E8C46A",

  greenTile: "#263326",
  greenStroke: "#9CCB96",
  yellowTile: "#3A3220",
  yellowStroke: "#E8C46A",
  greyTile: "#322D26",
  greyStroke: "#B5ACA0",

  noticeBg: "#332B1E",
  noticeBorder: "#6B5A32",
  noticeInk: "#E0C27A",

  shut: "#E0A58A",
  unplanned: "#B5A896",

  wxRain: "#8FB6D6",
  wxSun: "#E8B84A",
  wxCloud: "#B5ACA0",
  wxBolt: "#E8C45B",
  here: "#6FC0FF",

  avatarInk: "#1F1A15",
  pinRing: "#FFFCF6",
  dayRing: "#FFFCF6",
  pinRoof: "#FFFCF6",
  bed: "#202124",
  bedInk: "#E8DCC8",

  danger: "#F0A08A",
  dangerBg: "#8F3B2E",
  dangerInk: "#FFF9F0",
  toastBorder: "#6B4A3A",
  toastInk: "#F0B89A",

  noteInk: "#C9BDAE",
  noteBar: "#4D4134",
  detailNoteInk: "#D6CABB",

  gcardBg: "#332C20",
  gcardBorder: "#5A4A2A",
  gcardDoneBorder: "#4A4238",
  gcardNowBg: "#263326",
  gcardNowBorder: "#3E5A3A",
  gcardUntimedBorder: "#4D4134",
  gcardTitleDone: "#C9BDAE",
  gcardTitleNow: "#B8D9B0",
  gcardSub: "#B5A896",
  gcardSubNow: "#9CCB96",
  gcolToday: "#262019",
  nowDot: "#8FCB8A",

  bestBg: "#263326",
  bestBorder: "#3E5A3A",
  bestShape: "#B5A896",
  bestDetail: "#A8CFA2",
  bestPreviewBorder: "#3E5A3A",
  bestPreviewOn: "#2E3D2C",

  lodgingBg: "#263326",
  lodgingBorder: "#3E5A3A",
  lodgingInk: "#A8CFA2",
  hoursOpenBorder: "#3E5A3A",

  calInk: "#E8DCC8",
  calOff: "#A69A88",
  focusBlue: "#6FA8FF",

  tripCardMapBg: "#263326",
  progressTrack: "#3E352B",
  toggleOff: "#4D4134",
  moreBg: "#3E352B",
  moreInk: "#B5A896",
  grabber: "#5A4E40",
  grabberFull: "#6B5D4C",
  dashed: "#6B5A32",
  droppableBg: "#332B1E",
  dropHereInk: "#E8C46A",
  pickPastInk: "#A69A88",
  pickOtherCity: "#E0A58A",
  tripBarSub: "#B5A896",
  modalSub: "#B5A896",
  signinSub: "#B5A896",
  segmentedInk: "#B5A896",
  linkUrl: "#B5A896",
  dateTilePastInk: "#B5A896",
  resultFarMeta: "#A69A88",

  shieldInk: "#A99C8A",
  pinChipInk: "#B5A896",
  pinFaintInk: "#A99C8A",
  chevronInk: "#A99C8A",
  gripInk: "#A99C8A",
  trashInk: "#E0A58A",
  swatchPaleInk: "#33302B",
  swatchTick: "#FFFCF6",

  mapPark: "#2A3326",
  mapWater: "#243033",
  mapWaterLabel: "#8FB6D6",
  mapGrid: "#3A332A",
  mapRoad: "#4A4036",
  mapRoadHighway: "#554A3E",
  cardMapWater: "#2E3D2C",
  cardMapRoad: "#4A4036",
  trailPark: "#2A3326",
  trailWater: "#243033",
  trailGrid: "#3A332A",
  trailRoad: "#4A4036",
  trailSurface: "#8A7F72",
  trailNumberInk: "#FFFFFF",

  legendOther: "#B5B36A",
  legendDone: "#C9C0B2",

  mapChipBg: "rgba(42,36,30,0.94)",
  tripCardDayBg: "rgba(42,36,30,0.92)",
  paperFade: "rgba(31,26,21,0)",
  scrim: "rgba(0,0,0,0.55)",
  scrimLight: "rgba(0,0,0,0.38)",
  trayScrim: "rgba(0,0,0,0.35)",
  backdrop: "#000000A6",
  biasFill: "rgba(217,154,128,0.12)",
  pinHalo: "rgba(111,154,107,0.30)",
  gshutStripe: "rgba(224,165,138,0.16)",
};

const kebab = (key: string) => key.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase());

/** `var(--c-...)` for every token, so the stylesheet never names a colour. */
export const CSS = Object.fromEntries(
  Object.keys(COLOR).map((key) => [key, `var(--c-${kebab(key)})`]),
) as { [K in keyof typeof COLOR]: string };

/** The custom properties for both themes, emitted once at the top of a stylesheet. */
export function themeCss(): string {
  const declarations = (palette: Record<string, string>) =>
    Object.entries(palette)
      .map(([key, value]) => `--c-${kebab(key)}: ${value};`)
      .join(" ");
  return `:root { ${declarations(COLOR)} }\n:root[data-theme="dark"] { ${declarations(DARK_COLOR)} }`;
}

export const THEME_STORAGE_KEY = "dayweave.theme";
export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

/** System is the default and follows the device; Light and Dark are explicit. */
export function resolveTheme(preference: string | null | undefined, systemDark: boolean): ResolvedTheme {
  if (preference === "light" || preference === "dark") return preference;
  return systemDark ? "dark" : "light";
}

/**
 * Runs in the head before the stylesheet paints, so the saved theme is on the
 * root element before the first frame. It also follows the device live while
 * the preference is System. No backticks or template substitutions: it is
 * embedded in the page template.
 */
export function themeBootScript(): string {
  return (
    "(function () {" +
    ' var KEY = "' + THEME_STORAGE_KEY + '";' +
    ' var LIGHT = "' + COLOR.paper + '";' +
    ' var DARK = "' + DARK_COLOR.paper + '";' +
    " var root = document.documentElement;" +
    ' var meta = document.querySelector(\'meta[name="theme-color"]\');' +
    ' var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;' +
    " function read() {" +
    '  try { var value = localStorage.getItem(KEY); return value === "light" || value === "dark" ? value : "system"; }' +
    '  catch (error) { return "system"; }' +
    " }" +
    " function resolve(preference) {" +
    '  if (preference === "light" || preference === "dark") return preference;' +
    '  return media && media.matches ? "dark" : "light";' +
    " }" +
    " function apply() {" +
    "  var preference = read();" +
    "  var theme = resolve(preference);" +
    '  root.setAttribute("data-theme", theme);' +
    "  root.style.colorScheme = theme;" +
    "  window.__THEME__ = theme;" +
    "  window.__THEME_PREF__ = preference;" +
    '  if (meta) meta.setAttribute("content", theme === "dark" ? DARK : LIGHT);' +
    " }" +
    " function changed() {" +
    "  apply();" +
    "  if (typeof window.__onThemeChange === \"function\") window.__onThemeChange();" +
    " }" +
    " window.__applyTheme = apply;" +
    " window.__setThemePreference = function (preference) {" +
    '  try { if (preference === "system") localStorage.removeItem(KEY); else localStorage.setItem(KEY, preference); }' +
    "  catch (error) {}" +
    "  changed();" +
    " };" +
    " apply();" +
    " if (media) {" +
    '  var follow = function () { if (read() === "system") changed(); };' +
    '  if (media.addEventListener) media.addEventListener("change", follow);' +
    "  else if (media.addListener) media.addListener(follow);" +
    " }" +
    "})();"
  );
}

/** WCAG relative luminance, for the contrast checks in the theme tests. */
export function relativeLuminance(hex: string): number {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((part) => part + part).join("") : value.slice(0, 6);
  const channels = [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16) / 255);
  const linear = channels.map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4),
  );
  return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
}

export function contrastRatio(a: string, b: string): number {
  const first = relativeLuminance(a);
  const second = relativeLuminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/** The day palette follows red, orange, yellow, green, blue, indigo, violet. */
export const DAY_PALETTE = [
  "#E53935",
  "#EF6C00",
  "#D4A000",
  "#239447",
  "#1976D2",
  "#4936B5",
  "#963DB8",
] as const;

/** A dark neutral swatch with room for a white label and perimeter. */
export const DAY_BLACK = "#202124";

const hslHex = (h: number, s: number, l: number): string => {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const hex = (n: number) =>
    Math.round(n * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${hex(f(0))}${hex(f(8))}${hex(f(4))}`.toUpperCase();
};

/**
 * The colour day `index` is born with.
 *
 * The first seven come out of the palette in order. Past that a trip is long
 * enough that no fixed list would cover it, so the hue is stepped by the
 * golden angle — which is the standard way of picking colours that keep
 * landing far from the ones already used rather than clumping, and is stable
 * per index so the server and the browser never disagree about day twelve.
 * Saturation and lightness are held at the palette's own, so a generated
 * colour sits beside a chosen one without looking louder.
 */
export function dayColor(index: number): string {
  const at = Math.max(0, Math.floor(index));
  if (at < DAY_PALETTE.length) return DAY_PALETTE[at] as string;
  const hue = (152 + (at - DAY_PALETTE.length + 1) * 137.508) % 360;
  return hslHex(hue, 0.7, 0.43);
}

/**
 * Avatar colours, in the order the artboards hand them out: the owner is
 * terracotta, then blue, violet, mauve.
 *
 * On a trip they are dealt in that order, by when each person joined — see
 * `peopleOfTrip` in `store.ts`. That is what the artboards draw, and it is
 * also the only way two people are certain to be different circles.
 */
export const AVATAR_COLORS = ["#C4826A", "#6E8CA8", "#8A83AE", "#A87A93"] as const;

/**
 * A colour for somebody who is not being shown as part of a trip — the avatar
 * for yourself in the Trips bar, and anyone whose membership is not to hand.
 * Stable per person, and it can collide, which is why it is not what a trip
 * uses.
 */
export function avatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length] as string;
}

/**
 * A circle for somebody on a trip you are not on yet.
 *
 * `design/Trips.dc.html` draws your own avatar in the bar as terracotta always
 * — `.me-avatar` is the accent, not a dealt colour — and draws the inviter on
 * the pending card as `#6E8CA8`. That is not where Mika sits on her own trip;
 * on her trip she is first, which is terracotta. It is that terracotta is
 * already taken on this screen, by you, and two people in one 32px circle each
 * is exactly what the dealt colours exist to prevent.
 *
 * So the card deals from the palette with the accent skipped, and a second
 * inviter is still a different circle from the first.
 */
export function guestAvatarColor(index: number): string {
  const rest = AVATAR_COLORS.slice(1);
  return rest[((index % rest.length) + rest.length) % rest.length] as string;
}

/** Every phone artboard is this size, and clips. */
export const FRAME = { width: 375, height: 667 } as const;

export const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Figtree:wght@400;500;600;700&display=swap";

/** Newsreader for names and titles, Figtree for everything else. */
export const SERIF = 'Fraunces, Georgia, serif';
export const SANS = 'Figtree, "Helvetica Neue", sans-serif';
