import type { MiddlewareHandler } from "hono";
import type { PlaceDetails } from "../lib/places.ts";
import { addLodging, addNoteAsStop, addPlaceAsStop, createTrip, listDays } from "./store.ts";
import { COLOR as C, FONTS_HREF, SANS } from "./ui/tokens.ts";

/**
 * Everything that sets staging apart inside the Worker. It all keys off the
 * `STAGE` binding, which only the staging Worker has.
 */

// Small enough to sit above the phone's trip title. The attribute is in single
// quotes because the font list has double quotes in it.
const BADGE = `<a href="/staging/seed" style='position:fixed;top:0;left:50%;transform:translateX(-50%);z-index:2147483647;padding:0 8px 1px;border-radius:0 0 6px 6px;background:${C.ink};color:${C.paper};font:700 8px/10px ${SANS};letter-spacing:.1em;text-transform:uppercase;text-decoration:none'>Staging</a>`;

/** Keeps search engines off staging and marks its pages as staging. */
export const stagingMarks: MiddlewareHandler<{ Bindings: { STAGE?: string } }> = async (c, next) => {
  await next();
  if (c.env?.STAGE !== "staging") return;

  let body: BodyInit | null = c.res.body;
  if (c.res.headers.get("content-type")?.startsWith("text/html")) {
    const html = await c.res.text();
    const end = html.lastIndexOf("</body>");
    body = end === -1 ? html : html.slice(0, end) + BADGE + html.slice(end);
  }
  const marked = new Response(body, c.res);
  marked.headers.set("x-robots-tag", "noindex, nofollow");
  c.res = marked;
};

export const seedPage = (signedIn: boolean) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Staging · Dayweave</title>
<link rel="stylesheet" href="${FONTS_HREF}">
</head>
<body style='margin:0;padding:48px 24px;background:${C.paper};color:${C.ink};font:15px/1.5 ${SANS}'>
<p>Adds two made-up trips to your staging account. Ones you already have are left alone.</p>
${
  signedIn
    ? `<form method="post" action="/api/staging/seed"><button style="font:inherit;padding:10px 18px">Add sample trips</button></form>`
    : "<p>Sign in first, then come back here.</p>"
}
<p><a href="/" style="color:inherit">Back to Dayweave</a></p>
</body>
</html>`;

const sample = (
  id: string,
  name: string,
  lat: number,
  lng: number,
  category: string,
  city: string,
  countryCode: string,
): PlaceDetails => ({
  googlePlaceId: "staging_" + id,
  name,
  nameLocal: null,
  lat,
  lng,
  address: city,
  city,
  countryCode,
  category,
  rating: null,
  mapsUrl: null,
  hours: null,
});

const PARK = sample("ohori", "Ohori Park", 33.5862, 130.3765, "park", "Fukuoka", "JP");
const MUSEUM = sample("art", "Fukuoka Art Museum", 33.5853, 130.3806, "museum", "Fukuoka", "JP");
const RAMEN = sample("ichiran", "Ichiran Nakasu", 33.5931, 130.4046, "ramen", "Fukuoka", "JP");
const SHRINE = sample("kushida", "Kushida Shrine", 33.593, 130.4106, "shrine", "Fukuoka", "JP");
const HOTEL = sample("okura", "Hotel Okura Fukuoka", 33.5946, 130.4072, "hotel", "Fukuoka", "JP");
const MARKET = sample("timeout", "Time Out Market", 38.7067, -9.1459, "food court", "Lisbon", "PT");
const TOWER = sample("belem", "Belem Tower", 38.6916, -9.216, "landmark", "Lisbon", "PT");

interface SampleTrip {
  name: string;
  from: number;
  days: number;
  stops: [day: number | null, place: PlaceDetails | string, time: string | null][];
  stay?: PlaceDetails;
}

const SAMPLES: SampleTrip[] = [
  {
    name: "Sample: Fukuoka long weekend",
    from: -1,
    days: 4,
    stops: [
      [0, PARK, "09:30"],
      [0, RAMEN, "12:30"],
      [1, MUSEUM, "10:00"],
      [1, "Pick up the rail passes", null],
      [2, SHRINE, "11:00"],
      [null, "Find somewhere for coffee", null],
    ],
    stay: HOTEL,
  },
  {
    name: "Sample: Lisbon in spring",
    from: 60,
    days: 3,
    stops: [
      [0, MARKET, "19:00"],
      [1, TOWER, "10:30"],
    ],
  },
];

const addDays = (iso: string, days: number) =>
  new Date(Date.parse(iso + "T00:00:00Z") + days * 86_400_000).toISOString().slice(0, 10);

/** Made-up trips, written without calling Google. */
export async function seedSampleTrips(db: D1Database, userId: string, today: string): Promise<void> {
  for (const { name, from, days, stops, stay } of SAMPLES) {
    const had = await db.prepare("SELECT id FROM trips WHERE owner_id = ? AND name = ?").bind(userId, name).first();
    if (had) continue;

    const startDate = addDays(today, from);
    const endDate = addDays(startDate, days - 1);
    const trip = await createTrip(db, { name, startDate, endDate, ownerId: userId });
    const made = await listDays(db, trip.id);
    for (const [day, place, startTime] of stops) {
      const dayId = day === null ? null : made[day]!.id;
      if (typeof place === "string") {
        await addNoteAsStop(db, { tripId: trip.id, dayId, title: place, userId, startTime });
      } else {
        await addPlaceAsStop(db, { tripId: trip.id, dayId, details: place, source: "search", userId, startTime });
      }
    }
    if (stay) {
      await addLodging(db, { tripId: trip.id, name: stay.name, checkIn: startDate, checkOut: endDate, details: stay });
    }
  }
}
