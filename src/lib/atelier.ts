/**
 * Where the studio is: one place for the atelier's address, map pin and
 * map links, shared by the contact section's map and the footer.
 *
 * The pin comes from the studio's Google Maps link
 * (https://maps.app.goo.gl/sjujCj8BAhEZqZhE7). Google lists that spot under
 * another business's name, so the links below go to the coordinates rather
 * than to that listing. Once the studio has its own Google Business listing,
 * point GOOGLE_MAPS_URL at it.
 */

export const ATELIER = {
  name: "Timberfry Studios",
  label: "Flagship atelier",
  street: "Vasantham Nagar, Perumal Layout",
  locality: "Mettupalayam",
  region: "Tamil Nadu 641305",
  country: "India",
  /** [longitude, latitude], the order the map uses. */
  lngLat: [76.9319641, 11.2975406] as [number, number],
};

export const ATELIER_ADDRESS = `${ATELIER.street}, ${ATELIER.locality}, ${ATELIER.region}, ${ATELIER.country}`;

const [lng, lat] = ATELIER.lngLat;
const latLng = `${lat},${lng}`;

/** Opens Google Maps on the pin. */
export const GOOGLE_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(latLng)}`;

/** Opens Google Maps with a route to the pin from wherever the visitor is. */
export const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(latLng)}`;

/** The pin as a coordinate reading, e.g. "11.2975° N · 76.9320° E". */
export const ATELIER_COORDS = `${lat.toFixed(4)}° N · ${lng.toFixed(4)}° E`;

/** Coimbatore's city centre (Town Hall), for the distance on the map card. */
const COIMBATORE: [number, number] = [76.9616, 10.9925];

/** Straight-line distance in km between two [lng, lat] points. */
export function haversineKm([lng1, lat1]: [number, number], [lng2, lat2]: [number, number]) {
  const r = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * r) / 2) ** 2 +
    Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lng2 - lng1) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

/** About how far the atelier is from Coimbatore, as the crow flies. */
export const KM_FROM_COIMBATORE = Math.round(haversineKm(ATELIER.lngLat, COIMBATORE));

/* ---- Opening hours ---- */

/**
 * When the atelier is open, in Indian time. Days count from 0 = Sunday, so
 * [1, 2, 3, 4, 5, 6] is Monday to Saturday.
 * TODO: confirm the days with the studio (the hours, 9 to 6, are confirmed).
 */
export const OPENING_HOURS = { days: [1, 2, 3, 4, 5, 6], opens: 9, closes: 18 };

/** The hours as one line, e.g. "Mon–Sat, 9 am – 6 pm". */
export const HOURS_LABEL = "Mon–Sat, 9 am – 6 pm";

/** The hours for search engines (schema.org OpeningHoursSpecification). */
export const HOURS_SCHEMA = {
  "@type": "OpeningHoursSpecification",
  dayOfWeek: OPENING_HOURS.days.map(
    (d) => ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d]
  ),
  opens: `${String(OPENING_HOURS.opens).padStart(2, "0")}:00`,
  closes: `${String(OPENING_HOURS.closes).padStart(2, "0")}:00`,
};

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const hourLabel = (h: number) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;

/** Whether the atelier is open right now (by Indian time), and a short line saying so. */
export function openStatus(now: Date = new Date()): { open: boolean; label: string } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(part("weekday"));
  const time = Number(part("hour")) + Number(part("minute")) / 60;
  const { days, opens, closes } = OPENING_HOURS;

  if (days.includes(day) && time >= opens && time < closes) {
    return { open: true, label: `Open now · until ${hourLabel(closes)}` };
  }
  if (days.includes(day) && time < opens) {
    return { open: false, label: `Closed · opens ${hourLabel(opens)}` };
  }
  // Closed for the day: find the next opening day.
  for (let i = 1; i <= 7; i++) {
    const next = (day + i) % 7;
    if (!days.includes(next)) continue;
    const when = i === 1 ? "tomorrow" : DAY_NAMES[next];
    return { open: false, label: `Closed · opens ${when} ${hourLabel(opens)}` };
  }
  return { open: false, label: "Closed" };
}
