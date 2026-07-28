import source from "./wine-colors.json";

export type FamilyId = "white" | "rose" | "red" | "maceration";
export type IntensityId = "pale" | "medium" | "deep";
export type ToneStatus =
  | "didactic"
  | "provisional"
  | "expert-validated"
  | "measured";

export type DisplayModel = {
  space: "oklch";
  l: number;
  c: number;
  h: number;
};

export type Provenance = {
  method: string;
  datasetVersion: string;
  sourceRefs: string[];
};

export type Measurement = {
  id: string;
  measuredAt: string;
  instrument: {
    manufacturer: string;
    model: string;
    serial?: string;
    calibration: string;
  };
  sample: {
    clarified: boolean;
    degassed: boolean;
    temperatureC?: number;
    notes?: string;
  };
  repeatCount: number;
  spectrum: {
    startNm: 380;
    endNm: 780;
    stepNm: 5;
    measuredPathLengthMm: number;
    normalizedPathLengthMm: 10;
    quantificationLimitPercent: number;
    transmittancePercent: number[];
  };
  lab: {
    l: number;
    a: number;
    b: number;
    illuminant: "D65";
    observerDeg: 10;
    normalizedPathLengthMm: 10;
  };
};

export type GlassZone = {
  status: "spectrally-derived";
  opticalPathLengthMm: number;
  displayModel: DisplayModel;
};

export type GlassModel = {
  status: "spectrally-derived";
  protocol: "ROBE-GLASS-SPECTRAL-v0.2";
  sourceMeasurementId: string;
  geometry: {
    glassStandard: "ISO-3591:1977";
    fillVolumeMl: number;
    tiltDeg: number;
    viewingAxis: {
      elevationDeg: number;
      azimuthDeg: number;
      referenceFrame: string;
    };
    background: "achromatic-uniform";
    pathLengthMethod: string;
  };
  derivation: {
    method: "beer-lambert-per-wavelength";
    input: "raw-transmittance-spectrum";
    analysisObserverDeg: 10;
    displayObserverDeg: 2;
  };
  zones: {
    core: GlassZone;
    middle: GlassZone;
    rim: GlassZone;
  };
  provenance: Provenance;
};

export type Tone = {
  id: string;
  label: string;
  shortLabel: string;
  observation: string;
  memory: string;
  evolution: string;
  status: ToneStatus;
  l: number;
  c: number;
  h: number;
  glassModel: GlassModel | null;
  measurement: Measurement | null;
  provenance: Provenance;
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
    status: tone.status as ToneStatus,
    l: tone.displayModel.l,
    c: tone.displayModel.c,
    h: tone.displayModel.h,
    glassModel: tone.glassModel as GlassModel | null,
    measurement: tone.measurement as Measurement | null,
    provenance: tone.provenance,
  })),
})) satisfies Family[];

export default source;
