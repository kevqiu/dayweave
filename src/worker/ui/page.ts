import { CLIENT } from "./client.ts";
import * as icons from "./icons.ts";
import { cardMap, mapBackground, signInMap } from "./map.ts";
import { lookPinIcon, mapStyle } from "./gmap.ts";
import { PLAN_CLIENT } from "./plan-client.ts";
import { HOURS_CLIENT } from "./hours-client.ts";
import { styles } from "./styles.ts";
import { COLOR as C, CSS as V, DAY_PALETTE, DAY_BLACK, FONTS_HREF, themeBootScript } from "./tokens.ts";

/**
 * The document.
 *
 * Icons and the drawn map are rendered here, server side, and handed to the
 * client as markup. That keeps every SVG in `icons.ts` and `map.ts`, where
 * they can be checked against the artboard they came from, rather than
 * scattered through the script.
 */

/** Each icon in the size and colour the artboard that uses it specifies. */
function iconSet(): Record<string, string> {
  return {
    globe: icons.globe({ size: 16, color: V.inkSoft }),
    dayweave: icons.dayweave({ size: 40 }),
    search: icons.search({ size: 17, color: V.inkSoft }),
    searchLight: icons.search({ size: 14, color: V.onBrand }),
    close: icons.close({ size: 17, color: V.inkSoft }),
    plus: icons.plus({ size: 15, color: V.inkSoft }),
    plusGrey: icons.plus({ size: 14, color: V.grey, width: 2.6 }),
    // The plus on a free slot and in the Plan view's time gutter, both 11px
    // in design/PlannerMobile.dc.html.
    plusTiny: icons.plus({ size: 11, color: V.faint, width: 2.6 }),
    chevron: icons.chevron({ size: 13, color: V.chevronInk }),
    chevronLeft: icons.chevronLeft({ size: 17, color: V.inkSoft }),
    chevronSmall: icons.chevron({ size: 11, color: V.chevronInk }),
    calendar: icons.calendar({ size: 15, color: V.inkSoft }),
    invite: icons.invite({ size: 15, color: V.inkSoft }),
    navigateLight: icons.navigate({ size: 12, color: V.onBrand }),
    // View in Maps, in the Planner's popover, at the size of its neighbours.
    navigateInk: icons.navigate({ size: 15, color: V.inkSoft }),
    check: icons.check({ size: 12, color: V.inkSoft }),
    checkOn: icons.check({ size: 12, color: V.todayInk }),
    pencil: icons.pencil({ size: 12, color: V.inkSoft }),
    // The pencil on a day header, which opens its name and its colour.
    pencilDay: icons.pencil({ size: 12, color: V.greyer }),
    house: icons.lodgingHouse({ size: 15, color: V.chevronInk }),
    pencilInk: icons.pencil({ size: 15, color: V.inkSoft }),
    houseInk: icons.house({ size: 14, color: V.inkSoft }),
    kebab: icons.kebab({ size: 15, color: V.inkSoft }),
    // Opening hours: the struck clock on a row's second line and on the
    // notice, and the plain clock in the Planner's popover.
    clockOff: icons.clockOff({ size: 10, color: V.shut }),
    clockOffNotice: icons.clockOff({ size: 13, color: V.shut }),
    clock: icons.clock({ size: 11, color: V.grey }),
    // After a stop's name when it has a note: the row's size, and the
    // smaller one for the Planner's cards and the To be planned list.
    note: icons.scroll({ size: 11, color: V.grey }),
    noteSmall: icons.scroll({ size: 10, color: V.grey }),
    grip: icons.grip({ color: V.gripInk }),
    gripDark: icons.grip({ color: V.inkSoft }),
    trash: icons.trash({ size: 15, color: V.trashInk }),
    // Behind a row swiped left: its time, its note, and taking it off.
    swipeClock: icons.clock({ size: 16, color: V.inkSoft }),
    swipeNote: icons.pencil({ size: 16, color: V.inkSoft }),
    swipeTrash: icons.trash({ size: 16, color: V.card }),
    door: icons.door({ size: 15, color: "currentColor" }),
    frameAll: icons.frameAll({ size: 17, color: V.inkSoft }),
    locate: icons.locate({ size: 18, color: V.inkSoft }),
    bowl: icons.bowl({ size: 17, color: V.greenStroke }),
    bowlGrey: icons.bowl({ size: 17, color: V.greyStroke }),
    pinDot: icons.pinDot({ size: 17, color: V.yellowStroke }),
    pinChip: icons.pin({ size: 12, color: V.pinChipInk }),
    pinFaint: icons.pin({ size: 12, color: V.pinFaintInk }),
    star: icons.star({ size: 15, color: V.todayInk }),
    chevronRight: icons.chevronRight({ size: 14, color: V.chevronInk }),
    grid: icons.grid({ size: 16, color: V.inkSoft }),
    arrowLeft: icons.arrowLeft({ size: 16, color: V.inkSoft }),
    arrowLeftSoft: icons.arrowLeft({ size: 16, color: V.inkSoft, width: 2.2 }),
    pinInk: icons.pinDot({ size: 16, color: V.ink }),
    checkGreen: icons.check({ size: 14, color: V.todayInk }),
    // design/Members.dc.html: the chain beside "Anyone with this link".
    chain: icons.link({ size: 17, color: V.inkSoft }),
    // SignIn draws it at 14px in #A59C90.
    shield: icons.shield({ size: 14, color: V.shieldInk }),
    // Google's, at the size of the circle the artboard drew around a letter.
    googleG: icons.googleG({ size: 18 }),
    // The roof on a bed: cream inside a pin, the day's own green in a row.
    houseWhite: icons.house({ size: 13, color: V.pinRoof }),
    // In a row's chip the roof takes the chip's own colour, so it is drawn in
    // the bed green rather than inheriting a stroke it cannot inherit.
    houseHue: icons.house({ size: 11, color: V.lodgingInk }),
    // The search row that makes a stop with no place behind it.
    pencilGrey: icons.pencil({ size: 16, color: V.pinChipInk }),
    checkSwatch: icons.check({ size: 12, color: V.swatchTick, width: 3 }),
    // The same tick on the white swatch, where cream on cream is invisible.
    checkSwatchInk: icons.check({ size: 12, color: V.swatchPaleInk, width: 3 }),
    trashSmall: icons.trash({ size: 13, color: V.trashInk }),
    // The weather chip on a day header, one per sky, and its droplet.
    wx_sun: icons.wxSun({ size: 13 }),
    wx_part: icons.wxPart({ size: 13 }),
    wx_cloud: icons.wxCloud({ size: 13 }),
    wx_rain: icons.wxRain({ size: 13 }),
    wx_snow: icons.wxSnow({ size: 13 }),
    wx_storm: icons.wxStorm({ size: 13 }),
    drop: icons.drop({ size: 8 }),
  };
}

