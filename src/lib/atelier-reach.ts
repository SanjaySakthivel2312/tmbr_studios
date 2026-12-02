import { ATELIER, haversineKm } from "@/lib/atelier";
import { atelierPins, cityOf } from "@/lib/atelier-pins";

/**
 * "Where we work" on the contact map: the places in atelier-pins.ts (the same
 * ones the About notebook's map shows), each reached by an arc drawn out
 * from the Mettupalayam atelier.
 */

export type ReachCity = { id: string; name: string; lngLat: [number, number]; km: number };

/** Every place the studio has worked, nearest first. */
export const REACH_CITIES: ReachCity[] = atelierPins
  .map((p) => {
    const lngLat: [number, number] = [p.lng, p.lat];
    return { id: p.id, name: cityOf(p), lngLat, km: haversineKm(ATELIER.lngLat, lngLat) };
  })
  .sort((a, b) => a.km - b.km);

/**
 * Places close enough to sit under the atelier's own marker at country scale
 * (Coimbatore, the Nilgiris). They're listed, but get no arc of their own.
 */
const NEXT_DOOR_KM = 60;
export const ARC_CITIES = REACH_CITIES.filter((c) => c.km > NEXT_DOOR_KM);

/** The view that holds the atelier and every place it has worked. */
export const REACH_BOUNDS: [[number, number], [number, number]] = (() => {
  const all = [ATELIER.lngLat, ...REACH_CITIES.map((c) => c.lngLat)];
  const lngs = all.map(([lng]) => lng);
  const lats = all.map(([, lat]) => lat);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
})();

const ARC_STEPS = 64;

/** A gentle curve from the atelier to a city, bowed to one side, as [lng, lat] points. */
function arc(to: [number, number]): [number, number][] {
  const [x0, y0] = ATELIER.lngLat;
  const [x1, y1] = to;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  // Bow every arc to the same side of its chord (clockwise), by a fifth of its length.
  const bow = len * 0.2;
  const cx = (x0 + x1) / 2 + (dy / len) * bow;
  const cy = (y0 + y1) / 2 - (dx / len) * bow;
  return Array.from({ length: ARC_STEPS + 1 }, (_, i) => {
    const t = i / ARC_STEPS;
    const u = 1 - t;
    return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
  });
}

const ARCS = ARC_CITIES.map((c) => arc(c.lngLat));

/** How long an arc takes to draw, and the gap before the next one starts (ms). */
export const ARC_DRAW = 900;
export const ARC_STAGGER = 140;
export const ARCS_TOTAL = ARC_DRAW + ARC_STAGGER * Math.max(0, ARC_CITIES.length - 1);

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * The arcs and city dots `elapsed` ms into the drawing (Infinity: all drawn).
 * Each arc grows out of the atelier; its city appears as the arc arrives.
 */
export function reachData(elapsed: number) {
  const arcs: GeoJSON.Feature[] = [];
  const dots: GeoJSON.Feature[] = [
    { type: "Feature", properties: { name: "Mettupalayam", home: true }, geometry: { type: "Point", coordinates: ATELIER.lngLat } },
  ];
  ARC_CITIES.forEach((city, i) => {
    const t = ease(Math.min(1, Math.max(0, (elapsed - i * ARC_STAGGER) / ARC_DRAW)));
    if (t <= 0) return;
    const n = Math.max(2, Math.round(t * ARC_STEPS) + 1);
    arcs.push({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: ARCS[i].slice(0, n) } });
    if (t >= 1) {
      dots.push({ type: "Feature", properties: { name: city.name, home: false }, geometry: { type: "Point", coordinates: city.lngLat } });
    }
  });
  return {
    arcs: { type: "FeatureCollection", features: arcs } as GeoJSON.FeatureCollection,
    dots: { type: "FeatureCollection", features: dots } as GeoJSON.FeatureCollection,
  };
}
