/**
 * Copies MapLibre's web worker into public/vendor, named by version, so the
 * contact map can load it (src/components/ui/atelier-map.tsx). Runs after
 * every `npm install`; older copies are removed.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync } from "node:fs";

const pkg = new URL("../node_modules/maplibre-gl/package.json", import.meta.url);
if (!existsSync(pkg)) process.exit(0);

const { version } = JSON.parse(readFileSync(pkg, "utf8"));
const name = `maplibre-gl-worker-${version}.mjs`;
const dir = new URL("../public/vendor/", import.meta.url);

mkdirSync(dir, { recursive: true });
for (const file of readdirSync(dir)) {
  if (/^maplibre-gl-worker-.+\.mjs$/.test(file) && file !== name) unlinkSync(new URL(file, dir));
}
copyFileSync(new URL("../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url), new URL(name, dir));
console.log(`maplibre-gl worker -> public/vendor/${name}`);
