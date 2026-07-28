import assert from "node:assert/strict";
import test from "node:test";
import {
  OIV_D65_10_DEG_WHITE,
  OIV_SPECTRAL_SAMPLE_COUNT,
  assertOivSpectrum,
  assertSpectrumAboveQuantificationLimit,
  deltaE2000,
  labToLch,
  labToXyz,
  normalizeSpectrumToPathLength,
  normalizeTransmittancePercent,
  rescaleSpectrumToPathLength,
  rescaleTransmittancePercent,
  xyzToLab,
  type Lab,
} from "../src/chromatic";

const SHARMA_TEST_PAIRS: Array<[Lab, Lab, number]> = [
  [{ l: 50, a: 2.6772, b: -79.7751 }, { l: 50, a: 0, b: -82.7485 }, 2.0425],
  [{ l: 50, a: 3.1571, b: -77.2803 }, { l: 50, a: 0, b: -82.7485 }, 2.8615],
  [{ l: 50, a: 2.8361, b: -74.02 }, { l: 50, a: 0, b: -82.7485 }, 3.4412],
  [{ l: 50, a: -1.3802, b: -84.2814 }, { l: 50, a: 0, b: -82.7485 }, 1],
  [{ l: 50, a: -1.1848, b: -84.8006 }, { l: 50, a: 0, b: -82.7485 }, 1],
  [{ l: 50, a: -0.9009, b: -85.5211 }, { l: 50, a: 0, b: -82.7485 }, 1],
  [{ l: 50, a: 0, b: 0 }, { l: 50, a: -1, b: 2 }, 2.3669],
  [{ l: 50, a: -1, b: 2 }, { l: 50, a: 0, b: 0 }, 2.3669],
  [{ l: 50, a: 2.49, b: -0.001 }, { l: 50, a: -2.49, b: 0.0009 }, 7.1792],
  [{ l: 50, a: 2.49, b: -0.001 }, { l: 50, a: -2.49, b: 0.001 }, 7.1792],
  [{ l: 50, a: 2.49, b: -0.001 }, { l: 50, a: -2.49, b: 0.0011 }, 7.2195],
  [{ l: 50, a: 2.49, b: -0.001 }, { l: 50, a: -2.49, b: 0.0012 }, 7.2195],
  [{ l: 50, a: -0.001, b: 2.49 }, { l: 50, a: 0.0009, b: -2.49 }, 4.8045],
  [{ l: 50, a: -0.001, b: 2.49 }, { l: 50, a: 0.001, b: -2.49 }, 4.8045],
  [{ l: 50, a: -0.001, b: 2.49 }, { l: 50, a: 0.0011, b: -2.49 }, 4.7461],
  [{ l: 50, a: 2.5, b: 0 }, { l: 50, a: 0, b: -2.5 }, 4.3065],
  [{ l: 50, a: 2.5, b: 0 }, { l: 73, a: 25, b: -18 }, 27.1492],
  [{ l: 50, a: 2.5, b: 0 }, { l: 61, a: -5, b: 29 }, 22.8977],
  [{ l: 50, a: 2.5, b: 0 }, { l: 56, a: -27, b: -3 }, 31.903],
  [{ l: 50, a: 2.5, b: 0 }, { l: 58, a: 24, b: 15 }, 19.4535],
  [{ l: 50, a: 2.5, b: 0 }, { l: 50, a: 3.1736, b: 0.5854 }, 1],
  [{ l: 50, a: 2.5, b: 0 }, { l: 50, a: 3.2972, b: 0 }, 1],
  [{ l: 50, a: 2.5, b: 0 }, { l: 50, a: 1.8634, b: 0.5757 }, 1],
  [{ l: 50, a: 2.5, b: 0 }, { l: 50, a: 3.2592, b: 0.335 }, 1],
  [{ l: 60.2574, a: -34.0099, b: 36.2677 }, { l: 60.4626, a: -34.1751, b: 39.4387 }, 1.2644],
  [{ l: 63.0109, a: -31.0961, b: -5.8663 }, { l: 62.8187, a: -29.7946, b: -4.0864 }, 1.263],
  [{ l: 61.2901, a: 3.7196, b: -5.3901 }, { l: 61.4292, a: 2.248, b: -4.962 }, 1.8731],
  [{ l: 35.0831, a: -44.1164, b: 3.7933 }, { l: 35.0232, a: -40.0716, b: 1.5901 }, 1.8645],
  [{ l: 22.7233, a: 20.0904, b: -46.694 }, { l: 23.0331, a: 14.973, b: -42.5619 }, 2.0373],
  [{ l: 36.4612, a: 47.858, b: 18.3852 }, { l: 36.2715, a: 50.5065, b: 21.2231 }, 1.4146],
  [{ l: 90.8027, a: -2.0831, b: 1.441 }, { l: 91.1528, a: -1.6435, b: 0.0447 }, 1.4441],
  [{ l: 90.9257, a: -0.5406, b: -0.9208 }, { l: 88.6381, a: -0.8985, b: -0.7239 }, 1.5381],
  [{ l: 6.7747, a: -0.2908, b: -2.4247 }, { l: 5.8714, a: -0.0985, b: -2.2286 }, 0.6377],
  [{ l: 2.0776, a: 0.0795, b: -1.135 }, { l: 0.9033, a: -0.0636, b: -0.5514 }, 0.9082],
];

