// Seeds only through the Worker's HTTP routes, signed in as two people. No SQL.
import { codeFor } from "./outbound.mjs";

export function client(origin) {
  const jar = new Map();
  const request = async (method, path, body) => {
    const headers = { origin };
    if (jar.size) headers.cookie = [...jar].map(([key, value]) => key + "=" + value).join("; ");
    if (body !== undefined) headers["content-type"] = "application/json";
    const res = await fetch(origin + path, {
      method,
      headers,
      redirect: "manual",
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    for (const cookie of res.headers.getSetCookie()) {
      const pair = cookie.split(";")[0];
      const at = pair.indexOf("=");
      if (/Max-Age=0/i.test(cookie) || at === pair.length - 1) jar.delete(pair.slice(0, at));
      else jar.set(pair.slice(0, at), pair.slice(at + 1));
    }
    return res;
  };
  const ok = async (method, path, body) => {
    const res = await request(method, path, body);
    const text = await res.text();
    if (!res.ok) throw new Error(method + " " + path + " -> " + res.status + " " + text.slice(0, 300));
    return JSON.parse(text);
  };
  return { jar, request, get: (path) => ok("GET", path), post: (path, body = {}) => ok("POST", path, body) };
}

export const signInLocal = (who) => who.post("/api/auth/sign-in/local");

export async function signInGoogle(who, person) {
  const { url } = await who.post("/api/auth/sign-in/social", { provider: "google", callbackURL: "/" });
  const state = new URL(url).searchParams.get("state");
  const back = await who.request(
    "GET",
    "/api/auth/callback/google?code=" + codeFor(person) + "&state=" + encodeURIComponent(state),
  );
  if (back.status !== 302 || /error/.test(back.headers.get("location") ?? "")) {
    throw new Error("callback " + back.status + " " + back.headers.get("location"));
  }
}

const addDays = (iso, days) => {
  const date = new Date(iso + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

/**
 * `today` is captured once by the caller and every date below is relative to
 * it, so a run that crosses midnight UTC still seeds one coherent calendar.
 */
export async function seed(origin, { today }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today ?? "")) throw new Error("seed needs a YYYY-MM-DD today");
  const iso = (offset) => addDays(today, offset);

  const local = client(origin);
  const mika = client(origin);
  await signInLocal(local);
  await signInGoogle(mika, { sub: "harness-mika", name: "Mika Tanaka", email: "mika@example.test" });

  const trip = async (who, name, from, to) =>
    who.post("/api/trips", { name, startDate: iso(from), endDate: iso(to) });

  const add = async (who, tripData, day, query, { time = null, note, visited } = {}) => {
    const dayId = day === null ? null : tripData.days[day].id;
    const params = new URLSearchParams(dayId ? { q: query, dayId } : { q: query });
    const found = await who.get("/api/trips/" + tripData.trip.id + "/place-search?" + params);
    if (!found.results.length) throw new Error("search found nothing: " + query);
    const made = await who.post("/api/trips/" + tripData.trip.id + "/stops", {
      placeId: found.results[0].placeId,
      dayId,
      startTime: time,
    });
    if (note) await who.post("/api/stops/" + made.stopId + "/note", { note });
    if (visited) await who.post("/api/stops/" + made.stopId + "/visited", { visited: true });
    return made.stopId;
  };

  // A seven-day trip in progress. Today is day index 2, so the trip opens on
  // the day with the museum, the ramen shop and the coffee shop.
  const kyushu = await trip(local, "Kyushu, slowly", -2, 4);
  const link = (await local.post("/api/trips/" + kyushu.trip.id + "/invite")).invite.url;
  await mika.request("GET", new URL(link).pathname);
  await mika.post("/api/invite/accept");
  await add(local, kyushu, 0, "Ohori Park", { time: "09:30", visited: true });
  await add(mika, kyushu, 0, "Ichiran Nakasu", { time: "12:30", visited: true, note: "Go before noon or queue" });
  await add(local, kyushu, 1, "Kushida Shrine", { time: "10:00", visited: true });
  await add(local, kyushu, 1, "Canal City", { time: "13:00" });
  await add(local, kyushu, 2, "Fukuoka Art Museum", { time: "09:00", note: "Buy the combined ticket at the desk" });
  await add(mika, kyushu, 2, "Shin Shin", { time: "12:15" });
  await add(local, kyushu, 2, "Rec Coffee", { time: "15:00" });
  await local.post("/api/trips/" + kyushu.trip.id + "/stops/note", {
    title: "Pick up the rail passes",
    dayId: kyushu.days[2].id,
  });
  await add(local, kyushu, 3, "Dazaifu", { time: "10:30" });
  await add(mika, kyushu, 4, "Sengan-en", { time: "11:00" });
  await add(local, kyushu, 4, "Shiroyama", { time: "16:30" });
  await add(local, kyushu, 5, "Sakurajima Ferry", { time: "09:00" });
  await add(local, kyushu, null, "Yanagibashi");
  await local.post("/api/days/" + kyushu.days[2].id, { name: "Museum and noodles" });
  for (const [query, checkIn, checkOut] of [
    ["Hotel Okura", -2, 2],
    ["Sheraton Kagoshima", 2, 4],
  ]) {
    const found = await local.get(
      "/api/trips/" + kyushu.trip.id + "/place-search?" + new URLSearchParams({ q: query }),
    );
    await local.post("/api/trips/" + kyushu.trip.id + "/lodging", {
      placeId: found.results[0].placeId,
      checkIn: iso(checkIn),
      checkOut: iso(checkOut),
      note: "Booked under Local Explorer",
    });
  }

  const lisbon = await trip(local, "Lisbon in spring", 80, 85);
  await add(local, lisbon, 0, "Time Out Market", { time: "19:00" });
  await add(local, lisbon, 1, "Belem Tower", { time: "10:30" });
  await add(local, lisbon, 1, "Senhora do Monte");

  const kyoto = await trip(local, "Kyoto in autumn", -60, -57);
  await add(local, kyoto, 0, "Fushimi Inari", { time: "07:00", visited: true });
  await add(local, kyoto, 1, "Nishiki", { time: "11:00", visited: true });
  await add(local, kyoto, 2, "Kinkaku", { time: "09:30", visited: true });

  const seoul = await trip(mika, "Seoul with friends", 40, 44);
  await add(mika, seoul, 0, "Gyeongbokgung", { time: "10:00" });
  await add(mika, seoul, 0, "Gwangjang", { time: "13:00" });
  const invite = (await mika.post("/api/trips/" + seoul.trip.id + "/invite")).invite.url;

  return {
    kyushu: kyushu.trip.id,
    lisbon: lisbon.trip.id,
    kyoto: kyoto.trip.id,
    seoul: seoul.trip.id,
    invite,
    today,
  };
}
