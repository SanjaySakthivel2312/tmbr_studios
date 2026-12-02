/**
 * Gallery catalogue — generated from a visual review of public/decors.
 * Duplicates, watermarked forwards, screenshots and low-quality shots are left out.
 * `crop` marks catalogue composites whose bottom ~30% is a strip of detail
 * thumbnails; the gallery shows only the top of those images.
 */

export type GalleryCategory = "living" | "bedrooms" | "sacred" | "carved" | "furniture" | "workshop";

export interface GalleryItem {
  src: string;
  title: string;
  category: GalleryCategory;
  width: number;
  height: number;
  crop?: boolean;
  quality: number;
}

export interface GalleryCollection {
  id: GalleryCategory;
  name: string;
  blurb: string;
  cover: string;
  coverCrop?: boolean;
}

export const galleryCollections: GalleryCollection[] = [
  { id: "living", name: "Living Spaces", blurb: "Sofas, lounges and media walls built around solid teak.", cover: "/decors/teak-slat-atelier-lounge.jpg" },
  { id: "bedrooms", name: "Bedrooms", blurb: "Beds and suites made to outlast the people who sleep in them.", cover: "/decors/modern-minimalist-teak-bed.jpg" },
  { id: "sacred", name: "Sacred & Pooja", blurb: "Mandirs and deity reliefs carved with temple discipline.", cover: "/decors/lord-krishna-flute-relief.jpg" },
  { id: "carved", name: "Carved Art & Panels", blurb: "Elephants, horses and garuda in hand-cut relief.", cover: "/decors/mythical-garuda-living-totem.jpg", coverCrop: true },
  { id: "furniture", name: "Furniture", blurb: "Diwans, daybeds and armchairs with traditional joinery.", cover: "/decors/chettinad-teak-diwan-bench.jpg" },
  { id: "workshop", name: "Workshop & Craft", blurb: "Raw timber and unfinished frames from our Coimbatore floor.", cover: "/decors/IMG-20261112-WA0039(1).jpg" },
];