test("CIEDE2000 reproduit les 34 couples de référence Sharma", () => {
  for (const [reference, sample, expected] of SHARMA_TEST_PAIRS) {
    assert.ok(
      Math.abs(deltaE2000(reference, sample) - expected) < 0.00005,
      `ΔE00 attendu ${expected}`,
    );
  }
});

test("CIEDE2000 est nul pour deux valeurs identiques et symétrique", () => {
  const first = { l: 42.5, a: 18.2, b: 9.1 };
  const second = { l: 46.3, a: 13.8, b: 11.4 };
  assert.equal(deltaE2000(first, first), 0);
  assert.ok(
    Math.abs(deltaE2000(first, second) - deltaE2000(second, first)) <
      Number.EPSILON * 10,
  );
});

test("la conversion Lab ↔ XYZ conserve le blanc OIV D65/10°", () => {
  const whiteLab = xyzToLab(OIV_D65_10_DEG_WHITE);
  assert.deepEqual(whiteLab, { l: 100, a: 0, b: 0 });

  const roundTrip = labToXyz({ l: 41.2, a: 32.5, b: 18.75 });
  const restored = xyzToLab(roundTrip);
  assert.ok(Math.abs(restored.l - 41.2) < 1e-12);
  assert.ok(Math.abs(restored.a - 32.5) < 1e-12);
  assert.ok(Math.abs(restored.b - 18.75) < 1e-12);
});

test("Lab est converti en chroma et angle de teinte", () => {
  const chromatic = labToLch({ l: 50, a: 3, b: 4 });
  assert.equal(chromatic.l, 50);
  assert.equal(chromatic.c, 5);
  assert.ok(
    chromatic.h !== null &&
      Math.abs(chromatic.h - 53.13010235415598) < 1e-12,
  );
  assert.deepEqual(labToLch({ l: 50, a: 0, b: 0 }), {
    l: 50,
    c: 0,
    h: null,
  });
});

test("la transmittance est normalisée par la loi de Beer-Lambert", () => {
  assert.ok(
    Math.abs(normalizeTransmittancePercent(80, 1) - 10.73741824) < 1e-8,
  );
  assert.equal(normalizeTransmittancePercent(62.5, 10), 62.5);
  assert.equal(normalizeTransmittancePercent(0, 1), 0);
});

test("Beer-Lambert recalcule chaque longueur d’onde vers un trajet plus court", () => {
  assert.ok(
    Math.abs(rescaleTransmittancePercent(25, 10, 5) - 50) <
      Number.EPSILON * 10,
  );
  assert.ok(
    Math.abs(
      rescaleTransmittancePercent(25, 10, 2.5) - 70.71067811865476,
    ) < 1e-12,
  );

  const original = 73.25;
  const normalized = rescaleTransmittancePercent(original, 1, 10);
  const restored = rescaleTransmittancePercent(normalized, 10, 1);
  assert.ok(Math.abs(restored - original) < 1e-12);
});

test("une valeur instrumentale nulle ne fabrique pas une frange plus claire", () => {
  assert.throws(
    () => rescaleTransmittancePercent(0, 10, 2),
    /remesurer l’échantillon/,
  );
  assert.equal(rescaleTransmittancePercent(0, 10, 10), 0);
  assert.equal(rescaleTransmittancePercent(0, 1, 10), 0);
});

test("un spectre OIV contient 81 valeurs bornées et se normalise", () => {
  const spectrum = Array.from(
    { length: OIV_SPECTRAL_SAMPLE_COUNT },
    () => 80,
  );
  assert.doesNotThrow(() => assertOivSpectrum(spectrum));

  const normalized = normalizeSpectrumToPathLength(spectrum, 1);
  assert.equal(normalized.length, OIV_SPECTRAL_SAMPLE_COUNT);
  assert.ok(Math.abs(normalized[0] - 10.73741824) < 1e-8);
  assert.throws(() => assertOivSpectrum(spectrum.slice(1)), /81 valeurs/);
});

test("un spectre de verre doit dépasser la limite de quantification", () => {
  const spectrum = Array.from(
    { length: OIV_SPECTRAL_SAMPLE_COUNT },
    () => 25,
  );
  spectrum[12] = 0.2;

  assert.doesNotThrow(() =>
    assertSpectrumAboveQuantificationLimit(spectrum, 0.1),
  );
  assert.throws(
    () => assertSpectrumAboveQuantificationLimit(spectrum, 0.2),
    /440 nm ne dépasse pas/,
  );

  const shortened = rescaleSpectrumToPathLength(spectrum, 10, 5);
  assert.equal(shortened.length, OIV_SPECTRAL_SAMPLE_COUNT);
  assert.ok(Math.abs(shortened[0] - 50) < Number.EPSILON * 10);
});
