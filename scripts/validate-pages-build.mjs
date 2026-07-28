import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";

const output = new URL("../out/", import.meta.url);
const expectedBase = process.env.GITHUB_PAGES_BASE_PATH ?? "/robe/";
const normalizedBase = expectedBase.endsWith("/")
  ? expectedBase
  : `${expectedBase}/`;

const [html, manifest, serviceWorker] = await Promise.all([
  readFile(new URL("index.html", output), "utf8"),
  readFile(new URL("manifest.webmanifest", output), "utf8").then(JSON.parse),
  readFile(new URL("sw.js", output), "utf8"),
]);

assert.match(html, /<html lang="fr">/);
assert.match(html, /Robe — Atlas chromatique du vin/);
assert.match(
  html,
  /<meta property="og:image" content="https:\/\/thbdmtt\.github\.io\/robe\/og\.png"/,
);
assert(
  html.includes(`${normalizedBase}manifest.webmanifest`),
  `le manifeste doit utiliser la base ${normalizedBase}`,
);
assert(
  html.includes(`${normalizedBase}assets/`),
  `les ressources doivent utiliser la base ${normalizedBase}`,
);
assert.equal(manifest.id, "./");
assert.equal(manifest.start_url, "./");
assert.equal(manifest.scope, "./");
assert.match(serviceWorker, /self\.registration\.scope/);

await Promise.all([
  access(new URL(".nojekyll", output)),
  access(new URL("favicon.png", output)),
  access(new URL("icon-192.png", output)),
  access(new URL("icon-512.png", output)),
  access(new URL("maskable-icon-512.png", output)),
  access(new URL("og.png", output)),
]);

console.log(`Construction Pages valide pour ${normalizedBase}.`);
