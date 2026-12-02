/**
 * Studio projects: the one list the project pages (/work), the reach map and
 * the Our Work panels read, so a photo only ever carries one project's name.
 *
 * SAMPLE COPY - these six homes, their places, sizes, dates and stories are
 * placeholders written to show the layout, and they match the sample quotes in
 * testimonials.ts. Replace each one with a real project (and the client's
 * permission to show it) before the site goes live.
 *
 * Photos come from the curated catalogue in gallery-data.ts (no watermarked
 * forwards, screenshots or low-res shots), named by `src`; the page takes
 * each photo's title, size and crop from there. `focus` is a CSS
 * object-position for covers whose subject isn't centred; catalogue
 * composites (`crop` there) need it to keep their thumbnail strip out of frame.
 */
import { galleryItems, type GalleryItem } from "@/lib/gallery-data";

export interface Project {
  /** Also the page's address: /work/<id>. */
  id: string;
  title: string;
  category: string;
  location: string;
  area: string;
  year: string;
  /** How long the work took, first drawing to handover. */
  duration: string;
  image: string;
  alt: string;
  focus?: string;
  /** One sentence: the project cards and the page's search description. */
  summary: string;
  /** What the clients asked for. One string per paragraph. */
  brief: string[];
  /** What the studio made, and how. One string per paragraph. */
  approach: string[];
  scope: string[];
  materials: string[];
  /** More photos of the work, by their src in gallery-data.ts. */
  photos: string[];
  /** A client quote from testimonials.ts, shown on the project page. */
  testimonialId?: string;
}

