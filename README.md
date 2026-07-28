# Robe

**Robe — Atlas chromatique du vin** est une PWA plein écran consacrée à
l’observation et à la compréhension des couleurs du vin.

Robe est l’application de référence du duo :

- **Robe** montre, organise et documente les étalons chromatiques ;
- **L’Œil** entraîne à les reconnaître et à les différencier.

Les deux applications sont indépendantes et installables séparément. Elles
partagent cependant le même jeu de données chromatiques : Robe en est la source
canonique et L’Œil en consomme une version publiée et immuable.

## État du projet

La version `0.1.2` est une PWA fonctionnelle et installable. Elle propose :

- les vins blancs ;
- les vins rosés ;
- les vins rouges ;
- les vins de macération ;
- trois niveaux d’intensité ;
- une vue uniforme « Étalon » ;
- une chambre d’observation plein écran au fond neutre uniforme ;
- l’installation et la consultation complète hors connexion.

Les vins effervescents sont rattachés à leur famille chromatique. La présence
de bulles ne constitue pas, à elle seule, une catégorie de couleur.

Les étalons actuels sont explicitement indiqués comme **repères écran
didactiques**. Leur position dans les continuums est cohérente, mais ils ne sont
pas présentés comme des mesures instrumentales. L’intégration du jeu de données
OIV documenté reste l’étape scientifique suivante.

## Développement

```bash
npm install
npm run dev
```

Contrôler puis construire la version de production :

```bash
npm test
```

Construire exactement la version publiée sous GitHub Pages :

```bash
GITHUB_PAGES_BASE_PATH=/robe/ npm run build
GITHUB_PAGES_BASE_PATH=/robe/ npm run test:pages
```

Un envoi sur `main` déclenche
[`deploy-pages.yml`](./.github/workflows/deploy-pages.yml). Le workflow valide
les données, le code et la construction statique avant toute publication.

## Données chromatiques

La source utilisée par l’interface se trouve dans
[`src/data/wine-colors.json`](./src/data/wine-colors.json). Elle porte
séparément les versions du schéma et du jeu de données, le statut, la méthode
d’obtention et la provenance de chaque teinte.

La version `0.1.2` contient vingt constructions didactiques en OKLCH. Le script
[`scripts/validate-color-data.mjs`](./scripts/validate-color-data.mjs) empêche
notamment de publier une teinte sans statut ou en la présentant par erreur
comme une mesure.

Le schéma `1.3.0` formalise aussi les futures mesures OIV : 81 valeurs de
transmittance, trajet optique, instrument, préparation de l’échantillon et Lab
D65/10°. Un futur `glassModel` ne peut plus contenir trois couleurs isolées :
il doit référencer un spectre mesuré, une géométrie explicite et une dérivation
Beer-Lambert par longueur d’onde. Le moteur indépendant de l’interface remet
les spectres à l’échelle, convertit XYZ/Lab et calcule CIEDE2000.

## Principes

1. La couleur est le contenu principal, jamais un simple décor.
2. Un terme comme « rubis » désigne une zone colorimétrique, pas un code hex.
3. Teinte, intensité et évolution sont présentées séparément.
4. La précision interne est mesurable ; les limites propres aux écrans sont
   toujours explicites.
5. L’atlas reste calme, contemplatif et sans mécanisme de jeu.
6. L’application fonctionne sans compte, sans serveur et sans réseau après sa
   première installation.

## Documentation

- [PRODUCT.md](./PRODUCT.md) — vision, usages et périmètre fonctionnel ;
- [DESIGN.md](./DESIGN.md) — système visuel et comportement plein écran ;
- [ARCHITECTURE.md](./ARCHITECTURE.md) — architecture technique projetée ;
- [COLORIMETRY.md](./COLORIMETRY.md) — contrat de précision chromatique ;
- [MEASUREMENT_PROTOCOL.md](./MEASUREMENT_PROTOCOL.md) — protocole d’acquisition
  et conditions du statut mesuré ;
- [GLASS_PROTOCOL.md](./GLASS_PROTOCOL.md) — géométrie, calcul spectral et
  seuils de la future vue « Dans le verre » ;
- [DATA_MODEL.md](./DATA_MODEL.md) — structure et versionnement des données ;
- [DECISIONS.md](./DECISIONS.md) — décisions structurantes du projet.

## Projet associé

La PWA d’entraînement se trouve dans
[`../oeil`](../oeil/README.md).
