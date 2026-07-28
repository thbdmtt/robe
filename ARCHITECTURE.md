# Architecture

## Objectifs

Robe est une PWA statique, installable et entièrement utilisable hors connexion.
L’architecture doit privilégier :

- une restitution chromatique déterministe ;
- des données versionnées et traçables ;
- un démarrage immédiat ;
- l’absence de compte et de serveur applicatif ;
- une base partageable avec L’Œil sans dupliquer les décisions chromatiques.

## Socle envisagé

- TypeScript ;
- React avec rendu statique ;
- export de fichiers autonomes pour l’hébergement ;
- manifeste PWA et service worker ;
- stockage local limité aux préférences ;
- tests unitaires du moteur colorimétrique ;
- tests d’intégrité du jeu de données.

Le choix exact de la version du framework sera fait au moment du scaffolding.
L’architecture doit rester compatible avec un hébergement statique sous un
sous-chemin.

## Découpage projeté

```text
robe/
├── app/ ou src/app/             interface et routes
├── src/
│   ├── chromatic/               conversions, gamut et différences de couleur
│   ├── atlas/                   navigation et vues de l’atlas
│   ├── glass/                   modèle cœur–zone médiane–frange
│   ├── data/                    source canonique et schémas
│   └── pwa/                     installation et état hors connexion
├── public/                      manifeste, icônes et ressources statiques
├── scripts/                     validation et publication des données
└── tests/                       colorimétrie, données, interface et PWA
```

Cette arborescence est une cible. Elle sera créée avec l’application, pas avant.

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
- les étalons et leurs plages ;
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

## Moteur colorimétrique

Le moteur est un module sans dépendance à l’interface. Il assure :

- la lecture de coordonnées assorties de leur illuminant et de leur observateur ;
- le calcul des grandeurs dérivées ;
- la conversion vers Display P3 et sRGB ;
- la détection et la réduction contrôlée des couleurs hors gamut ;
- le calcul CIEDE2000 ;
- l’interpolation perceptuelle du continuum ;
- la génération des zones cœur, médiane et frange.

Toutes les fonctions doivent être pures et couvertes par des valeurs de
référence. Une couleur d’étalon ne doit jamais dépendre du thème de l’interface.

## Rendu

Deux couches sont séparées :

1. **le chrome de l’application**, sombre et éditorial ;
2. **la chambre d’observation**, neutre et constante.

Le navigateur reçoit des valeurs Display P3 si le support et le gamut le
permettent, ainsi qu’un repli sRGB explicite. Le résultat du gamut mapping et
son écart par rapport à la cible sont conservés dans les données générées.

Le rendu « Dans le verre » est un modèle perceptuel contrôlé. Il ne doit pas
imiter des reflets photographiques aléatoires qui modifieraient la lecture.

## État local

Peuvent être stockés sur l’appareil :

- dernière famille et dernière couleur consultées ;
- favoris ;
- préférence entre Étalon et Dans le verre ;
- confirmation de lecture du protocole d’observation.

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

