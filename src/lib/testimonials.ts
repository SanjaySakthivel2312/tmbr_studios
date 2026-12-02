/**
 * SAMPLE COPY - every quote and name below is a placeholder written to show
 * the layout. Replace them with real clients' words (and their permission to
 * publish) before this site goes live; invented reviews mislead visitors.
 *
 * Featured stories point at a project in projects.ts, so the photo, title and
 * place shown beside a quote always match the Portfolio wheel.
 */
export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
}

export interface FeaturedTestimonial extends Testimonial {
  projectId: string;
}

export const featuredTestimonials: FeaturedTestimonial[] = [
  {
    id: "racecourse",
    projectId: "coimbatore-racecourse",
    quote:
      "We handed them a tired 1980s villa and a list of half-formed wishes. Twelve weeks later we walked into a home that felt like it had always been ours - every teak slat exactly where we'd have put it, if we'd known how.",
    name: "Lakshmi & Karthik S.",
    role: "Homeowners, Race Course",
  },
  {
    id: "nilgiris",
    projectId: "nilgiris-highland",
    quote:
      "The mist gets into everything up here. They tested every finish against it before we saw a single sample, and two monsoons on, nothing has warped, swelled or faded.",
    name: "Anand M.",
    role: "Estate owner, Coonoor",
  },
  {
    id: "boatclub",
    projectId: "chennai-boatclub",
    quote:
      "I travel most of the month, so the daily site photos were a lifeline. The handover date written into our contract is the day we moved in - not a week later.",
    name: "Meera V.",
    role: "Penthouse owner, Chennai",
  },
  {
    id: "madurai",
    projectId: "madurai-heritage",
    quote:
      "They restored my grandmother's Athangudi floor tile by tile, then built new carved doors that sit beside the century-old ones without a seam.",
    name: "Ramesh & Devi P.",
    role: "Bungalow owners, Madurai",
  },
];

export const shortTestimonials: Testimonial[] = [
  {
    id: "vr",
    quote: "The VR walkthrough settled three family arguments before a single plank was cut.",
    name: "Sanjana K.",
    role: "Apartment, Bengaluru",
  },
  {
    id: "itemised",
    quote: "Itemised to the last screw. The final bill landed within a few hundred rupees of the estimate.",
    name: "Vikram N.",
    role: "Villa, Coimbatore",
  },
  {
    id: "pooja",
    quote: "Our pooja room is the calmest corner of the house. The carvers explained every motif to my mother.",
    name: "Kavitha R.",
    role: "Pooja room, Chennai",
  },
  {
    id: "handles",
    quote: "Nothing feels off-the-shelf. Even the cabinet pulls were turned on a lathe for us.",
    name: "Arjun & Neha T.",
    role: "Villa, Kochi",
  },
  {
    id: "one-architect",
    quote: "One architect and one phone number, from measurement day to handover.",
    name: "Deepa S.",
    role: "Bungalow, Madurai",
  },
  {
    id: "diwan",
    quote: "The diwan they built is now the most fought-over seat in the house.",
    name: "Harish B.",
    role: "Residence, Erode",
  },
  {
    id: "exams",
    quote: "They planned the noisy work around our children's exams and still handed over on time.",
    name: "Lalitha G.",
    role: "Residence, Tiruppur",
  },
  {
    id: "samples",
    quote: "The sample box arrived before the first meeting. Touching the teak and brass made every choice easy.",
    name: "Rohan D.",
    role: "Apartment, Bengaluru",
  },
];

/**
 * The short note quoted on each Our Work panel, by the kind of work it sits
 * under. The Testimonials section shows every other quote, so none repeats.
 */
export const workPanelNotes = {
  living: "handles",
  bedrooms: "samples",
  furniture: "diwan",
  sacred: "pooja",
} as const satisfies Record<string, Testimonial["id"]>;

const ON_PANELS: ReadonlySet<string> = new Set(Object.values(workPanelNotes));

export function testimonialById(id: string) {
  return shortTestimonials.find((t) => t.id === id) ?? featuredTestimonials.find((t) => t.id === id);
}

/** Every quote that isn't already on an Our Work panel: the long stories first. */
export const testimonialsForFan: Testimonial[] = [
  ...featuredTestimonials,
  ...shortTestimonials.filter((t) => !ON_PANELS.has(t.id)),
];

/** "Lakshmi & Karthik S." -> "LK", "Anand M." -> "AM" */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}
