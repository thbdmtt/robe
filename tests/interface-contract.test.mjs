import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [component, stylesheet, dataset] = await Promise.all([
  readFile(new URL("../app/robe-app.tsx", import.meta.url), "utf8"),
  readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  readFile(new URL("../src/data/wine-colors.json", import.meta.url), "utf8").then(
    JSON.parse,
  ),
]);

test("aucune couleur cœur ou frange n’est synthétisée dans l’interface", () => {
  assert.doesNotMatch(component, /\b(?:coreColor|rimColor|viewMode)\b/);
  assert.doesNotMatch(stylesheet, /\.sample-lens\.glass|--core-color|--rim-color/);

  const tones = dataset.families.flatMap((family) => family.tones);
  assert.equal(tones.length, 20);
  assert(tones.every((tone) => tone.glassModel === null));
});

test("les intensités sont appliquées sans correction chromatique silencieuse", () => {
  const resolver = component.match(
    /function resolveDisplayModel\(([\s\S]*?)\n\}/,
  );
  assert(resolver, "fonction resolveDisplayModel introuvable");
  assert.doesNotMatch(resolver[0], /clamp|min|max/);
});

test("la chambre d’observation utilise un fond uniforme sans motif adjacent", () => {
  const isolationRule = stylesheet.match(/\.isolation-room \{([\s\S]*?)\n\}/);
  assert(isolationRule, "règle .isolation-room introuvable");
  assert.match(isolationRule[1], /background:\s*#d8d8d8;/);
  assert.doesNotMatch(isolationRule[1], /gradient|image|pattern/);
  assert.doesNotMatch(stylesheet, /\.isolation-room::(?:before|after)/);

  const isolatedLensRules = [
    ...stylesheet.matchAll(/\.isolated-lens \{([\s\S]*?)\n\}/g),
  ];
  const neutralLensRule = isolatedLensRules.find((rule) =>
    rule[1].includes("box-shadow: none"),
  );
  assert(neutralLensRule, "surcharge neutre .isolated-lens introuvable");
  assert.match(neutralLensRule[1], /border:\s*0;/);
});

test("le bouton principal conserve l’activation native au clavier", () => {
  assert.match(component, /onClick=\{onSampleClick\}/);
  assert.match(
    component,
    /if \(event\.detail === 0\) openIsolation\(\);/,
  );
});

test("le mode paysage court possède une adaptation dédiée", () => {
  assert.match(
    stylesheet,
    /@media \(max-height: 500px\) and \(orientation: landscape\)/,
  );
});
