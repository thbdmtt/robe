export const ARTIFACT_FORMAT = "robe-training-artifact";
export const ARTIFACT_VERSION = "1.0.0";
export const OEIL_READER_COMPATIBILITY = ">=1.0.0 <2.0.0";

export function deriveStimulus(tone, family, intensity, toneIndex, intensityIndex) {
  return {
    id: `${tone.id}--${intensity.id}`,
    familyId: family.id,
    toneId: tone.id,
    toneLabel: tone.label,
    toneShortLabel: tone.shortLabel,
    toneOrder: toneIndex,
    intensityId: intensity.id,
    intensityLabel: intensity.label,
    intensityOrder: intensityIndex,
    displayModel: {
      space: tone.displayModel.space,
      l: tone.displayModel.l + intensity.lightnessDelta,
      c: tone.displayModel.c * intensity.chromaScale,
      h: tone.displayModel.h,
    },
    status: tone.status,
    provenance: tone.provenance,
  };
}

export function buildStimulusCatalog(dataset) {
  return dataset.families.flatMap((family) =>
    family.tones.flatMap((tone, toneIndex) =>
      dataset.intensityOptions.map((intensity, intensityIndex) =>
        deriveStimulus(
          tone,
          family,
          intensity,
          toneIndex,
          intensityIndex,
        ),
      ),
    ),
  );
}

export function buildTrainingArtifact(dataset) {
  const stimuli = buildStimulusCatalog(dataset);

  return {
    artifactFormat: ARTIFACT_FORMAT,
    artifactVersion: ARTIFACT_VERSION,
    dataset,
    stimulusCatalog: {
      derivation: "tone-display-model-plus-governed-intensity-v1",
      count: stimuli.length,
      stimuli,
    },
  };
}

export function stableJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}
