import { COLOR as C } from "./tokens.ts";

/**
 * The icons, transcribed from the artboards.
 *
 * Each one keeps the exact path, stroke width and line caps its artboard uses,
 * because that is what makes a 12px icon read correctly. Size and colour are
 * the only things a caller sets.
 */

interface IconOptions {
  size?: number;
  color?: string;
  width?: number;
}

const svg = (
  body: string,
  { size = 16, color = "var(--c-ink-soft)", width = 2 }: IconOptions,
  extra = "",
) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${width}" ${extra}>${body}</svg>`;

/** PlaceSearch: the search field, and the Find a place button. */
export const search = (o: IconOptions = {}) =>
  svg(
    `<circle cx="11" cy="11" r="7"></circle><path d="M16.5 16.5L21 21"></path>`,
    { width: 2.1, ...o },
    'stroke-linecap="round"',
  );

/** PlaceSearch: clearing the field. NewTrip: closing the screen. */
export const close = (o: IconOptions = {}) =>
  svg(`<path d="M6 6l12 12M18 6L6 18"></path>`, { width: 2.2, ...o }, 'stroke-linecap="round"');

/** The map pin, used for the bias chip and the "on trip" tile. */
export const pin = (o: IconOptions = {}) =>
  svg(
    `<path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z"></path>`,
    { ...o },
    'stroke-linejoin="round"',
  );

/** The same pin with a hole, which marks a place already on the trip. */
export const pinDot = (o: IconOptions = {}) =>
  svg(
    `<path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z"></path><circle cx="12" cy="10" r="2.4"></circle>`,
    { width: 1.9, ...o },
    'stroke-linejoin="round"',
  );

/** A bowl of ramen: the food tile on a search row. */
export const bowl = (o: IconOptions = {}) =>
  svg(
    `<path d="M4 10h16M5 10a7 7 0 0 1 14 0M6 14h12M7 18h10"></path>`,
    { width: 1.9, ...o },
    'stroke-linecap="round"',
  );

/** A link: the chain beside "Anyone with this link" in Members. */
/** Members: the chain beside "Anyone with this link". 1.9, as drawn. */
export const link = (o: IconOptions = {}) =>
  svg(
    `<path d="M9.5 14.5l5-5M8 16H6.5a4.5 4.5 0 0 1 0-9H8M16 8h1.5a4.5 4.5 0 0 1 0 9H16"></path>`,
    { width: 1.9, ...o },
    'stroke-linecap="round"',
  );

export const plus = (o: IconOptions = {}) =>
  svg(`<path d="M12 5v14M5 12h14"></path>`, { width: 2.3, ...o }, 'stroke-linecap="round"');

