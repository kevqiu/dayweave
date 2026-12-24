import { dayweave } from "./icons.ts";
import { CSS as C, FONTS_HREF, SANS, SERIF, themeBootScript, themeCss } from "./tokens.ts";

const CONTACT = "info@dayweave.io";

const mail = `<a href="mailto:${CONTACT}">${CONTACT}</a>`;

const SECTIONS: { title: string; body: string }[] = [
  {
    title: "What we store",
    body: `<p>When you sign in with Google we get and keep your name, email address, whether Google has verified that address, a link to your profile picture, your Google account ID, and the sign-in tokens Google sends us. We do not get your Google password.</p>
<p>While you are signed in we keep a session record. It includes your IP address and your browser's description of itself.</p>
<p>We keep what you and the people on your trips put in: trip names and dates, days, stops, times, notes, what you have marked as visited, places (name, address, map position, opening hours) and where you are staying. We also record who is on each trip and who added or visited a stop.</p>
<p>When someone creates an invite link we keep the link's code, the trip it opens, who made it and when.</p>`,
  },
  {
    title: "Who can see your trips",
    body: `<p>Everyone on a trip can see and edit it, including your notes. They see your name and initials, not your email address.</p>
<p>Anyone who has an invite link can see the trip's name, its month and the first name and initials of the person who invited them. If they sign in, they can join. A link does not expire. It stops working when invites are turned off for the trip.</p>`,
  },
  {
    title: "Cookies and your browser",
    body: `<p>We use cookies to keep you signed in, to complete sign-in with Google, and to remember an invite link you followed until you accept it or close your browser. A sign-in lasts 7 days and is renewed while you keep using Dayweave.</p>
<p>Your units, clock and theme settings are saved only in your browser.</p>
<p>Dayweave has no ads and no analytics or tracking tools.</p>`,
  },
  {
    title: "Your location",
    body: `<p>Your browser asks before sharing your location. Dayweave uses it to show where you are on the map. Once you have allowed it, the map shows your position whenever it is open.</p>
<p>Your position stays in your browser. We do not send it to our server or save it. The dot is drawn on Google's map, and Google loads map images for the area you are looking at, so Google can tell roughly where that is.</p>`,
  },
  {
    title: "Services we use",
    body: `<p><strong>Google sign-in</strong> confirms who you are.</p>
<p><strong>Google Places</strong> finds places. Our server sends Google your search words, IDs of places, and the area of the trip day you are searching from (worked out from the trip's stops or stays, not from your location). If you paste a Google Maps link, our server reads it to find the place.</p>
<p><strong>Google Maps</strong> draws the map in your browser, so Google receives your IP address, browser details and the area shown. Google may use its own cookies.</p>
<p><strong>Google Fonts</strong> supplies the lettering. Your browser downloads it from Google, which receives your IP address and browser details.</p>
<p>Google's handling of this is covered by <a href="https://policies.google.com/privacy">Google's privacy policy</a>.</p>
<p><strong>Cloudflare</strong> runs Dayweave and stores its data. Requests to Dayweave pass through Cloudflare, including your IP address. It keeps request logs for up to 7 days; these can include the web address requested, so a search or an invite link can appear in them. See <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare's privacy policy</a>.</p>
<p><strong>Open-Meteo</strong> provides the weather. Our server sends it approximate positions (to about 11 km) of the stops or stays on your trip days, and the dates. It does not get your name, account or IP address. See <a href="https://open-meteo.com/en/terms">Open-Meteo's terms and privacy</a>.</p>`,
  },
  {
    title: "How long we keep things",
    body: `<p>Your account and trips are kept until they are deleted.</p>
<p>Removing a single stop hides it, but it stays in our database, with its note, until the whole trip is deleted.</p>
<p>The person who created a trip can delete it, which removes its days, stops, notes, stays and invite links. If you leave a trip or are removed from it, what you added stays on the trip.</p>
<p>Signing out ends that session. A session that just expires may leave its record in our database.</p>
<p>Search results are cached for 1 hour and weather for 3 hours.</p>
<p>Deleted data can remain in the database's recovery history for up to 30 days.</p>`,
  },
  {
    title: "Deleting your account",
    body: `<p>You cannot delete your account inside Dayweave yet. To ask us to delete your account and data, email ${mail} from the address you sign in with.</p>`,
  },
  {
    title: "Changes and contact",
    body: `<p>If how Dayweave handles your information changes, we will update this page and the date above.</p>
<p>Questions: ${mail}.</p>`,
  },
];

/**
 * The public privacy page. No artboard draws it; it borrows the sign-in
 * screen's paper, type and brand row. Plain HTML apart from the theme boot
 * script, so it opens signed out and for a store reviewer alike.
 */
export function privacyPage(fromSettings = false): string {
  const back = fromSettings
    ? `<a class="back" href="/settings">&#8249; Back to Settings</a>`
    : `<a class="back" href="/">&#8249; Back to Dayweave</a>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="${C.paper}">
<script>${themeBootScript()}</script>
<title>Privacy / Dayweave</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(dayweave())}">
<link rel="stylesheet" href="${FONTS_HREF}">
<style>
${themeCss()}
:root { color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }
* { box-sizing: border-box; }
body { margin: 0; background: ${C.paper}; color: ${C.ink}; font-family: ${SANS}; }
main { max-width: 640px; margin: 0 auto; padding: 24px 26px 48px; }
a { color: ${C.link}; font-weight: 600; }
a:focus-visible { outline: 2px solid ${C.brand}; outline-offset: 3px; }
.back { display: inline-block; padding: 6px 0; font-size: 13px; text-decoration: none; }
.brand { display: flex; align-items: center; gap: 12px; margin-top: 22px; font-family: ${SERIF}; font-size: 23px; color: ${C.brand}; }
h1 { font-family: ${SERIF}; font-size: 31px; font-weight: 500; letter-spacing: -0.015em; line-height: 1.12; margin: 14px 0 0; }
h2 { font-family: ${SERIF}; font-size: 19px; font-weight: 500; margin: 0 0 8px; }
section { border-top: 1px solid ${C.line}; margin-top: 22px; padding-top: 20px; }
p { font-size: 14px; line-height: 1.6; color: ${C.inkSoft}; margin: 10px 0 0; overflow-wrap: break-word; }
strong { color: ${C.ink}; font-weight: 600; }
.updated { font-size: 12.5px; color: ${C.grey}; }
</style>
</head>
<body>
<main>
${back}
<div class="brand">${dayweave({ size: 40 })}<span>Dayweave</span></div>
<h1>Privacy</h1>
<p class="updated">Last updated December 23, 2026</p>
<p>Dayweave is a shared map of your trips. This page says what it stores, what it sends to other services, and how long things are kept.</p>
${SECTIONS.map((s) => `<section>\n<h2>${s.title}</h2>\n${s.body}\n</section>`).join("\n")}
</main>
</body>
</html>`;
}
