export const palette = {
  ivory: "#F3F0E8",
  cream: "#FAF8F5",
  ink: "#08090B",
  smoke: "#08090B",
  smokeSoft: "#1A1B1E",
  teak: "#434341",
  brass: "#9C7D4C",
  terracotta: "#C46D45",
} as const;

export type PaletteColor = keyof typeof palette;

