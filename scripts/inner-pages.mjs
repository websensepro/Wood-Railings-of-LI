// Draft or publish the inner pages:  node scripts/inner-pages.mjs off | on
// Astro ignores files starting with "_", so drafted pages are not built.
import { existsSync, renameSync, readFileSync, writeFileSync } from "node:fs";

const mode = process.argv[2];
if (!["on", "off"].includes(mode)) { console.error("Usage: node scripts/inner-pages.mjs on|off"); process.exit(1); }
const live = mode === "on";
const at = (p) => new URL(p, import.meta.url);
for (const name of ["about", "services", "gallery", "contact"]) {
  const pub = at(`../src/pages/${name}.astro`), draft = at(`../src/pages/_${name}.astro`);
  const [from, to] = live ? [draft, pub] : [pub, draft];
  if (existsSync(from)) renameSync(from, to);
}
const file = at("../src/data/site.ts");
writeFileSync(file, readFileSync(file, "utf8").replace(/innerPages: (true|false)/, `innerPages: ${live}`));
console.log(live ? "Inner pages are LIVE." : "Inner pages are DRAFTED (homepage + catalog only).");
