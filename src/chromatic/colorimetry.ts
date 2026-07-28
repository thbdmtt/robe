export type Lab = Readonly<{
  l: number;
  a: number;
  b: number;
}>;

export type Lch = Readonly<{
  l: number;
  c: number;
  h: number | null;
}>;

export type Xyz = Readonly<{
  x: number;
  y: number;
  z: number;
}>;

export type DeltaEWeights = Readonly<{
  lightness: number;
  chroma: number;
  hue: number;
}>;

export const OIV_D65_10_DEG_WHITE: Xyz = {
  x: 94.825,
  y: 100,
  z: 107.381,
};

export const OIV_SPECTRAL_START_NM = 380;
export const OIV_SPECTRAL_END_NM = 780;
export const OIV_SPECTRAL_STEP_NM = 5;
export const OIV_SPECTRAL_SAMPLE_COUNT =
  (OIV_SPECTRAL_END_NM - OIV_SPECTRAL_START_NM) /
    OIV_SPECTRAL_STEP_NM +
  1;

const DEFAULT_DELTA_E_WEIGHTS: DeltaEWeights = {
  lightness: 1,
  chroma: 1,
  hue: 1,
};

const CIE_EPSILON = 216 / 24389;
const CIE_KAPPA = 24389 / 27;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function assertFinite(value: number, name: string) {
  if (!Number.isFinite(value)) {
    throw new TypeError(`${name} doit être un nombre fini.`);
  }
}

function assertPositive(value: number, name: string) {
  assertFinite(value, name);
  if (value <= 0) {
    throw new RangeError(`${name} doit être strictement positif.`);
  }
}

function normalizeHueDegrees(angle: number) {
  return ((angle % 360) + 360) % 360;
}

function labPivot(value: number) {
  return value > CIE_EPSILON
    ? Math.cbrt(value)
    : (CIE_KAPPA * value + 16) / 116;
}

function inverseLabPivot(value: number) {
  const cubed = value ** 3;
  return cubed > CIE_EPSILON
    ? cubed
    : (116 * value - 16) / CIE_KAPPA;
}