export const chevron = (o: IconOptions = {}) =>
  svg(
    `<polyline points="6 9 12 15 18 9"></polyline>`,
    { width: 2.4, color: "var(--c-chevron-ink)", ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

/** Back, on a screen that has a bar of its own. `design/Members.dc.html`. */
export const chevronLeft = (o: IconOptions = {}) =>
  svg(
    `<polyline points="15 6 9 12 15 18"></polyline>`,
    { width: 2.2, ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

export const calendar = (o: IconOptions = {}) =>
  svg(
    `<rect x="3" y="4" width="18" height="17" rx="2.5"></rect><path d="M8 2v4M16 2v4M3 10h18"></path>`,
    { ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

/** Inviting someone: a person with a plus. */
export const invite = (o: IconOptions = {}) =>
  svg(
    `<circle cx="9.5" cy="8" r="3.4"></circle><path d="M3.2 19.5a6.6 6.6 0 0 1 12.6 0M18.5 8.5v5M21 11h-5"></path>`,
    { width: 1.9, ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

export const navigate = (o: IconOptions = {}) =>
  svg(
    `<polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>`,
    { width: 2.2, ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

export const check = (o: IconOptions = {}) =>
  svg(
    `<polyline points="20 6 9 17 4 12"></polyline>`,
    { width: 2.6, ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

export const pencil = (o: IconOptions = {}) =>
  svg(
    `<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"></path>`,
    { ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

/** A clock, for a place's opening hours. */
export const clock = (o: IconOptions = {}) =>
  svg(
    `<circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5V12l3 2"></path>`,
    { width: 2.1, ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

/** The same clock struck through: a stop at a time its place is shut. */
export const clockOff = (o: IconOptions = {}) =>
  svg(
    `<circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5V12l3 2"></path><path d="M4 4l16 16"></path>`,
    { width: 2.1, ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

/**
 * A rolled scroll with two lines on it: the stop has a note. Drawn after a
 * stop's name on a row or a card, so a note can be found without opening
 * every stop to look.
 */
export const scroll = (o: IconOptions = {}) =>
  svg(
    `<path d="M19 17V5a2 2 0 0 0-2-2H4"></path><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"></path><path d="M15 8h-5"></path><path d="M15 12h-5"></path>`,
    { width: 2, ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

export const kebab = ({ size = 15, color = "var(--c-ink-soft)" }: IconOptions = {}) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}"><circle cx="12" cy="5" r="1.5"></circle><circle cx="12" cy="12" r="1.5"></circle><circle cx="12" cy="19" r="1.5"></circle></svg>`;

/**
 * The drag handle on a stop row: two columns of three dots. The artboard dims
 * it to 0.4 in the list and shows it at full strength on the card in the air.
 */
export const grip = ({ color = "var(--c-grip-ink)" }: IconOptions = {}) =>
  `<svg width="11" height="15" viewBox="0 0 12 16" style="flex-shrink:0;opacity:${
    (color === "#A59C90" || color === "var(--c-grip-ink)") ? "0.4" : "1"
  }"><g fill="${color}"><circle cx="3.5" cy="3" r="1.3"></circle><circle cx="8.5" cy="3" r="1.3"></circle><circle cx="3.5" cy="8" r="1.3"></circle><circle cx="8.5" cy="8" r="1.3"></circle><circle cx="3.5" cy="13" r="1.3"></circle><circle cx="8.5" cy="13" r="1.3"></circle></g></svg>`;

export const door = (o: IconOptions = {}) =>
  svg(
    `<path d="M4 21h16M6 21V3h12v18M6 3l8 3v15"></path><path d="M11 12v2"></path>`,
    o,
    'stroke-linecap="round" stroke-linejoin="round"',
  );

export const trash = (o: IconOptions = {}) =>
  svg(
    `<path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"></path>`,
    { color: "var(--c-trash-ink)", ...o },
    'stroke-linecap="round"',
  );

/** The layers and locate buttons on the map. */
export const layers = (o: IconOptions = {}) =>
  svg(
    `<polygon points="12 2 22 8.5 12 15 2 8.5 12 2"></polygon><polyline points="2 15.5 12 22 22 15.5"></polyline>`,
    { width: 1.9, ...o },
    'stroke-linejoin="round"',
  );

export const locate = ({ size = 18, color = "var(--c-ink-soft)" }: IconOptions = {}) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.9"><circle cx="12" cy="12" r="7"></circle><circle cx="12" cy="12" r="2" fill="${color}" stroke="none"></circle><path d="M12 1v3M12 20v3M1 12h3M20 12h3" stroke-linecap="round"></path></svg>`;

/**
 * Zooming back out until the whole trip is in the frame.
 *
 * The artboard's second map control is a layers button, which had nothing
 * behind it: PLAN.md section 2 turns Google's own layers off and there is no
 * second basemap to switch to. The useful control at that size is the one
 * that undoes a pan — four corners closing on what is inside them.
 */
export const frameAll = (o: IconOptions = {}) =>
  svg(
    `<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"></path>`,
    { width: 2, ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

/**
 * A roof, which is what `design/Planner.dc.html` puts in the gutter of its
 * lodging row. The same shape marks the Accommodations tab on the sheet.
 */
export const lodgingHouse = (o: IconOptions = {}) =>
  svg(
    `<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"></path>`,
    { width: 1.9, color: "var(--c-chevron-ink)", ...o },
    'stroke-linejoin="round"',
  );

/** MoveToDay: the star on the BEST FIT card. */
export const star = (o: IconOptions = {}) =>
  svg(
    `<path d="M12 2l2.6 6.3 6.8.5-5.2 4.4 1.6 6.6L12 16.7 6.2 19.8l1.6-6.6L2.6 8.8l6.8-.5L12 2z"></path>`,
    { width: 2.1, color: "var(--c-today-ink)", ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

/** The disclosure on a day someone can move a stop to. */
export const chevronRight = (o: IconOptions = {}) =>
  svg(
    `<polyline points="9 6 15 12 9 18"></polyline>`,
    { width: 2.4, color: "var(--c-chevron-ink)", ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

/** TripMenu: the day grid behind Plan view. */
export const grid = (o: IconOptions = {}) =>
  svg(
    `<rect x="3" y="4" width="18" height="17" rx="2.5"></rect><path d="M8 2v4M16 2v4M3 10h18M9 10v11M15 10v11"></path>`,
    { width: 1.9, ...o },
    'stroke-linejoin="round"',
  );

/** TripMenu: back to the trip list. */
export const arrowLeft = (o: IconOptions = {}) =>
  svg(
    `<path d="M19 12H5M11 18l-6-6 6-6"></path>`,
    { ...o },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

/**
 * The tab icon: a plane, flat and filled rather than drawn in line like the
 * rest of this file. No artboard specifies it — it is browser chrome, not a
 * screen — so it is the one icon here whose colour is its own.
 */
export const airplane = ({ size = 32, color = C.brand }: IconOptions = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}"><path d="M12 .9c1.15 0 1.95 1.7 1.95 3.9v4.4l9.35 5.4V17l-9.35-2.7v5l2.75 2.05v1.85L12 21.9l-4.7 1.3v-1.85l2.75-2.05v-5L.7 17v-2.4l9.35-5.4V4.8C10.05 2.6 10.85.9 12 .9z"/></svg>`;
/** SignIn: the shield beside the line about what we ask for. */
export const shield = (o: IconOptions = {}) =>
  svg(
    `<path d="M12 22s8-3.5 8-10V5.5L12 2 4 5.5V12c0 6.5 8 10 8 10z"></path>`,
    { width: 1.9, ...o },
    'stroke-linejoin="round"',
  );

/**
 * Google's own G, which is the one thing on the sign-in screen we do not get
 * to draw.
 *
 * PLAN.md section 5 said the dashed circle in `design/SignIn.dc.html` was a
 * placeholder and that Google ships the real mark. This is that mark: the four
 * official paths, unaltered. Their branding terms require the logo as supplied
 * — not recoloured, not restyled, not redrawn — so it is the one icon here
 * that takes no colour and does not go through `svg()`, which paints a stroke.
 *
 * The size is the artboard's 22px circle. The mark itself has no padding of
 * its own, so it is drawn a shade smaller and centred by the button.
 */
export const googleG = ({ size = 18 }: { size?: number } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 48 48">` +
  `<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>` +
  `<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>` +
  `<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>` +
  `<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>` +
  `</svg>`;

/** The roof on an accommodation pin, and in the row's chip. */
export const house = ({ size = 12, color = "var(--c-pin-roof)" }: IconOptions = {}) =>
  svg(
    `<path d="M4 11.5L12 5l8 6.5"></path><path d="M6.5 10.5V19h11v-8.5"></path>`,
    { size, color, width: 2.2 },
    'stroke-linecap="round" stroke-linejoin="round"',
  );

export const dayweave = ({ size = 32, color = C.brand }: IconOptions = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none"><path d="M7 13a9 9 0 0 1 18 0" fill="${C.brandLight}"/><path d="M5 16H22C27 16 27 22 21 22H12C7 22 7 28 12 28H20" stroke="${color}" stroke-width="4" stroke-linecap="round"/><circle cx="25" cy="28" r="2" fill="${color}"/></svg>`;

export const globe = (o: IconOptions = {}) => svg(`<circle cx="12" cy="12" r="9"></circle><ellipse cx="12" cy="12" rx="4" ry="9"></ellipse><path d="M3 12h18"></path>`, o);

/**
 * The weather chip's skies, `design/weather-options.html`. Two-tone, so the
 * colours are fixed here rather than passed: a sun in the sun's colour, a
 * cloud in grey, rain and snow in the rain blue.
 */
const wx = (size: number, body: string) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const cloudLow = `<path stroke="var(--c-wx-cloud)" d="M17.5 19H8a5 5 0 1 1 1.2-9.86A6 6 0 0 1 20.9 11 4 4 0 0 1 17.5 19z"></path>`;
const cloudHigh = `<path stroke="var(--c-wx-cloud)" d="M17.5 15H8a4.5 4.5 0 1 1 1.1-8.86A5.5 5.5 0 0 1 20.2 8 3.6 3.6 0 0 1 17.5 15z"></path>`;

export const wxSun = ({ size = 13 }: { size?: number } = {}) =>
  wx(size, `<g stroke="var(--c-wx-sun)"><circle cx="12" cy="12" r="4.2"></circle><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"></path></g>`);
export const wxPart = ({ size = 13 }: { size?: number } = {}) =>
  wx(size, `<path stroke="var(--c-wx-sun)" d="M8 3v1.5M3.2 5.2l1 1M1.8 10h1.5M5 11.7a3.6 3.6 0 0 1 6.3-4"></path><path stroke="var(--c-wx-cloud)" d="M17.5 20H9.5a4 4 0 1 1 .9-7.9A5 5 0 0 1 20 13.3 3.4 3.4 0 0 1 17.5 20z"></path>`);
export const wxCloud = ({ size = 13 }: { size?: number } = {}) => wx(size, cloudLow);
export const wxRain = ({ size = 13 }: { size?: number } = {}) =>
  wx(size, `${cloudHigh}<path stroke="var(--c-wx-rain)" d="M8 18l-1 3M12.5 18l-1 3M17 18l-1 3"></path>`);
export const wxStorm = ({ size = 13 }: { size?: number } = {}) =>
  wx(size, `${cloudHigh}<path stroke="var(--c-wx-bolt)" d="M13 15.5l-2.5 3.5h3l-2 3.5"></path>`);
export const wxSnow = ({ size = 13 }: { size?: number } = {}) =>
  wx(size, `${cloudHigh}<path stroke="var(--c-wx-rain)" stroke-width="2.6" d="M8 18.5v.01M12 20.5v.01M16 18.5v.01M10 22v.01M14 22v.01"></path>`);

/** The droplet ahead of the chance of rain, so 10% under a sun still reads as rain. */
export const drop = ({ size = 8 }: { size?: number } = {}) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z" fill="var(--c-wx-rain)"></path></svg>`;
