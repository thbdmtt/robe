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
assert(
  ["didactic", "provisional", "expert-validated", "measured"].includes(
    dataset.status,
  ),
  `statut global inconnu : ${dataset.status}`,
);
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
const toneCounts = {
  didactic: 0,
  provisional: 0,
  "expert-validated": 0,
  measured: 0,
};
let glassModelCount = 0;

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

    toneCounts[tone.status] += 1;
    if (tone.status === "didactic") {
      assert.equal(
        tone.measurement,
        null,
        `${tone.id}: un repère didactique ne peut pas porter une mesure`,
      );
    }
    if (tone.status === "measured") {
      assert.notEqual(
        tone.measurement,
        null,
        `${tone.id}: le statut mesuré exige une mesure`,
      );
    }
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

    if (tone.glassModel !== null) {
      glassModelCount += 1;
      assert.equal(
        tone.status,
        "measured",
        `${tone.id}: un modèle de verre exige un étalon mesuré`,
      );
      assert.notEqual(
        tone.measurement,
        null,
        `${tone.id}: le modèle de verre doit référencer une mesure`,
      );
      assert.equal(
        tone.glassModel.sourceMeasurementId,
        tone.measurement.id,
        `${tone.id}: la mesure source du modèle de verre ne correspond pas`,
      );
      assert.equal(
        tone.glassModel.provenance.datasetVersion,
        dataset.datasetVersion,
        `${tone.id}: version de provenance du modèle de verre incohérente`,
      );
      for (const sourceRef of tone.glassModel.provenance.sourceRefs) {
        assert(
          sourceIds.has(sourceRef),
          `${tone.id}: source du modèle de verre inconnue (${sourceRef})`,
        );
      }

      assert(
        tone.measurement.repeatCount >= 3,
        `${tone.id}: trois acquisitions indépendantes sont requises pour le modèle de verre`,
      );
      const { quantificationLimitPercent, transmittancePercent } =
        tone.measurement.spectrum;
      transmittancePercent.forEach((value, index) => {
        assert(
          value > quantificationLimitPercent,
          `${tone.id}: T(${380 + index * 5}) doit dépasser la limite de quantification avant extrapolation`,
        );
      });

      const { core, middle, rim } = tone.glassModel.zones;
      assert(
        core.opticalPathLengthMm > middle.opticalPathLengthMm &&
          middle.opticalPathLengthMm > rim.opticalPathLengthMm,
        `${tone.id}: les trajets doivent respecter cœur > milieu > frange`,
      );
    }
  }
}

assert.equal(identifiers.size, 20);
assert(
  glassModelCount === 0 || glassModelCount === identifiers.size,
  `la vue Dans le verre exige une couverture atomique de 20/20, pas ${glassModelCount}/20`,
);
console.log(
  `Jeu chromatique v${dataset.datasetVersion} conforme au schéma ${dataset.schemaVersion} : ${identifiers.size} teintes, ${toneCounts.measured} mesurées, ${glassModelCount} modèles de verre.`,
);
