import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  ARTIFACT_FORMAT,
  ARTIFACT_VERSION,
  buildStimulusCatalog,
  buildTrainingArtifact,
  stableJson,
} from "../src/publication/training-artifact.mjs";

const root = new URL("../", import.meta.url);
const dataset = JSON.parse(
  await readFile(new URL("src/data/wine-colors.json", root), "utf8"),
);
const artifactText = await readFile(
  new URL(
    `public/artifacts/robe-training/${dataset.datasetVersion}/robe-training-artifact.json`,
    root,
  ),
  "utf8",
);
const artifact = JSON.parse(artifactText);
const manifest = JSON.parse(
  await readFile(
    new URL(
      `public/artifacts/robe-training/${dataset.datasetVersion}/manifest.json`,
      root,
    ),
    "utf8",
  ),
);

test("l’artefact embarque le dataset canonique sans modification", () => {
  assert.deepEqual(artifact.dataset, dataset);
  assert.equal(artifact.artifactFormat, ARTIFACT_FORMAT);
  assert.equal(artifact.artifactVersion, ARTIFACT_VERSION);
  assert.equal(stableJson(buildTrainingArtifact(dataset)), artifactText);
});

test("le catalogue dérive exactement les intensités gouvernées", () => {
  const catalog = buildStimulusCatalog(dataset);
  assert.equal(catalog.length, 60);
  assert.equal(catalog.filter(({ familyId }) => familyId === "red").length, 15);

  for (const stimulus of catalog) {
    const family = dataset.families.find(({ id }) => id === stimulus.familyId);
    const tone = family.tones.find(({ id }) => id === stimulus.toneId);
    const intensity = dataset.intensityOptions.find(
      ({ id }) => id === stimulus.intensityId,
    );
    assert.deepEqual(stimulus.displayModel, {
      space: tone.displayModel.space,
      l: tone.displayModel.l + intensity.lightnessDelta,
      c: tone.displayModel.c * intensity.chromaScale,
      h: tone.displayModel.h,
    });
  }
});

test("le manifeste identifie et protège les octets exacts de l’artefact", () => {
  assert.equal(manifest.datasetVersion, dataset.datasetVersion);
  assert.equal(manifest.schemaVersion, dataset.schemaVersion);
  assert.match(manifest.sourceRevision, /^[a-f0-9]{40}$/);
  assert.equal(manifest.byteLength, Buffer.byteLength(artifactText));
  assert.equal(
    manifest.sha256,
    createHash("sha256").update(artifactText).digest("hex"),
  );
  assert.deepEqual(manifest.contents, {
    tones: 20,
    intensities: 3,
    stimuli: 60,
  });
});
