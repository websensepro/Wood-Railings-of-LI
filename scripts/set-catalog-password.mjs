// Usage: node scripts/set-catalog-password.mjs "NewPassword"
// Writes the SHA-256 hash into src/data/site.ts. Rebuild/redeploy afterwards.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const pw = process.argv[2];
if (!pw) { console.error('Usage: node scripts/set-catalog-password.mjs "NewPassword"'); process.exit(1); }
const hash = createHash("sha256").update(pw).digest("hex");
const file = new URL("../src/data/site.ts", import.meta.url);
const next = readFileSync(file, "utf8").replace(/catalogPasswordHash: "[^"]*"/, `catalogPasswordHash: "${hash}"`);
writeFileSync(file, next);
console.log("Catalog password updated.");
