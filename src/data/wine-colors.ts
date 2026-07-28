import source from "./wine-colors.json";

export type FamilyId = "white" | "rose" | "red" | "maceration";
export type IntensityId = "pale" | "medium" | "deep";

export type DisplayModel = {
  space: "oklch";
  l: number;
  c: number;
  h: number;
};

export type GlassModel = {
  status: "didactic" | "provisional" | "expert-validated" | "measured";
  core: DisplayModel;
  middle: DisplayModel;
  rim: DisplayModel;
  provenance: {
    method: string;
    datasetVersion: string;
    sourceRefs: string[];
  };
};

export type Tone = {
  id: string;
  label: string;
  shortLabel: string;
  observation: string;
  memory: string;
  evolution: string;
  status: "didactic";
  l: number;
  c: number;
  h: number;
  glassModel: GlassModel | null;
  provenance: {
    method: string;
    datasetVersion: string;
    sourceRefs: string[];
  };
};

export type Family = {
  id: FamilyId;
  label: string;
  section: string;
  descriptor: string;
  introduction: string;
  tones: Tone[];
};

export type IntensityOption = {
  id: IntensityId;
  label: string;
  technical: string;
  lightnessDelta: number;
  chromaScale: number;
};

export const datasetVersion = source.datasetVersion;
export const schemaVersion = source.schemaVersion;
export const targetProtocol = source.methodology.targetProtocol;
export const methodologySources = source.methodology.sources;
export const librarySummary = {
  total: source.families.reduce(
    (count, family) => count + family.tones.length,
    0,
  ),
  didactic: source.families.reduce(
    (count, family) =>
      count +
      family.tones.filter((tone) => tone.status === "didactic").length,
    0,
  ),
  measured: source.families.reduce(
    (count, family) =>
      count + family.tones.filter((tone) => tone.status === "measured").length,
    0,
  ),
};

export const intensityOptions =
  source.intensityOptions as IntensityOption[];

export const families = source.families.map((family) => ({
  ...family,
  id: family.id as FamilyId,
  tones: family.tones.map((tone) => ({
    id: tone.id,
    label: tone.label,
    shortLabel: tone.shortLabel,
    observation: tone.observation,
    memory: tone.memory,
    evolution: tone.evolution,
    status: tone.status as "didactic",
    l: tone.displayModel.l,
    c: tone.displayModel.c,
    h: tone.displayModel.h,
    glassModel: tone.glassModel as GlassModel | null,
    provenance: tone.provenance,
  })),
})) satisfies Family[];

export default source;
