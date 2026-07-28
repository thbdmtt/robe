import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sourceUrl = new URL("../src/data/wine-colors.json", import.meta.url);
const dataset = JSON.parse(await readFile(sourceUrl, "utf8"));

assert.match(dataset.schemaVersion, /^\d+\.\d+\.\d+$/);
assert.match(dataset.datasetVersion, /^\d+\.\d+\.\d+$/);
assert.equal(dataset.status, "didactic");
assert.equal(dataset.methodology.displaySpace, "OKLCH");
assert.equal(dataset.methodology.measurementReference, null);

assert.deepEqual(
  dataset.intensityOptions.map(({ id }) => id),
  ["pale", "medium", "deep"],
);

assert.deepEqual(
  dataset.families.map(({ id }) => id),
  ["white", "rose", "red", "maceration"],
);

const identifiers = new Set();

for (const family of dataset.families) {
  assert.equal(family.tones.length, 5, `${family.id}: cinq teintes attendues`);

  for (const tone of family.tones) {
    assert.match(tone.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert(!identifiers.has(tone.id), `identifiant dupliqué : ${tone.id}`);
    identifiers.add(tone.id);

    assert.equal(tone.status, "didactic");
    assert.equal(tone.measurement, null);
    assert.equal(tone.displayModel.space, "oklch");
    assert(
      Number.isFinite(tone.displayModel.l) &&
        tone.displayModel.l >= 0 &&
        tone.displayModel.l <= 1,
      `${tone.id}: luminosité OKLCH invalide`,
    );
    assert(
      Number.isFinite(tone.displayModel.c) &&
        tone.displayModel.c >= 0 &&
        tone.displayModel.c <= 0.4,
      `${tone.id}: chroma OKLCH invalide`,
    );
    assert(
      Number.isFinite(tone.displayModel.h) &&
        tone.displayModel.h >= 0 &&
        tone.displayModel.h < 360,
      `${tone.id}: angle de teinte OKLCH invalide`,
    );
    assert.equal(tone.provenance.datasetVersion, dataset.datasetVersion);
  }
}

assert.equal(identifiers.size, 20);
console.log(
  `Jeu chromatique v${dataset.datasetVersion} valide : ${identifiers.size} teintes didactiques.`,
);