export function xyzToLab(
  xyz: Xyz,
  white: Xyz = OIV_D65_10_DEG_WHITE,
): Lab {
  assertPositive(white.x, "Xn");
  assertPositive(white.y, "Yn");
  assertPositive(white.z, "Zn");
  assertFinite(xyz.x, "X");
  assertFinite(xyz.y, "Y");
  assertFinite(xyz.z, "Z");

  const fx = labPivot(xyz.x / white.x);
  const fy = labPivot(xyz.y / white.y);
  const fz = labPivot(xyz.z / white.z);

  return {
    l: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

export function labToXyz(
  lab: Lab,
  white: Xyz = OIV_D65_10_DEG_WHITE,
): Xyz {
  assertPositive(white.x, "Xn");
  assertPositive(white.y, "Yn");
  assertPositive(white.z, "Zn");
  assertFinite(lab.l, "L*");
  assertFinite(lab.a, "a*");
  assertFinite(lab.b, "b*");

  const fy = (lab.l + 16) / 116;
  const fx = fy + lab.a / 500;
  const fz = fy - lab.b / 200;

  return {
    x: white.x * inverseLabPivot(fx),
    y: white.y * inverseLabPivot(fy),
    z: white.z * inverseLabPivot(fz),
  };
}

export function labToLch(lab: Lab): Lch {
  assertFinite(lab.l, "L*");
  assertFinite(lab.a, "a*");
  assertFinite(lab.b, "b*");

  const chroma = Math.hypot(lab.a, lab.b);
  return {
    l: lab.l,
    c: chroma,
    h:
      chroma <= Number.EPSILON
        ? null
        : normalizeHueDegrees(Math.atan2(lab.b, lab.a) * RAD_TO_DEG),
  };
}

export function rescaleTransmittancePercent(
  transmittancePercent: number,
  measuredPathLengthMm: number,
  targetPathLengthMm: number,
) {
  assertFinite(transmittancePercent, "La transmittance");
  assertPositive(measuredPathLengthMm, "Le trajet optique mesuré");
  assertPositive(targetPathLengthMm, "Le trajet optique cible");

  if (transmittancePercent < 0 || transmittancePercent > 100) {
    throw new RangeError("La transmittance doit être comprise entre 0 et 100 %.");
  }
  if (
    transmittancePercent === 0 &&
    targetPathLengthMm < measuredPathLengthMm
  ) {
    throw new RangeError(
      "Une transmittance nulle ne peut pas être extrapolée vers un trajet plus court ; il faut remesurer l’échantillon dans la zone quantifiable de l’instrument.",
    );
  }
  if (transmittancePercent === 0) return 0;

  const ratio = targetPathLengthMm / measuredPathLengthMm;
  return 100 * (transmittancePercent / 100) ** ratio;
}

export function rescaleSpectrumToPathLength(
  transmittancePercent: readonly number[],
  measuredPathLengthMm: number,
  targetPathLengthMm: number,
) {
  return transmittancePercent.map((value) =>
    rescaleTransmittancePercent(
      value,
      measuredPathLengthMm,
      targetPathLengthMm,
    ),
  );
}

export function normalizeTransmittancePercent(
  transmittancePercent: number,
  measuredPathLengthMm: number,
  normalizedPathLengthMm = 10,
) {
  return rescaleTransmittancePercent(
    transmittancePercent,
    measuredPathLengthMm,
    normalizedPathLengthMm,
  );
}

export function normalizeSpectrumToPathLength(
  transmittancePercent: readonly number[],
  measuredPathLengthMm: number,
  normalizedPathLengthMm = 10,
) {
  return rescaleSpectrumToPathLength(
    transmittancePercent,
    measuredPathLengthMm,
    normalizedPathLengthMm,
  );
}

export function assertOivSpectrum(
  transmittancePercent: readonly number[],
) {
  if (transmittancePercent.length !== OIV_SPECTRAL_SAMPLE_COUNT) {
    throw new RangeError(
      `Un spectre OIV doit contenir ${OIV_SPECTRAL_SAMPLE_COUNT} valeurs.`,
    );
  }

  transmittancePercent.forEach((value, index) => {
    assertFinite(value, `T(${OIV_SPECTRAL_START_NM + index * OIV_SPECTRAL_STEP_NM})`);
    if (value < 0 || value > 100) {
      throw new RangeError(
        `La transmittance à ${OIV_SPECTRAL_START_NM + index * OIV_SPECTRAL_STEP_NM} nm est hors de [0, 100].`,
      );
    }
  });
}

export function assertSpectrumAboveQuantificationLimit(
  transmittancePercent: readonly number[],
  quantificationLimitPercent: number,
) {
  assertOivSpectrum(transmittancePercent);
  assertFinite(
    quantificationLimitPercent,
    "La limite de quantification",
  );
  if (
    quantificationLimitPercent < 0 ||
    quantificationLimitPercent >= 100
  ) {
    throw new RangeError(
      "La limite de quantification doit être comprise entre 0 inclus et 100 % exclu.",
    );
  }

  transmittancePercent.forEach((value, index) => {
    if (value <= quantificationLimitPercent) {
      throw new RangeError(
        `La transmittance à ${OIV_SPECTRAL_START_NM + index * OIV_SPECTRAL_STEP_NM} nm ne dépasse pas la limite de quantification.`,
      );
    }
  });
}

export function deltaE2000(
  reference: Lab,
  sample: Lab,
  weights: DeltaEWeights = DEFAULT_DELTA_E_WEIGHTS,
) {
  for (const [name, value] of Object.entries({
    "L* de référence": reference.l,
    "a* de référence": reference.a,
    "b* de référence": reference.b,
    "L* de l’échantillon": sample.l,
    "a* de l’échantillon": sample.a,
    "b* de l’échantillon": sample.b,
  })) {
    assertFinite(value, name);
  }
  assertPositive(weights.lightness, "kL");
  assertPositive(weights.chroma, "kC");
  assertPositive(weights.hue, "kH");

  const c1 = Math.hypot(reference.a, reference.b);
  const c2 = Math.hypot(sample.a, sample.b);
  const cMean = (c1 + c2) / 2;
  const cMean7 = cMean ** 7;
  const g = 0.5 * (1 - Math.sqrt(cMean7 / (cMean7 + 25 ** 7)));

  const a1Prime = (1 + g) * reference.a;
  const a2Prime = (1 + g) * sample.a;
  const c1Prime = Math.hypot(a1Prime, reference.b);
  const c2Prime = Math.hypot(a2Prime, sample.b);

  const h1Prime =
    c1Prime === 0
      ? 0
      : normalizeHueDegrees(Math.atan2(reference.b, a1Prime) * RAD_TO_DEG);
  const h2Prime =
    c2Prime === 0
      ? 0
      : normalizeHueDegrees(Math.atan2(sample.b, a2Prime) * RAD_TO_DEG);

  const deltaLPrime = sample.l - reference.l;
  const deltaCPrime = c2Prime - c1Prime;
  const hueDifference = h2Prime - h1Prime;
  let deltaHuePrime = 0;

  if (c1Prime * c2Prime !== 0) {
    if (Math.abs(hueDifference) <= 180) {
      deltaHuePrime = hueDifference;
    } else if (hueDifference > 180) {
      deltaHuePrime = hueDifference - 360;
    } else {
      deltaHuePrime = hueDifference + 360;
    }
  }

  const deltaHPrime =
    2 *
    Math.sqrt(c1Prime * c2Prime) *
    Math.sin((deltaHuePrime / 2) * DEG_TO_RAD);
  const lMeanPrime = (reference.l + sample.l) / 2;
  const cMeanPrime = (c1Prime + c2Prime) / 2;

  let hMeanPrime = h1Prime + h2Prime;
  if (c1Prime * c2Prime !== 0) {
    if (Math.abs(h1Prime - h2Prime) <= 180) {
      hMeanPrime /= 2;
    } else if (h1Prime + h2Prime < 360) {
      hMeanPrime = (h1Prime + h2Prime + 360) / 2;
    } else {
      hMeanPrime = (h1Prime + h2Prime - 360) / 2;
    }
  }

  const t =
    1 -
    0.17 * Math.cos((hMeanPrime - 30) * DEG_TO_RAD) +
    0.24 * Math.cos(2 * hMeanPrime * DEG_TO_RAD) +
    0.32 * Math.cos((3 * hMeanPrime + 6) * DEG_TO_RAD) -
    0.2 * Math.cos((4 * hMeanPrime - 63) * DEG_TO_RAD);
  const lightnessOffsetSquared = (lMeanPrime - 50) ** 2;
  const sL =
    1 +
    (0.015 * lightnessOffsetSquared) /
      Math.sqrt(20 + lightnessOffsetSquared);
  const sC = 1 + 0.045 * cMeanPrime;
  const sH = 1 + 0.015 * cMeanPrime * t;
  const deltaTheta =
    30 * Math.exp(-(((hMeanPrime - 275) / 25) ** 2));
  const cMeanPrime7 = cMeanPrime ** 7;
  const rC = 2 * Math.sqrt(cMeanPrime7 / (cMeanPrime7 + 25 ** 7));
  const rT = -Math.sin(2 * deltaTheta * DEG_TO_RAD) * rC;

  const lightnessTerm = deltaLPrime / (weights.lightness * sL);
  const chromaTerm = deltaCPrime / (weights.chroma * sC);
  const hueTerm = deltaHPrime / (weights.hue * sH);

  return Math.sqrt(
    lightnessTerm ** 2 +
      chromaTerm ** 2 +
      hueTerm ** 2 +
      rT * chromaTerm * hueTerm,
  );
}
