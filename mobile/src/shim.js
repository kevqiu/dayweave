import { SocialLogin } from "@capgo/capacitor-social-login";

const IOS_CLIENT_ID = "1034596355389-i69svk0ruqsm2lmiueokllf5sjjk702i.apps.googleusercontent.com";
const SIGNED_IN = "prototype.signedIn";
const NOTICE = "prototype.notice";
const data = window.__PROTOTYPE__;
const realFetch = window.fetch.bind(window);

const redact = (text) => String(text).replace(/AIza[\w-]+/g, "AIza***").replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, "jwt***");
const report = (line) => console.log("DW-DIAG " + redact(line));

for (const level of ["error", "warn"]) {
  const original = console[level].bind(console);
  console[level] = (...args) => {
    const text = redact(args.map(String).join(" "));
    original(text);
    report("console." + level + " " + text);
    const refused = /Google Maps JavaScript API error: (\w+)/.exec(text);
    if (refused) notice("Google Maps refused: " + refused[1]);
  };
}
window.gm_authFailure = () => report("gm_authFailure: Google rejected the Maps key for " + location.origin);
document.addEventListener("securitypolicyviolation", (e) => report("csp violation " + e.blockedURI));
window.addEventListener("unhandledrejection", (e) => report("unhandled rejection " + (e.reason?.stack || e.reason)));
window.addEventListener("error", (e) => report("page error " + (e.message || e.target?.src || "unknown")), true);

function notice(text) {
  const show = () => {
    const el = document.createElement("div");
    el.textContent = text;
    el.style.cssText = "position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 8px);z-index:9999;padding:10px 12px;border-radius:10px;background:#2b2722;color:#fffcf6;font:500 14px system-ui;text-align:center";
    el.onclick = () => el.remove();
    document.body.append(el);
    setTimeout(() => el.remove(), 8000);
  };
  if (document.body) show();
}

const signedIn = () => localStorage.getItem(SIGNED_IN) !== null;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

async function googleSignIn() {
  await SocialLogin.initialize({ google: { iOSClientId: IOS_CLIENT_ID, mode: "online" } });
  const { result } = await SocialLogin.login({ provider: "google", options: {} });
  if (!result?.idToken) throw new Error("Google sign-in finished without an ID token");
  report("google sign-in completed, ID token received");
  localStorage.setItem(SIGNED_IN, "google");
  localStorage.setItem(NOTICE, "Google sign-in completed. ID token received.");
}

function find(stopId) {
  for (const trip of Object.values(data.trips)) {
    for (const list of [...trip.days.map((day) => day.stops), trip.unplanned]) {
      const index = list.findIndex((stop) => stop.id === stopId);
      if (index !== -1) return { trip, list, index, stop: list[index] };
    }
  }
  return null;
}

function writeStop(stopId, action, body) {
  const at = find(stopId);
  if (!at) return json({ error: "no such stop" }, 404);
  if (action === "move") {
    const target = body.dayId ? at.trip.days.find((day) => day.id === body.dayId)?.stops : at.trip.unplanned;
    if (!target) return json({ error: "no such day" }, 404);
    at.list.splice(at.index, 1);
    const after = body.afterStopId === undefined ? target.length : target.findIndex((stop) => stop.id === body.afterStopId) + 1;
    target.splice(after, 0, at.stop);
    if (body.startTime !== undefined) at.stop.time = body.startTime;
  } else if (action === "delete") at.list.splice(at.index, 1);
  else Object.assign(at.stop, body);
  return json({ ok: true });
}

async function api(path, method, body) {
  if (path === "/api/auth/sign-in/social") {
    try {
      await googleSignIn();
    } catch (error) {
      report("google sign-in failed: " + error.message);
      return json({ error: error.message }, 400);
    }
    return json({ url: "/" });
  }
  if (path === "/api/auth/sign-out") {
    if (localStorage.getItem(SIGNED_IN) === "google") await SocialLogin.logout({ provider: "google" }).catch(() => {});
    localStorage.removeItem(SIGNED_IN);
    return json({ ok: true });
  }
  if (path === "/api/invite/pending") return json({ invite: null });
  if (!signedIn()) return json({ error: "sign in first" }, 401);
  if (path === "/api/trips" && method === "GET") return json(data.list);

  let match = /^\/api\/trips\/([^/]+)(\/people|\/weather)?$/.exec(path);
  if (match && method === "GET" && data.trips[match[1]]) {
    if (match[2] === "/weather") return json({ days: {} });
    return json(match[2] ? data.people[match[1]] : data.trips[match[1]]);
  }
  match = /^\/api\/stops\/([^/]+)\/(move-options|move|visited|note|title|time|delete)$/.exec(path);
  if (match) return match[2] === "move-options" ? json(data.moves[match[1]]) : writeStop(match[1], match[2], body);
  return json({ error: "Not in the prototype" }, 501);
}

window.fetch = (input, options = {}) => {
  if (typeof input !== "string" || !input.startsWith("/api/")) return realFetch(input, options);
  const path = input.split("?")[0];
  return api(path, options.method || "GET", options.body ? JSON.parse(options.body) : {});
};

async function probe() {
  report("origin=" + location.origin + " href=" + location.href + " referrer=" + JSON.stringify(document.referrer));
  report("userAgent=" + navigator.userAgent);
  if (!data.probe) return;
  for (const url of ["https://httpbin.org/headers", "https://postman-echo.com/headers"]) {
    try {
      const { headers } = await (await realFetch(url)).json();
      const sent = Object.fromEntries(Object.entries(headers).filter(([name]) => /^(origin|referer)$/i.test(name)));
      report("headers an https server sees (" + new URL(url).host + "): " + JSON.stringify(sent));
      return;
    } catch (error) {
      report("header echo failed " + url + " " + error.message);
    }
  }
}

let checks = 0;
const mapCheck = setInterval(() => {
  const host = document.getElementById("gmap");
  if (!host) return;
  const tiles = [...host.querySelectorAll("img")].filter((img) => /googleapis\.com|google\.com\/maps/.test(img.src));
  const refused = host.querySelector(".gm-err-container");
  report("map google=" + Boolean(window.google?.maps) + " tiles=" + tiles.length + " canvas=" + host.querySelectorAll("canvas").length + " error=" + (refused ? refused.textContent : "none"));
  if (++checks === 5) clearInterval(mapCheck);
}, 3000);

// The web styles leave no room for the status bar. Without this the headers sit under the clock.
const inset = document.createElement("style");
inset.textContent = "body{background:#fbf7ee}#frame{margin-top:env(safe-area-inset-top);height:calc(100dvh - env(safe-area-inset-top))!important}";

window.addEventListener("DOMContentLoaded", () => {
  document.head.append(inset);
  probe();
  const text = localStorage.getItem(NOTICE);
  localStorage.removeItem(NOTICE);
  if (text) notice(text);
  if (signedIn()) return;
  const skip = document.createElement("button");
  skip.textContent = "Prototype: skip sign-in";
  skip.style.cssText = "position:fixed;right:12px;top:calc(env(safe-area-inset-top) + 8px);z-index:9999;padding:8px 12px;border-radius:999px;border:1px solid #c9bfb0;background:#fffcf6;color:#2b2722;font:500 13px system-ui";
  skip.onclick = () => {
    localStorage.setItem(SIGNED_IN, "skipped");
    location.replace("/");
  };
  document.body.append(skip);
});
