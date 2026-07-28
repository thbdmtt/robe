import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import Ajv2020 from "ajv/dist/2020.js";

const [dataset, schema] = await Promise.all(
  [
    new URL("../src/data/wine-colors.json", import.meta.url),
    new URL("../src/data/wine-colors.schema.json", import.meta.url),
  ].map(async (url) => JSON.parse(await readFile(url, "utf8"))),
);

const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);

function firstTone(source) {
  return source.families[0].tones[0];
}

function measuredToneWithGlassModel() {
  const source = structuredClone(dataset);
  const tone = firstTone(source);
  tone.status = "measured";
  tone.measurement = {
    id: "measurement-yellow-green-001",
    measuredAt: "2026-07-28",
    instrument: {
      manufacturer: "Instrument test",
      model: "Modèle test",
      calibration: "Calibration test",
    },
    sample: {
      clarified: true,
      degassed: true,
    },
    repeatCount: 3,
    spectrum: {
      startNm: 380,
      endNm: 780,
      stepNm: 5,
      measuredPathLengthMm: 10,
      normalizedPathLengthMm: 10,
      quantificationLimitPercent: 0.1,
      transmittancePercent: Array.from({ length: 81 }, () => 50),
    },
    lab: {
      l: 50,
      a: 10,
      b: 20,
      illuminant: "D65",
      observerDeg: 10,
      normalizedPathLengthMm: 10,
    },
  };
  tone.glassModel = {
    status: "spectrally-derived",
    protocol: "ROBE-GLASS-SPECTRAL-v0.2",
    sourceMeasurementId: tone.measurement.id,
    geometry: {
      glassStandard: "ISO-3591:1977",
      fillVolumeMl: 50,
      tiltDeg: 40,
      viewingAxis: {
        elevationDeg: 0,
        azimuthDeg: 0,
        referenceFrame: "Repère de test documenté",
      },
      background: "achromatic-uniform",
      pathLengthMethod: "Méthode de test documentée",
    },
    derivation: {
      method: "beer-lambert-per-wavelength",
      input: "raw-transmittance-spectrum",
      analysisObserverDeg: 10,
      displayObserverDeg: 2,
    },
    zones: {
      core: {
        status: "spectrally-derived",
        opticalPathLengthMm: 8,
        displayModel: tone.displayModel,
      },
      middle: {
        status: "spectrally-derived",
        opticalPathLengthMm: 4,
        displayModel: tone.displayModel,
      },
      rim: {
        status: "spectrally-derived",
        opticalPathLengthMm: 1,
        displayModel: tone.displayModel,
      },
    },
    provenance: tone.provenance,
  };
  return source;
}

test("le jeu courant reste conforme au schéma", () => {
  assert.equal(validate(dataset), true, ajv.errorsText(validate.errors));
});

test("l’ancienne forme cœur–milieu–frange isolée est refusée", () => {
  const source = structuredClone(dataset);
  const tone = firstTone(source);
  tone.glassModel = {
    status: "didactic",
    core: tone.displayModel,
    middle: tone.displayModel,
    rim: tone.displayModel,
    provenance: tone.provenance,
  };

  assert.equal(validate(source), false);
});

test("un modèle spectral est refusé sur un repère didactique sans mesure", () => {
  const source = measuredToneWithGlassModel();
  const tone = firstTone(source);
  tone.status = "didactic";
  tone.measurement = null;

  assert.equal(validate(source), false);
});

test("la nouvelle forme relie géométrie, mesure et zones dérivées", () => {
  const source = measuredToneWithGlassModel();
  assert.equal(validate(source), true, ajv.errorsText(validate.errors));
});
