import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import Ajv2020 from "ajv/dist/2020.js";

const sourceUrl = new URL("../src/data/wine-colors.json", import.meta.url);
const schemaUrl = new URL(
  "../src/data/wine-colors.schema.json",
  import.meta.url,
);
const [dataset, schema] = await Promise.all(
  [sourceUrl, schemaUrl].map(async (url) =>
    JSON.parse(await readFile(url, "utf8")),
  ),
);

const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);
const schemaValid = validate(dataset);

assert(
  schemaValid,
  `Le jeu chromatique ne respecte pas son schéma :\n${ajv.errorsText(
    validate.errors,
    { separator: "\n" },
  )}`,
);

assert.match(dataset.schemaVersion, /^\d+\.\d+\.\d+$/);
assert.match(dataset.datasetVersion, /^\d+\.\d+\.\d+$/);
assert.equal(dataset.status, "didactic");
assert.equal(dataset.methodology.displaySpace, "OKLCH");
assert.equal(dataset.methodology.measurementReference, null);
assert.deepEqual(dataset.methodology.targetProtocol.spectralRangeNm, {
  start: 380,
  end: 780,
  step: 5,
  sampleCount: 81,
});
assert.equal(dataset.methodology.targetProtocol.illuminant, "D65");
assert.equal(dataset.methodology.targetProtocol.observerDeg, 10);
assert.equal(dataset.methodology.targetProtocol.normalizedPathLengthMm, 10);
assert.equal(
  dataset.methodology.targetProtocol.differenceFormula,
  "CIEDE2000",
);

assert.deepEqual(
  dataset.intensityOptions.map(({ id }) => id),
  ["pale", "medium", "deep"],
);

assert.deepEqual(
  dataset.families.map(({ id }) => id),
  ["white", "rose", "red", "maceration"],
);

const identifiers = new Set();
const sourceIds = new Set();

for (const source of dataset.methodology.sources) {
  assert(!sourceIds.has(source.id), `source dupliquée : ${source.id}`);
  sourceIds.add(source.id);
}

assert(
  sourceIds.has(dataset.methodology.targetProtocol.sourceRef),
  "la source du protocole OIV doit être résolue",
);

for (const family of dataset.families) {
  assert.equal(family.tones.length, 5, `${family.id}: cinq teintes attendues`);

  for (const tone of family.tones) {
    assert.match(tone.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert(!identifiers.has(tone.id), `identifiant dupliqué : ${tone.id}`);
    identifiers.add(tone.id);

    assert.equal(tone.status, "didactic");
    assert.equal(tone.measurement, null);
    assert.equal(
      tone.glassModel,
      null,
      `${tone.id}: aucun modèle de verre ne peut être publié sans valeurs propres et provenance`,
    );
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
    for (const intensity of dataset.intensityOptions) {
      const derivedLightness =
        tone.displayModel.l + intensity.lightnessDelta;
      const derivedChroma =
        tone.displayModel.c * intensity.chromaScale;
      assert(
        derivedLightness >= 0 && derivedLightness <= 1,
        `${tone.id}/${intensity.id}: luminosité dérivée hors domaine`,
      );
      assert(
        derivedChroma >= 0 && derivedChroma <= 0.4,
        `${tone.id}/${intensity.id}: chroma dérivée hors domaine`,
      );
    }
    assert.equal(tone.provenance.datasetVersion, dataset.datasetVersion);
    for (const sourceRef of tone.provenance.sourceRefs) {
      assert(
        sourceIds.has(sourceRef),
        `${tone.id}: source de provenance inconnue (${sourceRef})`,
      );
    }
  }
}

assert.equal(identifiers.size, 20);
console.log(
  `Jeu chromatique v${dataset.datasetVersion} conforme au schéma ${dataset.schemaVersion} : ${identifiers.size} teintes didactiques.`,
);
