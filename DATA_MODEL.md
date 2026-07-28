# Modèle de données

## Principes

Le jeu de données distingue :

- les **termes**, qui définissent des régions pédagogiques ;
- les **étalons**, qui sont des références précises ;
- les **mesures**, qui décrivent des échantillons réels ;
- les **rendus**, qui sont générés pour les écrans.

Cette séparation évite de confondre « rubis » avec une couleur unique.

## Artefacts actuels

```text
src/data/
├── wine-colors.schema.json      schéma JSON 2020-12 bloquant
├── wine-colors.json             source canonique éditable
├── wine-colors.ts               types et adaptation pour l’interface
└── CHANGELOG.md                 changements sémantiques et chromatiques

src/chromatic/
├── colorimetry.ts               normalisation, XYZ/Lab/LCh et CIEDE2000
└── index.ts                     API publique du moteur

scripts/
└── validate-color-data.mjs      contrôle bloquant avant publication
```

La version `0.1.1` est volontairement plus simple que le modèle scientifique
cible ci-dessous. Chaque teinte possède néanmoins un statut `didactic`, une
mesure explicitement nulle et une provenance. L’interface importe cette source
au lieu de redéfinir ses couleurs.

Le schéma accepte déjà la forme complète d’une mesure future. Le validateur
résout les références de provenance et impose 81 valeurs spectrales lorsqu’un
objet de mesure est présent.

## Enveloppe actuelle

```ts
type WineColorDataset = {
  schemaVersion: string;
  datasetVersion: string;
  releasedAt: string;
  status: "didactic";
  methodology: {
    kind: "screen-reference";
    displaySpace: "OKLCH";
    measurementReference: null;
    targetProtocol: {
      reference: "OIV-MA-AS2-11";
      spectralRangeNm: {
        start: 380;
        end: 780;
        step: 5;
        sampleCount: 81;
      };
      illuminant: "D65";
      observerDeg: 10;
      normalizedPathLengthMm: 10;
      differenceFormula: "CIEDE2000";
    };
  };
  intensityOptions: IntensityOption[];
  families: Family[];
};
```

Les coordonnées `displayModel` sont des paramètres de rendu, et non des mesures
Lab ou spectrales. Le passage au modèle instrumenté changera explicitement le
statut et la provenance des étalons concernés.

## Enveloppe scientifique cible

```ts
type WineColorDataset = {
  schemaVersion: string;
  datasetVersion: string;
  releasedAt: string;
  methodology: Methodology;
  terms: ColorTerm[];
  standards: ColorStandard[];
  measurements: WineMeasurement[];
};
```

`schemaVersion` décrit la forme des données. `datasetVersion` décrit leur
contenu. Une modification perceptible d’un étalon change obligatoirement la
version du jeu de données.

## Méthodologie cible

```ts
type Methodology = {
  reference: "OIV-MA-AS2-11";
  illuminant: "D65";
  observerDeg: 10;
  normalizedPathLengthMm: 10;
  spectralRangeNm: [380, 780];
  spectralStepNm: 5;
  differenceFormula: "CIEDE2000";
};
```

## Termes

```ts
type ColorTerm = {
  id: string;
  family: "white" | "rose" | "red" | "maceration";
  labelFr: string;
  definition: string;
  prototypeStandardId: string;
  bounds: {
    lightness: [number, number];
    chroma: [number, number];
    hueDeg: [number, number];
  };
  neighborTermIds: string[];
  commonConfusionTermIds: string[];
  vocabularySources: SourceRef[];
};
```

Les bornes servent à organiser et à générer les exercices. Elles ne doivent pas
être présentées comme des lois universelles.

## Étalons

```ts
type ColorStandard = {
  id: string;
  revision: number;
  family: "white" | "rose" | "red" | "maceration";
  termId: string;
  labelFr: string;
  intensity: "pale" | "medium" | "deep";
  evolution: "youthful" | "developing" | "evolved" | "not-applicable";
  status: "measured" | "expert-validated" | "didactic" | "provisional";
  uniform: ColorimetricValue;
  glass: {
    core: ColorimetricValue;
    middle: ColorimetricValue;
    rim: ColorimetricValue;
  };
  provenance: Provenance;
  notes: string[];
};
```

## Valeur colorimétrique

```ts
type ColorimetricValue = {
  lab: {
    l: number;
    a: number;
    b: number;
    illuminant: "D65";
    observerDeg: 10;
  };
  derived: {
    chroma: number;
    hueDeg: number;
  };
  spectrum?: {
    startNm: 380;
    endNm: 780;
    stepNm: 5;
    transmittancePercent: number[]; // exactement 81 valeurs
    measuredPathLengthMm: number;
    normalizedPathLengthMm: 10;
  };
  display?: GeneratedDisplayValues;
};
```

`derived` et `display` sont générés. Ils ne doivent pas être modifiés à la main.

## Rendus générés

```ts
type GeneratedDisplayValues = {
  displayP3: [number, number, number] | null;
  srgb: [number, number, number];
  p3InGamut: boolean;
  srgbInGamut: boolean;
  gamutMapping: string | null;
  p3DeltaE00: number | null;
  srgbDeltaE00: number;
};
```

Les codes CSS éventuels sont produits au moment du build à partir de ces
valeurs numériques.

## Mesures réelles

```ts
type WineMeasurement = {
  id: string;
  wine: {
    producer?: string;
    cuvee?: string;
    vintage?: string;
    family: "white" | "rose" | "red" | "maceration";
  };
  sample: {
    measuredAt: string;
    temperatureC?: number;
    clarification?: string;
    degassing?: string;
  };
  instrument: {
    model: string;
    serial?: string;
    calibration: string;
  };
  value: ColorimetricValue;
  assignedTermIds: string[];
  source: SourceRef;
};
```

Une mesure réelle ne devient pas automatiquement un étalon. Elle peut contribuer
à valider ou déplacer une plage après revue.

## Provenance

```ts
type Provenance = {
  author: string;
  createdAt: string;
  reviewedAt?: string;
  reviewers: string[];
  method: string;
  sourceRefs: SourceRef[];
  confidence: "low" | "medium" | "high";
};

type SourceRef = {
  title: string;
  url?: string;
  citation?: string;
  accessedAt?: string;
};
```

## Identifiants

- minuscules ASCII ;
- mots séparés par des tirets ;
- stables après publication ;
- indépendants du libellé visible ;
- uniques dans leur collection.

Exemple : `red-ruby-medium-01`.

## Versionnement

- **patch** : correction documentaire sans effet perceptible ;
- **minor** : ajout d’étalons ou de termes compatibles ;
- **major** : déplacement perceptible d’un étalon, changement de taxonomie ou
  de méthode.

L’Œil enregistre la version du jeu de données avec chaque historique
d’entraînement. Un score obtenu avec deux versions majeures différentes ne doit
pas être comparé silencieusement.

## Validations obligatoires

- conformité au schéma ;
- références internes résolues ;
- 81 valeurs pour chaque spectre complet ;
- valeurs numériques finies et dans les domaines attendus ;
- grandeurs dérivées reproductibles ;
- rendu sRGB présent pour chaque étalon public ;
- provenance et statut renseignés ;
- identifiants inchangés lors d’une mise à jour compatible ;
- absence de valeurs CSS écrites comme source.
