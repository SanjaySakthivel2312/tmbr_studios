import { projects } from "@/lib/projects";

/**
 * Where the studio's work stands: the six projects in projects.ts placed on
 * the map, plus three further afield. The About notebook's hand-drawn map and
 * the stippled world map both read this, so names, sizes and years always
 * match the Portfolio. The first pin is the Coimbatore atelier, the hub.
 */

export type AtelierRegion = "Tamil Nadu" | "Karnataka" | "Kerala" | "Pan-India";

export interface AtelierPin {
  id: string;
  name: string;
  city: string;
  region: AtelierRegion;
  lat: number;
  lng: number;
  project: string;
  year: string;
  sqft: string;
  image: string;
  /** CSS object-position for a photo whose subject isn't centred. */
  focus?: string;
}

const PROJECT_GEO: { projectId: string; id: string; region: AtelierRegion; lat: number; lng: number }[] = [
  { projectId: "coimbatore-racecourse", id: "in-coimbatore", region: "Tamil Nadu", lat: 11.02, lng: 76.96 },
  { projectId: "chennai-boatclub", id: "in-chennai", region: "Tamil Nadu", lat: 13.08, lng: 80.27 },
  { projectId: "nilgiris-highland", id: "in-nilgiris", region: "Tamil Nadu", lat: 11.35, lng: 76.79 },
  { projectId: "madurai-heritage", id: "in-madurai", region: "Tamil Nadu", lat: 9.92, lng: 78.12 },
  { projectId: "bengaluru-indiranagar", id: "in-bengaluru", region: "Karnataka", lat: 12.97, lng: 77.59 },
  { projectId: "kochi-waterfront", id: "in-kochi", region: "Kerala", lat: 9.93, lng: 76.27 },
];

export const atelierPins: AtelierPin[] = [
  ...PROJECT_GEO.flatMap(({ projectId, ...geo }) => {
    const p = projects.find((project) => project.id === projectId);
    return p
      ? [{ ...geo, name: p.title, city: p.location, project: p.category, year: p.year, sqft: p.area, image: p.image, focus: p.focus }]
      : [];
  }),
  { id: "in-mumbai", name: "Bandra Seafront Penthouse", city: "Mumbai, Maharashtra", region: "Pan-India", lat: 19.08, lng: 72.88, project: "Artisanal Decor Pavilion", year: "2026", sqft: "4,900 sq ft", image: "/decors/chettinad-ganesha-mandala-panel.jpg" },
  { id: "in-hyderabad", name: "Jubilee Hills Manor", city: "Hyderabad, Telangana", region: "Pan-India", lat: 17.38, lng: 78.48, project: "Carved Teak & Brass Haven", year: "2026", sqft: "6,200 sq ft", image: "/decors/chettinad-teak-diwan-bench.jpg" },
  { id: "in-delhi", name: "Lutyens Heritage Residence", city: "New Delhi, NCR", region: "Pan-India", lat: 28.61, lng: 77.21, project: "Bespoke Classical Living", year: "2025", sqft: "7,400 sq ft", image: "/decors/teak-daybed-fretwork-drawers.jpg" },
];

/** "Coimbatore, Tamil Nadu" -> "Coimbatore" */
export const cityOf = (pin: Pick<AtelierPin, "city">) => pin.city.split(",")[0].trim();
