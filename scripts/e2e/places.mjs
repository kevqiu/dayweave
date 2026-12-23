// Invented fixture data in the shape Places (New) returns. Positions are
// approximate; hours are made up. Nothing here is a real Google response.
const every = (open, close) => [0, 1, 2, 3, 4, 5, 6].map((day) => ({
  open: { day, hour: open, minute: 0 },
  close: { day: close >= 24 ? (day + 1) % 7 : day, hour: close % 24, minute: 0 },
}));

const place = (id, name, lat, lng, type, city, country, rating, periods) => ({
  id: "harness_" + id,
  displayName: { text: name, languageCode: "en" },
  formattedAddress: city + ", " + country,
  shortFormattedAddress: city,
  location: { latitude: lat, longitude: lng },
  rating,
  primaryType: type.toLowerCase().replace(/ /g, "_"),
  primaryTypeDisplayName: { text: type },
  addressComponents: [
    { longText: city, shortText: city, types: ["locality"] },
    { longText: country, shortText: country, types: ["country"] },
  ],
  googleMapsUri: "https://maps.google.com/?q=" + encodeURIComponent(name),
  ...(periods ? { regularOpeningHours: { periods } } : {}),
});

export const PLACES = [
  place("ohori", "Ohori Park", 33.5862, 130.3765, "Park", "Fukuoka", "JP", 4.5),
  place("art", "Fukuoka Art Museum", 33.5853, 130.3806, "Art Museum", "Fukuoka", "JP", 4.2, every(10, 17)),
  place("ichiran", "Ichiran Nakasu", 33.5931, 130.4046, "Ramen Restaurant", "Fukuoka", "JP", 4.3, [{ open: { day: 0, hour: 0, minute: 0 } }]),
  place("shin", "Shin Shin Tenjin", 33.5909, 130.3966, "Ramen Restaurant", "Fukuoka", "JP", 4.2, every(11, 24)),
  place("kushida", "Kushida Shrine", 33.593, 130.4106, "Shinto Shrine", "Fukuoka", "JP", 4.4, every(4, 22)),
  place("canal", "Canal City Hakata", 33.5898, 130.4112, "Shopping Mall", "Fukuoka", "JP", 4.1, every(10, 21)),
  place("rec", "Rec Coffee Yakuin", 33.5836, 130.399, "Coffee Shop", "Fukuoka", "JP", 4.4, every(8, 23)),
  place("yana", "Yanagibashi Market", 33.5862, 130.4063, "Market", "Fukuoka", "JP", 4.0, every(8, 17)),
  place("dazaifu", "Dazaifu Tenmangu", 33.5213, 130.5349, "Shinto Shrine", "Dazaifu", "JP", 4.4, every(6, 19)),
  place("okura", "Hotel Okura Fukuoka", 33.5946, 130.4072, "Hotel", "Fukuoka", "JP", 4.4),
  place("sengan", "Sengan-en Garden", 31.6173, 130.5776, "Garden", "Kagoshima", "JP", 4.3, every(9, 17)),
  place("shiroyama", "Shiroyama Observatory", 31.5966, 130.5504, "Observation Deck", "Kagoshima", "JP", 4.3),
  place("ferry", "Sakurajima Ferry Terminal", 31.5961, 130.5627, "Ferry Terminal", "Kagoshima", "JP", 4.2, [{ open: { day: 0, hour: 0, minute: 0 } }]),
  place("sheraton", "Sheraton Kagoshima", 31.573, 130.545, "Hotel", "Kagoshima", "JP", 4.4),
  place("timeout", "Time Out Market", 38.7067, -9.1459, "Food Court", "Lisbon", "PT", 4.4, every(10, 24)),
  place("belem", "Belem Tower", 38.6916, -9.216, "Historical Landmark", "Lisbon", "PT", 4.5, every(10, 17)),
  place("monte", "Senhora do Monte Viewpoint", 38.719, -9.1327, "Observation Deck", "Lisbon", "PT", 4.7),
  place("inari", "Fushimi Inari Taisha", 34.9671, 135.7727, "Shinto Shrine", "Kyoto", "JP", 4.6, [{ open: { day: 0, hour: 0, minute: 0 } }]),
  place("nishiki", "Nishiki Market", 35.005, 135.7649, "Market", "Kyoto", "JP", 4.3, every(10, 18)),
  place("kinkaku", "Kinkaku-ji", 35.0394, 135.7292, "Buddhist Temple", "Kyoto", "JP", 4.5, every(9, 17)),
  place("gyeong", "Gyeongbokgung Palace", 37.5796, 126.977, "Palace", "Seoul", "KR", 4.6, every(9, 18)),
  place("gwang", "Gwangjang Market", 37.5701, 126.9996, "Market", "Seoul", "KR", 4.2, every(9, 23)),
];
