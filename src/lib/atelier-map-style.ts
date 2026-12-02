import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";

/**
 * The contact map's look: a quiet night map in the site's ink, olive and
 * brass, drawn from OpenFreeMap's free OpenStreetMap vector tiles (no API
 * key). Business pins are left out so the studio's own pin is the only one.
 *
 * Layer and class names follow the OpenMapTiles schema:
 * https://openmaptiles.org/schema/
 */

const C = {
  land: "#0f1012",
  residential: "#121315",
  wood: "#131610",
  grass: "#12140f",
  park: "#141810",
  water: "#0a1115",
  waterLine: "#142229",
  building: "#191a17",
  buildingLine: "#22231e",
  path: "#24251f",
  minor: "#2a2b25",
  mid: "#37372f",
  major: "#4b412e",
  motorway: "#66533a",
  rail: "#2b2b25",
  label: "#a29d8c",
  labelStrong: "#d7cfc0",
  labelPlace: "#7d796b",
  labelWater: "#3d525c",
  halo: "#0d0e10",
};

const NAME: ExpressionSpecification = ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]];
const REGULAR = ["Noto Sans Regular"];
const BOLD = ["Noto Sans Bold"];
const ITALIC = ["Noto Sans Italic"];

/** A line width that grows with zoom, from [zoom, width] stops. */
const widths = (...stops: [number, number][]): ExpressionSpecification =>
  ["interpolate", ["exponential", 1.6], ["zoom"], ...stops.flat()] as unknown as ExpressionSpecification;

const classIn = (...classes: string[]): ExpressionSpecification => ["in", ["get", "class"], ["literal", classes]];

export const atelierMapStyle: StyleSpecification = {
  version: 8,
  sources: {
    openmaptiles: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
  },
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  layers: [
    { id: "land", type: "background", paint: { "background-color": C.land } },
    {
      id: "residential",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "landuse",
      filter: classIn("residential", "suburb", "neighbourhood", "commercial", "retail"),
      paint: { "fill-color": C.residential },
    },
    {
      id: "wood",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "landcover",
      filter: classIn("wood", "forest"),
      paint: { "fill-color": C.wood },
    },
    {
      id: "grass",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "landcover",
      filter: classIn("grass", "farmland", "wetland", "scrub"),
      paint: { "fill-color": C.grass },
    },
    {
      id: "park",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "park",
      paint: { "fill-color": C.park },
    },
    {
      id: "water",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "water",
      paint: { "fill-color": C.water },
    },
    {
      id: "waterway",
      type: "line",
      source: "openmaptiles",
      "source-layer": "waterway",
      paint: { "line-color": C.waterLine, "line-width": widths([8, 0.5], [14, 2], [18, 6]) },
    },
    {
      id: "building",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "building",
      minzoom: 14,
      paint: {
        "fill-color": C.building,
        "fill-outline-color": C.buildingLine,
        "fill-opacity": ["interpolate", ["linear"], ["zoom"], 14, 0, 15, 1],
      },
    },
    {
      id: "road-path",
      type: "line",
      source: "openmaptiles",
      "source-layer": "transportation",
      minzoom: 15,
      filter: classIn("path", "track"),
      layout: { "line-cap": "round" },
      paint: { "line-color": C.path, "line-width": widths([15, 0.6], [18, 2]), "line-dasharray": [2, 2] },
    },
    {
      id: "road-minor",
      type: "line",
      source: "openmaptiles",
      "source-layer": "transportation",
      minzoom: 12,
      filter: classIn("minor", "service"),
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": C.minor, "line-width": widths([12, 0.5], [14, 1.4], [16, 4.5], [18, 13]) },
    },
    {
      id: "road-mid",
      type: "line",
      source: "openmaptiles",
      "source-layer": "transportation",
      minzoom: 9,
      filter: classIn("secondary", "tertiary"),
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": C.mid, "line-width": widths([9, 0.5], [12, 1.2], [14, 2.6], [16, 7], [18, 18]) },
    },
    {
      id: "road-major",
      type: "line",
      source: "openmaptiles",
      "source-layer": "transportation",
      filter: classIn("primary", "trunk"),
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": C.major, "line-width": widths([7, 0.5], [10, 1.3], [12, 2.2], [14, 4], [16, 10], [18, 24]) },
    },
    {
      id: "road-motorway",
      type: "line",
      source: "openmaptiles",
      "source-layer": "transportation",
      filter: classIn("motorway"),
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": C.motorway, "line-width": widths([6, 0.6], [10, 1.6], [14, 5], [18, 28]) },
    },
    {
      id: "rail",
      type: "line",
      source: "openmaptiles",
      "source-layer": "transportation",
      minzoom: 11,
      filter: classIn("rail", "transit"),
      paint: { "line-color": C.rail, "line-width": widths([11, 0.6], [16, 2]), "line-dasharray": [3, 3] },
    },
    {
      id: "water-label",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "water_name",
      layout: { "text-field": NAME, "text-font": ITALIC, "text-size": 11, "symbol-placement": "point" },
      paint: { "text-color": C.labelWater, "text-halo-color": C.halo, "text-halo-width": 1.2 },
    },
    {
      id: "road-label",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "transportation_name",
      minzoom: 13,
      layout: {
        "text-field": NAME,
        "text-font": REGULAR,
        "text-size": ["interpolate", ["linear"], ["zoom"], 13, 9.5, 17, 12],
        "symbol-placement": "line",
        "text-letter-spacing": 0.04,
      },
      paint: { "text-color": C.label, "text-halo-color": C.halo, "text-halo-width": 1.4 },
    },
    {
      id: "place-minor",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      minzoom: 11,
      filter: classIn("suburb", "quarter", "neighbourhood", "hamlet", "village"),
      layout: {
        "text-field": NAME,
        "text-font": REGULAR,
        "text-size": ["interpolate", ["linear"], ["zoom"], 11, 9.5, 16, 11.5],
        "text-transform": "uppercase",
        "text-letter-spacing": 0.14,
        "text-max-width": 8,
      },
      paint: { "text-color": C.labelPlace, "text-halo-color": C.halo, "text-halo-width": 1.4 },
    },
    {
      id: "place-major",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      filter: classIn("city", "town"),
      layout: {
        "text-field": NAME,
        "text-font": BOLD,
        "text-size": ["interpolate", ["linear"], ["zoom"], 6, 11, 14, 16],
        "text-transform": "uppercase",
        "text-letter-spacing": 0.12,
      },
      paint: { "text-color": C.labelStrong, "text-halo-color": C.halo, "text-halo-width": 1.6 },
    },
  ],
};
