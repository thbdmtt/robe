import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import {
  ARTIFACT_FORMAT,
  ARTIFACT_VERSION,
  OEIL_READER_COMPATIBILITY,
  buildTrainingArtifact,
  stableJson,
} from "../src/publication/training-artifact.mjs";

const execFileAsync = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const datasetPath = path.join(root, "src/data/wine-colors.json");
const schemaPath = path.join(root, "src/data/wine-colors.schema.json");
const outputRoot = path.join(root, "public/artifacts/robe-training");
const checkOnly = process.argv.includes("--check");

const [datasetText, schemaText] = await Promise.all([
  readFile(datasetPath, "utf8"),
  readFile(schemaPath, "utf8"),
]);
const dataset = JSON.parse(datasetText);
const schema = JSON.parse(schemaText);

const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);
assert(
  validate(dataset),
  `Le dataset canonique est invalide :\n${ajv.errorsText(validate.errors)}`,
);

const versionDirectory = path.join(outputRoot, dataset.datasetVersion);
let sourceRevision;
if (checkOnly) {
  const publishedManifest = JSON.parse(
    await readFile(path.join(versionDirectory, "manifest.json"), "utf8"),
  );
  sourceRevision = publishedManifest.sourceRevision;
} else {
  await execFileAsync(
    "git",
    [
      "diff",
      "--quiet",
      "HEAD",
      "--",
      "src/data/wine-colors.json",
      "src/data/wine-colors.schema.json",
    ],
    { cwd: root },
  ).catch(() => {
    throw new Error(
      "La source chromatique doit être commitée avant de générer un artefact publiable.",
    );
  });
  const { stdout: sourceRevisionOutput } = await execFileAsync(
    "git",
    [
      "log",
      "-1",
      "--format=%H",
      "--",
      "src/data/wine-colors.json",
      "src/data/wine-colors.schema.json",
    ],
    { cwd: root },
  );
  sourceRevision = sourceRevisionOutput.trim();
}
assert.match(
  sourceRevision,
  /^[a-f0-9]{40}$/,
  "La révision Git de la source chromatique est introuvable.",
);

const artifact = buildTrainingArtifact(dataset);
const artifactText = stableJson(artifact);
const sha256 = createHash("sha256").update(artifactText).digest("hex");
const manifest = {
  artifactFormat: ARTIFACT_FORMAT,
  artifactVersion: ARTIFACT_VERSION,
  artifactFile: "robe-training-artifact.json",
  schemaFile: "wine-colors.schema.json",
  datasetVersion: dataset.datasetVersion,
  schemaVersion: dataset.schemaVersion,
  sourceRevision,
  sha256,
  byteLength: Buffer.byteLength(artifactText),
  readerCompatibility: {
    oeil: OEIL_READER_COMPATIBILITY,
  },
  contents: {
    tones: dataset.families.reduce(
      (count, family) => count + family.tones.length,
      0,
    ),
    intensities: dataset.intensityOptions.length,
    stimuli: artifact.stimulusCatalog.count,
  },
};
const manifestText = stableJson(manifest);
const schemaOutputText = stableJson(schema);
const expectedFiles = new Map([
  [path.join(versionDirectory, "robe-training-artifact.json"), artifactText],
  [path.join(versionDirectory, "manifest.json"), manifestText],
  [path.join(versionDirectory, "wine-colors.schema.json"), schemaOutputText],
]);

if (checkOnly) {
  for (const [file, expected] of expectedFiles) {
    const actual = await readFile(file, "utf8").catch(() => null);
    assert.equal(
      actual,
      expected,
      `L’artefact publié est absent ou obsolète : ${path.relative(root, file)}`,
    );
  }
  console.log(
    `Artefact Robe ${dataset.datasetVersion} vérifié (${sha256}, ${artifact.stimulusCatalog.count} stimuli).`,
  );
} else {
  await mkdir(versionDirectory, { recursive: true });
  await Promise.all(
    [...expectedFiles].map(([file, contents]) => writeFile(file, contents)),
  );
  console.log(
    `Artefact Robe ${dataset.datasetVersion} généré dans ${path.relative(root, versionDirectory)} (${sha256}).`,
  );
}
