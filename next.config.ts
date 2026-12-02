import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Tailwind runs through PostCSS (postcss.config.mjs), which Next handles
  // natively. A custom turbopack.rules "*.css" loader was used before, but
  // Turbopack didn't reliably invalidate it, so CSS edits often never
  // reached the browser.
};

export default nextConfig;
