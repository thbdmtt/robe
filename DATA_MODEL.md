# Modèle de données

Ce document décrit le contrat réellement implémenté dans
`src/data/wine-colors.schema.json`. Les formes envisagées mais non publiées
n’appartiennent pas au contrat courant.

## Artefacts

```text
src/data/
├── wine-colors.schema.json      schéma JSON 2020-12 bloquant
├── wine-colors.json             source canonique éditable
├── wine-colors.ts               types et adaptation pour l’interface
└── CHANGELOG.md                 changements sémantiques et chromatiques

src/chromatic/
├── colorimetry.ts               trajets optiques, XYZ/Lab/LCh et CIEDE2000
└── index.ts                     API publique du moteur
```

Le build échoue si les données ne respectent pas le schéma, si une provenance
ne peut pas être résolue ou si une mesure spectrale ne contient pas exactement
81 valeurs.

## Jeu courant

La version de schéma `1.3.0` et le jeu `0.1.2` contiennent :

- quatre familles ordonnées ;
- cinq teintes didactiques par famille ;
- trois transformations d’intensité explicites ;
- un étalon uniforme OKLCH par teinte ;
- une mesure instrumentale explicitement `null` ;
- un modèle de verre explicitement `null` ;
- une provenance et un statut pour chaque teinte.

```ts
type WineColorDataset = {
  schemaVersion: string;
  datasetVersion: string;
  releasedAt: string;
  status: "didactic";
  methodology: Methodology;
  intensityOptions: IntensityOption[];
  families: Family[];
};

type Family = {
  id: "white" | "rose" | "red" | "maceration";
  label: string;
  section: string;
  descriptor: string;
  introduction: string;
  tones: Tone[];
};

type Tone = {
  id: string;
  label: string;
  shortLabel: string;
  observation: string;
  memory: string;
  evolution: string;
  status: "didactic" | "provisional" | "expert-validated" | "measured";
  displayModel: DisplayModel;
  glassModel: GlassModel | null;
  measurement: Measurement | null;
  provenance: Provenance;
};
```

## Valeurs d’affichage

```ts
type DisplayModel = {
  space: "oklch";
  l: number;
  c: number;
  h: number;
};

type IntensityOption = {
  id: "pale" | "medium" | "deep";
  label: string;
  technical: string;
  lightnessDelta: number;
  chromaScale: number;
};
```

`displayModel` est une construction didactique destinée à l’écran, pas une
mesure Lab ou spectrale. Les transformations d’intensité sont des données du
jeu, pas des constantes cachées dans l’interface. Chaque combinaison est
validée dans son domaine numérique et rendue sans écrêtage silencieux.

## Catalogue de stimuli publié

L’artefact d’entraînement dérive chaque combinaison teinte × intensité avec la
même opération pure que l’atlas :

```text
L = displayModel.l + intensity.lightnessDelta
C = displayModel.c × intensity.chromaScale
h = displayModel.h
```

Le catalogue courant contient 60 stimuli, dont 15 rouges. Il s’agit toujours de
20 teintes et de 3 intensités gouvernées, jamais de 60 termes ou étalons
indépendants. Chaque entrée conserve les identifiants, les ordres canoniques, le
statut et la provenance de sa teinte.

## Modèle de verre

```ts
type GlassModel = {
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

type GlassZone = {
  status: "spectrally-derived";
  opticalPathLengthMm: number;
  displayModel: DisplayModel;
};
```

Les coordonnées propres aux zones sont des sorties générées. Leur source est
obligatoirement le spectre brut référencé par `sourceMeasurementId`, remis à
l’échelle longueur d’onde par longueur d’onde selon le trajet de chaque zone.
Le schéma interdit désormais un `glassModel` sur une teinte qui n’est pas
`measured`.

La validation ajoute les invariants que JSON Schema ne peut pas exprimer seul :

- l’identifiant source correspond à la mesure du même étalon ;
- trois acquisitions au minimum sont disponibles ;
- chaque transmittance dépasse la limite de quantification ;
- `cœur > milieu > frange > 0` pour les trajets ;
- la couverture publiée vaut soit `0/20`, soit `20/20`.

La valeur est actuellement `null` pour les vingt teintes : l’interface ne
propose donc pas de vue « Dans le verre ». Aucun décalage générique de
luminosité, chroma ou teinte ne peut remplacer ces données. Le contrat
d’acquisition complet est décrit dans `GLASS_PROTOCOL.md`.

## Mesures

Le schéma accepte déjà une mesure instrumentale conforme à la cible
OIV-MA-AS2-11 :

- instrument et calibration ;
- préparation et température éventuelle de l’échantillon ;
- transmittance de 380 à 780 nm par pas de 5 nm ;
- trajet optique mesuré et normalisation à 10 mm ;
- limite de quantification instrumentale et nombre de répétitions ;
- coordonnées Lab D65/10°.

Une teinte au statut `measured` doit contenir cet objet. Une teinte `didactic`
doit conserver `measurement: null`.

Une mesure peut conserver une valeur censurée ou insuffisamment quantifiée à
des fins d’archive analytique. Elle ne peut toutefois pas servir de source à un
`glassModel` tant qu’une nouvelle acquisition sur un trajet plus court ne place
pas toutes les longueurs d’onde au-dessus de la limite de quantification.

## Provenance

```ts
type Provenance = {
  method: string;
  datasetVersion: string;
  sourceRefs: string[];
};
```

Chaque référence de `sourceRefs` doit résoudre une entrée de
`methodology.sources`. La version inscrite dans la provenance doit être celle
du jeu publié.

## Ce qui n’est pas encore implémenté

Les bornes de termes, confusions fréquentes, voisinages explicites, prototypes,
rendus Display P3/sRGB générés et collections indépendantes de mesures restent
des évolutions possibles. Ils ne doivent pas être consommés ni documentés
comme disponibles avant une modification versionnée du schéma.

## Versionnement

- `schemaVersion` change quand la forme acceptée change ;
- `datasetVersion` change quand le contenu publié change ;
- toute modification perceptible d’un étalon exige une nouvelle version et une
  entrée dans `src/data/CHANGELOG.md` ;
- un changement de structure sans modification chromatique doit le déclarer
  explicitement dans le journal ;
- les identifiants restent uniques, stables et en minuscules ASCII avec tirets.
