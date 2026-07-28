# Architecture

## Objectifs

Robe est une PWA statique, installable et entièrement utilisable hors connexion.
L’architecture doit privilégier :

- une restitution chromatique déterministe ;
- des données versionnées et traçables ;
- un démarrage immédiat ;
- l’absence de compte et de serveur applicatif ;
- une base partageable avec L’Œil sans dupliquer les décisions chromatiques.

## Socle actuel

- TypeScript ;
- React 19 ;
- Vite pour le développement et la construction GitHub Pages ;
- export statique autonome compatible avec un sous-chemin ;
- manifeste PWA et service worker ;
- stockage local limité aux préférences ;
- tests d’intégrité du jeu de données.

Le déploiement Pages est construit avec une base fournie par
`actions/configure-pages`. Le manifeste, l’enregistrement du service worker et
son cache utilisent tous cette base au lieu de supposer un hébergement à la
racine.

## Découpage actuel

```text
robe/
├── app/                         interface et styles
├── github-pages/                point d’entrée statique GitHub Pages
├── src/chromatic/               moteur XYZ/Lab/LCh, spectres et CIEDE2000
├── src/data/                    source chromatique canonique et historique
├── public/                      manifeste, icônes et ressources statiques
├── scripts/                     validations des données et de l’export
├── tests/                       tests scientifiques et contrats d’interface
└── .github/workflows/           publication Pages
```

La normalisation spectrale, la remise à l’échelle vers un trajet arbitraire,
les conversions XYZ/Lab/LCh et CIEDE2000 sont implémentées sans dépendance à
React. La génération spectre → XYZ, les rendus Display P3/sRGB et le gamut
mapping restent la prochaine couche scientifique.

## Flux de données chromatiques

```text
source documentée
      ↓ validation
coordonnées/spectres canoniques
      ↓ calcul
valeurs dérivées + rendus P3/sRGB
      ↓ publication versionnée
Robe                    L’Œil
```

La donnée source n’est jamais un code hexadécimal. Les valeurs d’affichage sont
générées et peuvent être régénérées à l’identique.

## Source canonique

Robe possède :

- le schéma des données ;
- les étalons didactiques ;
- les mesures ou constructions didactiques ;
- les métadonnées de provenance ;
- les conversions de référence ;
- le numéro de version du jeu de données.

Chaque publication produit un artefact autonome, par exemple
`wine-colors.public.json`, accompagné de :

- sa version sémantique ;
- son schéma ;
- un checksum ;
- un journal des changements chromatiques.

L’Œil consomme une version épinglée de cet artefact. Il ne modifie et ne
redéfinit jamais une couleur.

### Artefact d’entraînement publié

`npm run artifact:training` produit dans
`public/artifacts/robe-training/<datasetVersion>/` trois fichiers versionnés :

- `robe-training-artifact.json`, qui contient le dataset canonique inchangé et
  un catalogue déterministe des stimuli teinte × intensité ;
- `wine-colors.schema.json`, copie canonique du schéma correspondant ;
- `manifest.json`, qui fixe versions, révision Git de la source, compatibilité
  du lecteur, taille exacte et SHA-256 de l’artefact.

La révision source est le dernier commit ayant modifié le dataset ou son
schéma. Le catalogue est construit par une fonction pure sans dépendance à
React. Les trois intensités restent les transformations explicites du dataset :
aucune coordonnée chromatique nouvelle n’est définie par le générateur.

Ces fichiers sont inclus dans la sortie statique de Robe et peuvent aussi être
attachés tels quels à une release. Un test régénère leurs octets et refuse toute
dérive.

## Moteur colorimétrique

Le moteur est un module sans dépendance à l’interface. Il assure :

- la lecture de coordonnées assorties de leur illuminant et de leur observateur ;
- le calcul des grandeurs dérivées ;
- la conversion vers Display P3 et sRGB ;
- la détection et la réduction contrôlée des couleurs hors gamut ;
- le calcul CIEDE2000 ;
- l’interpolation perceptuelle du continuum.

Toutes les fonctions doivent être pures et couvertes par des valeurs de
référence. Une couleur d’étalon ne doit jamais dépendre du thème de l’interface.

## Rendu

Deux couches sont séparées :

1. **le chrome de l’application**, sombre et éditorial ;
2. **la chambre d’observation**, neutre et constante.

Le navigateur reçoit des valeurs Display P3 si le support et le gamut le
permettent, ainsi qu’un repli sRGB explicite. Le résultat du gamut mapping et
son écart par rapport à la cible sont conservés dans les données générées.

La chambre d’observation utilise un fond achromatique uniforme, sans dégradé ni
motif adjacent. Le rendu « Dans le verre » reste désactivé tant que chaque
étalon ne possède pas un spectre mesuré admissible, une géométrie documentée et
ses sorties cœur, milieu et frange régénérables. `GLASS_PROTOCOL.md` fixe une
validation pilote à quatre vins et une couverture publique atomique de vingt
étalons.

## État local

Peuvent être stockés sur l’appareil :

- dernière famille et dernière couleur consultées ;
- dernière intensité consultée.

Les étalons ne sont pas modifiables par l’utilisateur.

## PWA et hors connexion

Le service worker met en cache :

- le shell complet ;
- les polices ;
- le jeu de données épinglé ;
- les ressources nécessaires au rendu ;
- une page de repli hors connexion.

Une nouvelle version des données doit provoquer une mise à jour atomique :
l’interface et les étalons ne doivent jamais provenir de deux versions
différentes.

## Qualité

Avant publication :

- validation du schéma et des identifiants ;
- reproductibilité des valeurs générées ;
- tests de conversion sur des valeurs de référence ;
- tests CIEDE2000 ;
- contrôle des gamuts P3 et sRGB ;
- contrôle clavier, tactile et lecteur d’écran ;
- compilation statique ;
- vérification de l’installation et du mode hors connexion ;
- comparaison sur les écrans cibles.

## Confidentialité

Robe n’a besoin d’aucune donnée personnelle. Aucun outil de suivi n’est prévu
par défaut. Toute télémétrie future devra être facultative, documentée et sans
effet sur le fonctionnement hors connexion.