const FAVICON = `data:image/svg+xml,${encodeURIComponent(icons.dayweave())}`;

export function page(mapsKey = "", localDev = false): string {
  const boot = {
    icons: iconSet(),
    map: mapBackground(),
    cardMap: cardMap(),
    signInMap: signInMap(),
  };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="${C.paper}">
<script>${themeBootScript()}</script>
<title>Dayweave</title>
<meta name="description" content="Weave your way to somewhere new. Map the places you dream of, plan each day, and explore together with Dayweave.">
<meta name="application-name" content="Dayweave">
<meta name="apple-mobile-web-app-title" content="Dayweave">
<meta property="og:site_name" content="Dayweave">
<meta property="og:title" content="Dayweave — Weave your way to somewhere new">
<meta property="og:description" content="Map the places you dream of, plan each day, and explore together.">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="Dayweave — Weave your way to somewhere new">
<meta name="twitter:description" content="Map the places you dream of, plan each day, and explore together.">
<link rel="icon" type="image/svg+xml" href="${FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS_HREF}">
<style>${styles()}</style>
</head>
<body>
<div id="frame"></div>
<script>
window.__ICONS__ = ${JSON.stringify(boot.icons)};
window.__MAP__ = ${JSON.stringify(boot.map)};
window.__CARD_MAP__ = ${JSON.stringify(boot.cardMap)};
window.__SIGNIN_MAP__ = ${JSON.stringify(boot.signInMap)};
// Provisioned and deployed (INFRA.md item 5). Empty only if the binding is,
// and then the drawn map stands in — as it also does if the script does not
// load within 8 seconds.
window.__MAPS_KEY__ = ${JSON.stringify(mapsKey)};
window.__LOCAL_DEV__ = ${JSON.stringify(localDev)};
window.__MAP_STYLE__ = ${JSON.stringify(mapStyle("light"))};
window.__MAP_STYLE_DARK__ = ${JSON.stringify(mapStyle("dark"))};
window.__LOOK_PIN__ = ${JSON.stringify(lookPinIcon())};
// The accuracy circle around where you are: blue while live, grey once not.
window.__HERE__ = ${JSON.stringify({ live: C.here, stale: C.faint })};
// The nine swatches a day's pencil offers: the palette, then white.
window.__DAY_SWATCHES__ = ${JSON.stringify([...DAY_PALETTE, DAY_BLACK])};
</script>
<!-- The Plan view's arithmetic, checked against src/lib/plan.ts by a test. -->
<script>${PLAN_CLIENT}</script>
<!-- Opening hours, checked against src/lib/hours.ts by a test. -->
<script>${HOURS_CLIENT}</script>
<script type="module">
${CLIENT}
</script>
</body>
</html>`;
}