export const projects: Project[] = [
  {
    id: "coimbatore-racecourse",
    title: "Race Course Teak Living Villa",
    category: "Heritage Villa",
    location: "Coimbatore, Tamil Nadu",
    area: "4,800 sq ft",
    year: "2026",
    duration: "12 weeks",
    image: "/decors/teak-slat-atelier-lounge.jpg",
    alt: "Slatted teak lounge suite",
    summary: "A tired 1980s villa in Race Course, reworked around slatted teak, low lounges and a lit media wall.",
    brief: [
      "The owners had a 1980s villa in Race Course, a long list of half-formed wishes and one firm rule: the house had to stay warm and easy to live in, not turn into a showroom.",
      "The living floor came first: a family room for evenings together, and a lounge for guests that didn't feel formal.",
    ],
    approach: [
      "We drew the living floor around the light from the garden, then built every seat to suit it: a slatted teak lounge suite for the family room, a low platform sofa under the windows, and solid block armchairs light enough to move for festivals.",
      "The media wall was made and lit in the atelier, then fixed on site in a day, so the family lost the room for as little time as possible.",
    ],
    scope: ["Living and family rooms", "Guest lounge", "Media wall", "Loose furniture"],
    materials: ["Seasoned teak", "Hand-woven cane", "Brass fittings", "Linen upholstery"],
    photos: [
      "/decors/teak-woven-living-suite.jpg",
      "/decors/teak-platform-low-sofa.jpg",
      "/decors/IMG-20261112-WA0051(1).jpg",
      "/decors/IMG-20261112-WA0030(1).jpg",
      "/decors/teak-timber-block-armchairs.jpg",
    ],
    testimonialId: "racecourse",
  },
  {
    id: "nilgiris-highland",
    title: "Nilgiris Tea Country Manor",
    category: "Highland Manor",
    location: "Coonoor, Tamil Nadu",
    area: "5,200 sq ft",
    year: "2026",
    duration: "16 weeks",
    image: "/decors/IMG-20261112-WA0251(1).jpg",
    alt: "Canopied teak garden swing on a lawn",
    summary: "A tea-estate manor above Coonoor, furnished in teak finished to stand up to the hill mist.",
    brief: [
      "An estate bungalow above Coonoor, where the mist gets into everything. The owner wanted furniture that belonged in a hill house and would still look right after years of wet monsoons.",
    ],
    approach: [
      "Before a single sample went up the hill, we tested our finishes against the damp: oils, waxes and lacquers on offcuts of the same teak, left in a humid room for weeks. Only the ones that didn't swell, warp or bloom made it to the house.",
      "The pieces lean traditional: a canopied swing for the lawn, a Chettinad swan-arm diwan and a carved-back daybed for the sitting room, and a carved mirror cabinet for the hall.",
    ],
    scope: ["Sitting room", "Verandah and lawn", "Hall", "Finish testing"],
    materials: ["Seasoned teak", "Moisture-tested oil finish", "Linen upholstery", "Brass fittings"],
    photos: [
      "/decors/chettinad-teak-diwan-bench.jpg",
      "/decors/IMG-20261112-WA0038(1).jpg",
      "/decors/modern-teak-armchair-linen.jpg",
      "/decors/IMG-20261112-WA0044(1).jpg",
      "/decors/IMG-20261112-WA0296.jpg",
    ],
    testimonialId: "nilgiris",
  },
  {
    id: "chennai-boatclub",
    title: "Boat Club Dravidian Penthouse",
    category: "Luxury Penthouse",
    location: "Chennai, Tamil Nadu",
    area: "4,400 sq ft",
    year: "2025",
    duration: "14 weeks",
    image: "/decors/modern-minimalist-teak-bed.jpg",
    alt: "Panelled minimalist teak bed",
    summary: "Calm, panelled teak bedrooms for a Chennai penthouse whose owner was rarely in town.",
    brief: [
      "The owner travels most of the month, so the project had to run without her on site. She asked for quiet bedrooms with plenty of hidden storage, and a handover date she could plan a move around.",
    ],
    approach: [
      "Every bed was built in the atelier and dry-fitted before it travelled, so the work in Chennai was assembly, not carpentry. Photos went from site to the owner every day, and she signed off each room from wherever she was.",
      "The storage is worked into the joinery, in the bed bases and behind the headboards, and the guest suite has a floating TV console made to the inch for its wall.",
    ],
    scope: ["Three bedrooms", "Guest suite", "Wardrobes and storage", "TV wall"],
    materials: ["Seasoned teak", "Teak veneer panelling", "Brass pulls", "Linen and cotton"],
    photos: [
      "/decors/IMG-20261112-WA0005(1).jpg",
      "/decors/IMG-20261112-WA0008(1).jpg",
      "/decors/IMG-20261112-WA0297(1).jpg",
      "/decors/modular-tv-entertainment-wall.jpg",
      "/decors/IMG-20261112-WA0022(1).jpg",
    ],
    testimonialId: "boatclub",
  },
  {
    id: "bengaluru-indiranagar",
    title: "Indiranagar Courtyard Sanctuary",
    category: "Courtyard Home",
    location: "Bengaluru, Karnataka",
    area: "3,800 sq ft",
    year: "2026",
    duration: "12 weeks",
    image: "/decors/IMG-20261112-WA0027(1).jpg",
    alt: "Curved teak bench, armchairs and kidney-shaped table",
    summary: "A Bengaluru courtyard home furnished around one curved teak conversation set, and a lot of lattice.",
    brief: [
      "A family home built around an open courtyard. The owners wanted the courtyard to be the room everyone ends up in, with furniture that lets light and air through rather than blocking it.",
    ],
    approach: [
      "We started with the seating: a curved teak bench and armchairs around a kidney-shaped table, so conversation turns inward to the courtyard.",
      "Lattice did the rest. A hand-cut jali screen shades the west side, and the daybeds have lattice backs and fretwork drawer fronts that keep them light to look at.",
    ],
    scope: ["Courtyard seating", "Living room", "Jali screens", "Main bedroom"],
    materials: ["Seasoned teak", "Hand-cut jali", "Brass fittings", "Cotton upholstery"],
    photos: [
      "/decors/IMG-20261112-WA0041(1).jpg",
      "/decors/teak-daybed-fretwork-drawers.jpg",
      "/decors/IMG-20261019-WA0022(1).jpg",
      "/decors/IMG-20261112-WA0034(1).jpg",
      "/decors/IMG-20261112-WA0010(1).jpg",
    ],
  },
  {
    id: "kochi-waterfront",
    title: "Malabar Rosewood & Terracotta Haven",
    category: "Heritage Villa",
    location: "Kochi, Kerala",
    area: "3,600 sq ft",
    year: "2026",
    duration: "15 weeks",
    image: "/decors/mirrored-elephant-pair-panels.jpg",
    alt: "Pair of mirrored carved elephant panels",
    summary: "A Kochi villa where carved elephants, a Kathakali mask and a bamboo-post daybed bring Kerala's own motifs indoors.",
    brief: [
      "The owners wanted a home that felt rooted in Kerala without looking like a museum, and not one piece that felt off the shelf.",
    ],
    approach: [
      "The carving carries the story: a mirrored pair of elephant panels at the entrance, a Kathakali mask relief and a cow-and-calf grove for the living room walls.",
      "The furniture stays quieter, with a carved floral daybed on bamboo-style posts and a pair of carved armchairs. Even the cabinet pulls were turned on the atelier's lathe.",
    ],
    scope: ["Entrance and hall", "Carved wall art", "Living room", "Hardware"],
    materials: ["Teak and rosewood", "Terracotta", "Hand carving", "Lathe-turned pulls"],
    photos: [
      "/decors/IMG-20261020-WA0005(1).jpg",
      "/decors/elephant-head-carved-panel.jpg",
      "/decors/IMG-20261016-WA0019.jpg",
      "/decors/IMG-20261112-WA0032(1).jpg",
      "/decors/IMG-20261112-WA0295.jpg",
    ],
    testimonialId: "handles",
  },
  {
    id: "madurai-heritage",
    title: "Temple City Athangudi Bungalow",
    category: "Courtyard Home",
    location: "Madurai, Tamil Nadu",
    area: "4,100 sq ft",
    year: "2025",
    duration: "18 weeks",
    image: "/decors/seven-horses-surya-relief.jpg",
    alt: "Carved relief of seven galloping horses",
    focus: "50% 22%",
    summary: "A family bungalow in Madurai: the grandmother's Athangudi floor restored, and new carving made to sit beside the old.",
    brief: [
      "A century-old family home with an Athangudi tile floor the owners wouldn't part with, and carved doors that needed company. They wanted new work that couldn't be told apart from the old.",
    ],
    approach: [
      "The floor was lifted, cleaned and relaid tile by tile where it had cracked.",
      "For the new carving we worked from the house's own motifs: a seven-horse Surya relief, a Gaja Lakshmi lintel over the pooja room door, and Ganesha and Shiva panels for the pooja room itself.",
    ],
    scope: ["Pooja room", "Carved doors and lintels", "Floor restoration", "Wall panels"],
    materials: ["Seasoned teak", "Athangudi tile", "Hand carving", "Brass lamps"],
    photos: [
      "/decors/gaja-lakshmi-temple-lintel.jpg",
      "/decors/IMG-20261020-WA0006(1).jpg",
      "/decors/chettinad-ganesha-mandala-panel.jpg",
      "/decors/lord-shiva-trishul-panel.jpg",
      "/decors/sacred-shankha-chakra-panel.jpg",
    ],
    testimonialId: "madurai",
  },
];

export function projectById(id: string) {
  return projects.find((p) => p.id === id);
}

/** A project's photos, with their titles and sizes from the gallery catalogue. */
export function projectPhotos(project: Project): GalleryItem[] {
  return project.photos.map((src) => {
    const item = galleryItems.find((g) => g.src === src);
    if (!item) throw new Error(`Project "${project.id}": no gallery photo "${src}"`);
    return item;
  });
}

/** The project after this one, wrapping round to the first. */
export function nextProject(project: Project) {
  const i = projects.indexOf(project);
  return projects[(i + 1) % projects.length];
}
