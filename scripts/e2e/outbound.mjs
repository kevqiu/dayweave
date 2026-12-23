// Every request the Worker makes to the outside lands here. Known hosts are
// stubbed, all others refused, so the harness never reaches Google,
// Open-Meteo or the live account.
import { Response } from "miniflare";
import { PLACES } from "./places.mjs";

const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
export const codeFor = (who) => b64(who);

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export async function outbound(request, log) {
  const url = new URL(request.url);
  const at = url.hostname + url.pathname;

  if (at === "oauth2.googleapis.com/token") {
    const sent = new URLSearchParams(await request.text());
    const code = sent.get("code") ?? "";
    let who;
    try {
      who = JSON.parse(Buffer.from(code, "base64url").toString());
    } catch {
      log("STUB google token -> 400 (no harness code)");
      return json({ error: "invalid_grant", error_description: "harness: expected a base64url user code" }, 400);
    }
    log("STUB google token " + who.email);
    const now = Math.floor(Date.now() / 1000);
    return json({
      access_token: "at-" + who.sub,
      refresh_token: "rt-" + who.sub,
      expires_in: 3599,
      token_type: "Bearer",
      scope: "openid email profile",
      id_token:
        b64({ alg: "RS256", kid: "harness" }) +
        "." +
        b64({
          ...who,
          email_verified: true,
          iss: "https://accounts.google.com",
          aud: sent.get("client_id") ?? "local-e2e.apps.googleusercontent.com",
          iat: now,
          exp: now + 3599,
        }) +
        ".signature",
    });
  }

  if (url.hostname === "places.googleapis.com") {
    if (!request.headers.get("x-goog-api-key") || !request.headers.get("x-goog-fieldmask")) {
      return json({ error: { message: "stub: key and field mask are required" } }, 400);
    }
    if (url.pathname === "/v1/places:searchText") {
      const body = JSON.parse(await request.text());
      const words = String(body.textQuery ?? "").toLowerCase().split(/\s+/).filter(Boolean);
      const hits = PLACES.filter((place) => {
        const hay = (
          place.displayName.text +
          " " +
          place.primaryTypeDisplayName.text +
          " " +
          place.addressComponents[0].longText
        ).toLowerCase();
        return words.every((word) => hay.includes(word));
      }).slice(0, body.maxResultCount ?? 20);
      log("STUB places search " + JSON.stringify(body.textQuery) + " -> " + hits.length);
      return json({ places: hits });
    }
    const hit = PLACES.find((place) => url.pathname === "/v1/places/" + place.id);
    log("STUB places details " + url.pathname + (hit ? "" : " -> 404"));
    return hit ? json(hit) : json({ error: { message: "stub: no such place" } }, 404);
  }

  if (at === "api.open-meteo.com/v1/forecast") {
    const lats = (url.searchParams.get("latitude") ?? "").split(",").filter(Boolean);
    const from = Date.parse(url.searchParams.get("start_date") ?? "");
    const to = Date.parse(url.searchParams.get("end_date") ?? "");
    if (!lats.length || !Number.isFinite(from) || !Number.isFinite(to)) {
      return json({ error: true, reason: "stub: latitude, start_date and end_date are required" }, 400);
    }
    const time = [];
    for (let day = from; day <= to; day += 86400000) time.push(new Date(day).toISOString().slice(0, 10));
    const codes = [1, 2, 61, 3, 0, 80, 2];
    const places = lats.map((_, k) => ({
      daily: {
        time,
        weather_code: time.map((_, i) => codes[(i + k) % codes.length]),
        temperature_2m_max: time.map((_, i) => 11 + ((i * 3 + k) % 7)),
        precipitation_probability_max: time.map((_, i) => [0, 10, 80, 30, 0, 60, 20][(i + k) % 7]),
      },
    }));
    log("STUB open-meteo " + lats.length + " location(s)");
    return json(places.length === 1 ? places[0] : places);
  }

  log("REFUSED " + request.method + " " + at);
  return new Response("harness: outbound request refused", { status: 599 });
}