export const galleryItems: GalleryItem[] = [
  // Living Spaces
  { src: "/decors/IMG-20261112-WA0027(1).jpg", title: "Curved Teak Conversation Set", category: "living", width: 1080, height: 1080, quality: 4 },
  { src: "/decors/IMG-20261112-WA0030(1).jpg", title: "Carved Tub Chair Lounge Set", category: "living", width: 1080, height: 1080, quality: 4 },
  { src: "/decors/teak-platform-low-sofa.jpg", title: "Low Platform Teak Sofa", category: "living", width: 1000, height: 750, quality: 4 },
  { src: "/decors/teak-slat-atelier-lounge.jpg", title: "Slatted Teak Lounge Suite", category: "living", width: 1080, height: 1080, quality: 4 },
  { src: "/decors/teak-woven-living-suite.jpg", title: "Lattice Teak Living Suite", category: "living", width: 1080, height: 1080, quality: 4 },
  { src: "/decors/IMG-20261112-WA0015(1).jpg", title: "Navy Cushioned Teak Sofa Set", category: "living", width: 1080, height: 1440, quality: 3 },
  { src: "/decors/IMG-20261112-WA0016(1).jpg", title: "Grey Cushioned Teak Sofa", category: "living", width: 1080, height: 608, quality: 3 },
  { src: "/decors/IMG-20261112-WA0019(1).jpg", title: "Teak Sofa with Drawer Base", category: "living", width: 1024, height: 768, quality: 3 },
  { src: "/decors/IMG-20261112-WA0020(1).jpg", title: "Carved Teak Bench Sofa", category: "living", width: 480, height: 640, quality: 3 },
  { src: "/decors/IMG-20261112-WA0025(1).jpg", title: "Solid Block Teak Lounge Set", category: "living", width: 638, height: 354, quality: 3 },
  { src: "/decors/IMG-20261112-WA0026(1).jpg", title: "Teak Sofa Set, Glass Table", category: "living", width: 736, height: 552, quality: 3 },
  { src: "/decors/IMG-20261112-WA0041(1).jpg", title: "Contemporary Teak Sofa Suite", category: "living", width: 1080, height: 766, quality: 3 },
  { src: "/decors/IMG-20261112-WA0043(1).jpg", title: "Teak Sofa Set with Stools", category: "living", width: 960, height: 630, quality: 3 },
  { src: "/decors/IMG-20261112-WA0051(1).jpg", title: "Lit TV Wall Unit Install", category: "living", width: 1600, height: 1200, quality: 3 },
  { src: "/decors/IMG-20261112-WA0052(1).jpg", title: "Walnut-finish TV Console Wall", category: "living", width: 1600, height: 1200, quality: 3 },
  { src: "/decors/IMG-20261112-WA0055(1).jpg", title: "Floating TV Shelf Detail", category: "living", width: 1200, height: 1600, quality: 3 },
  { src: "/decors/IMG-20261112-WA0290.jpg", title: "Teak L-shaped Sofa Set", category: "living", width: 1080, height: 810, quality: 3 },
  { src: "/decors/modular-tv-entertainment-wall.jpg", title: "Modular TV Entertainment Wall", category: "living", width: 1600, height: 1200, quality: 3 },
  // Bedrooms
  { src: "/decors/modern-minimalist-teak-bed.jpg", title: "Panelled Minimalist Teak Bed", category: "bedrooms", width: 1080, height: 1080, quality: 4 },
  { src: "/decors/IMG-20261112-WA0005(1).jpg", title: "Sleigh Headboard Platform Bed", category: "bedrooms", width: 777, height: 853, quality: 3 },
  { src: "/decors/IMG-20261112-WA0008(1).jpg", title: "Lattice Headboard Storage Bed", category: "bedrooms", width: 960, height: 720, quality: 3 },
  { src: "/decors/IMG-20261112-WA0010(1).jpg", title: "Carved Rosette Teak Bed", category: "bedrooms", width: 960, height: 928, quality: 3 },
  { src: "/decors/IMG-20261112-WA0297(1).jpg", title: "Carved Sunburst Teak Headboard", category: "bedrooms", width: 960, height: 720, quality: 3 },
  // Sacred & Pooja
  { src: "/decors/chettinad-ganesha-mandala-panel.jpg", title: "Ganesha Mandala Relief Panel", category: "sacred", width: 1254, height: 1254, quality: 5 },
  { src: "/decors/lord-krishna-flute-relief.jpg", title: "Krishna Playing Flute Relief", category: "sacred", width: 1254, height: 1254, quality: 5 },
  { src: "/decors/IMG-20261016-WA0010.jpg", title: "Lotus Ganesha Framed Relief", category: "sacred", width: 1024, height: 1536, quality: 4 },
  { src: "/decors/bharatanatyam-nataraja-panel.jpg", title: "Nataraja Dancers Carved Panel", category: "sacred", width: 736, height: 736, quality: 4 },
  { src: "/decors/buddha-life-journey-panel.jpg", title: "Life of Buddha Story Panel", category: "sacred", width: 736, height: 1104, quality: 4 },
  { src: "/decors/buddha-meditation-arch-panel.jpg", title: "Serene Buddha Face Panel", category: "sacred", width: 1080, height: 1463, crop: true, quality: 4 },
  { src: "/decors/krishna-peacock-candle-sculpture.jpg", title: "Krishna Peacock Feather Sculpture", category: "sacred", width: 1080, height: 1394, crop: true, quality: 4 },
  { src: "/decors/lord-shiva-trishul-panel.jpg", title: "Meditating Shiva Rosette Panel", category: "sacred", width: 1254, height: 1254, quality: 4 },
  { src: "/decors/purna-kalasha-auspicious-panel.jpg", title: "Purna Kalasha Auspicious Panel", category: "sacred", width: 1080, height: 1426, crop: true, quality: 4 },
  { src: "/decors/sacred-shankha-chakra-panel.jpg", title: "Shankha Chakra Carved Panel", category: "sacred", width: 736, height: 1104, quality: 4 },
  { src: "/decors/IMG-20261016-WA0005.jpg", title: "Ganesha Jali Mandala Screen", category: "sacred", width: 736, height: 736, quality: 3 },
  { src: "/decors/IMG-20261020-WA0006(1).jpg", title: "Temple Darbar Relief Panel", category: "sacred", width: 736, height: 1047, quality: 3 },
  { src: "/decors/IMG-20261024-WA0029.jpg", title: "Om Ganesha Wall Motif", category: "sacred", width: 533, height: 800, quality: 3 },
  { src: "/decors/gaja-lakshmi-temple-lintel.jpg", title: "Gaja Lakshmi Temple Lintel", category: "sacred", width: 859, height: 479, quality: 3 },
  // Carved Art & Panels
  { src: "/decors/mirrored-elephant-pair-panels.jpg", title: "Mirrored Elephant Panel Pair", category: "carved", width: 628, height: 617, quality: 5 },
  { src: "/decors/IMG-20261016-WA0019.jpg", title: "Cow and Calf Grove Relief", category: "carved", width: 735, height: 958, quality: 4 },
  { src: "/decors/IMG-20261019-WA0022(1).jpg", title: "Floral Jali Lattice Panel", category: "carved", width: 735, height: 1103, quality: 4 },
  { src: "/decors/IMG-20261020-WA0012(1).jpg", title: "Mother and Child Roundel", category: "carved", width: 1080, height: 1393, crop: true, quality: 4 },
  { src: "/decors/IMG-20261020-WA0017(1).jpg", title: "Egyptian Queen Profile Relief", category: "carved", width: 1079, height: 1379, crop: true, quality: 4 },
  { src: "/decors/IMG-20261020-WA0025(1).jpg", title: "Ornate Elephant Head Panel", category: "carved", width: 1080, height: 1439, crop: true, quality: 4 },
  { src: "/decors/elephant-head-carved-panel.jpg", title: "Elephant Head Relief Panel", category: "carved", width: 1080, height: 1381, crop: true, quality: 4 },
  { src: "/decors/horse-head-carved-sculpture.jpg", title: "Horse Head Totem Sculpture", category: "carved", width: 1079, height: 1381, crop: true, quality: 4 },
  { src: "/decors/mythical-garuda-living-totem.jpg", title: "Mythical Garuda Totem Sculpture", category: "carved", width: 1079, height: 1391, crop: true, quality: 4 },
  { src: "/decors/IMG-20261020-WA0005(1).jpg", title: "Kathakali Mask Wall Relief", category: "carved", width: 736, height: 846, quality: 3 },
  { src: "/decors/IMG-20261020-WA0010(1).jpg", title: "Pastoral Herdsman Relief Panel", category: "carved", width: 1080, height: 1336, crop: true, quality: 3 },
  { src: "/decors/IMG-20261020-WA0011(1).jpg", title: "Cubist Sunburst Figure Panel", category: "carved", width: 1080, height: 1388, crop: true, quality: 3 },
  { src: "/decors/IMG-20261020-WA0013(1).jpg", title: "Driftwood Elephant Wall Sculpture", category: "carved", width: 1079, height: 1399, crop: true, quality: 3 },
  { src: "/decors/IMG-20261020-WA0014(1).jpg", title: "Driftwood Tribal Face Totem", category: "carved", width: 1079, height: 1344, crop: true, quality: 3 },
  { src: "/decors/IMG-20261020-WA0015(1).jpg", title: "Egyptian Pharaoh Profile Panel", category: "carved", width: 1080, height: 1381, crop: true, quality: 3 },
  { src: "/decors/IMG-20261020-WA0018(1).jpg", title: "Cubist Faces Oval Panel", category: "carved", width: 1079, height: 1380, crop: true, quality: 3 },
  { src: "/decors/IMG-20261020-WA0019(1).jpg", title: "Haloed Bust Portrait Relief", category: "carved", width: 1079, height: 1378, crop: true, quality: 3 },
  { src: "/decors/IMG-20261020-WA0020(1).jpg", title: "Peacock Scroll Frieze Panel", category: "carved", width: 1080, height: 1417, crop: true, quality: 3 },
  { src: "/decors/IMG-20261020-WA0022(1).jpg", title: "Abstract Geometric Totem Panel", category: "carved", width: 1078, height: 1416, crop: true, quality: 3 },
  { src: "/decors/IMG-20261020-WA0024(1).jpg", title: "Horseman and Dragon Relief", category: "carved", width: 1080, height: 1416, crop: true, quality: 3 },
  { src: "/decors/seven-horses-surya-relief.jpg", title: "Seven Galloping Horses Relief", category: "carved", width: 1080, height: 1378, crop: true, quality: 3 },
  // Furniture
  { src: "/decors/IMG-20261112-WA0022(1).jpg", title: "Floating Platform Lounge Chair", category: "furniture", width: 1000, height: 750, quality: 4 },
  { src: "/decors/IMG-20261112-WA0032(1).jpg", title: "Carved Floral Bamboo-post Daybed", category: "furniture", width: 1080, height: 1080, quality: 4 },
  { src: "/decors/IMG-20261112-WA0034(1).jpg", title: "Lattice Teak Storage Daybed", category: "furniture", width: 750, height: 750, quality: 4 },
  { src: "/decors/IMG-20261112-WA0038(1).jpg", title: "Carved Backrest Teak Daybed", category: "furniture", width: 1080, height: 1331, quality: 4 },
  { src: "/decors/IMG-20261112-WA0251(1).jpg", title: "Canopied Teak Garden Swing", category: "furniture", width: 773, height: 960, quality: 4 },
  { src: "/decors/chettinad-teak-diwan-bench.jpg", title: "Chettinad Swan-Arm Teak Diwan", category: "furniture", width: 960, height: 720, quality: 4 },
  { src: "/decors/modern-teak-armchair-linen.jpg", title: "Modern Teak Linen Armchair", category: "furniture", width: 750, height: 1000, quality: 4 },
  { src: "/decors/teak-daybed-fretwork-drawers.jpg", title: "Fretwork Teak Daybed with Drawers", category: "furniture", width: 1080, height: 1080, quality: 4 },
  { src: "/decors/teak-timber-block-armchairs.jpg", title: "Solid Timber Block Armchairs", category: "furniture", width: 1080, height: 1080, quality: 4 },
  { src: "/decors/IMG-20261112-WA0014(1).jpg", title: "Slatted Teak Chaise Frame", category: "furniture", width: 564, height: 564, quality: 3 },
  { src: "/decors/IMG-20261112-WA0031(1).jpg", title: "Lattice Back Teak Daybed", category: "furniture", width: 1000, height: 750, quality: 3 },
  { src: "/decors/IMG-20261112-WA0033(1).jpg", title: "Carved Panel Teak Bench", category: "furniture", width: 1080, height: 1440, quality: 3 },
  { src: "/decors/IMG-20261112-WA0044(1).jpg", title: "Carved Upholstered Teak Armchairs", category: "furniture", width: 736, height: 981, quality: 3 },
  { src: "/decors/IMG-20261112-WA0295.jpg", title: "Carved Twin Teak Armchairs", category: "furniture", width: 960, height: 720, quality: 3 },
  { src: "/decors/IMG-20261112-WA0296.jpg", title: "Carved Teak Mirror Cabinet", category: "furniture", width: 556, height: 960, quality: 3 },
  // Workshop & Craft
  { src: "/decors/teak-peacock-carving-workbench.jpg", title: "Peacock Carving on Workbench", category: "workshop", width: 735, height: 985, quality: 5 },
  { src: "/decors/IMG-20261112-WA0036(1).jpg", title: "Unfinished Carved Daybed Frame", category: "workshop", width: 720, height: 540, quality: 3 },
  { src: "/decors/IMG-20261112-WA0039(1).jpg", title: "Raw Lattice Daybed in Workshop", category: "workshop", width: 1080, height: 1080, quality: 3 },
  { src: "/decors/IMG-20261112-WA0040(1).jpg", title: "Unfinished Lattice Teak Daybed", category: "workshop", width: 1080, height: 1080, quality: 3 },
  { src: "/decors/IMG-20261112-WA0047(1).jpg", title: "Unpolished Carved Chair Frames", category: "workshop", width: 720, height: 432, quality: 3 },
];

/** Visible share of a cropped composite (the detail strip is cut away). */
export const CROP_VISIBLE = 0.69;

export function displayRatio(item: Pick<GalleryItem, "width" | "height" | "crop">) {
  return (item.height * (item.crop ? CROP_VISIBLE : 1)) / item.width;
}

/** Best-first mix that alternates categories, for the "All" view. */
export function interleaved(items: GalleryItem[] = galleryItems): GalleryItem[] {
  const groups = new Map<GalleryCategory, GalleryItem[]>();
  for (const item of items) {
    const list = groups.get(item.category) ?? [];
    list.push(item);
    groups.set(item.category, list);
  }
  const queues = Array.from(groups.values()).map((g) => [...g].sort((a, b) => b.quality - a.quality));
  const out: GalleryItem[] = [];
  while (queues.some((q) => q.length)) {
    for (const q of queues) {
      const next = q.shift();
      if (next) out.push(next);
    }
  }
  return out;
}

