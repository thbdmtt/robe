# Journal du jeu chromatique

## Artefact d’entraînement 1.0.0 — 2026-07-28

- publication déterministe du dataset canonique, de son schéma et d’un
  manifeste SHA-256 ;
- ajout d’un catalogue dérivé teinte × intensité pour les lecteurs comme
  L’Œil, sans recalcul local ;
- compatibilité déclarée avec le lecteur L’Œil `>=1.0.0 <2.0.0` ;
- aucune coordonnée chromatique, aucune taxonomie et aucune version du jeu
  `0.1.2` ou du schéma `1.3.0` n’est modifiée.

## Schéma 1.3.0 — 2026-07-28

- un modèle cœur–milieu–frange ne peut exister que pour un étalon `measured` ;
- chaque modèle référence son spectre source, le protocole
  `ROBE-GLASS-SPECTRAL-v0.2` et une géométrie ISO 3591 explicite ;
- les zones portent leur trajet optique et le statut `spectrally-derived` ;
- les mesures déclarent désormais leur limite de quantification et leur nombre
  de répétitions ;
- la validation impose la correspondance de mesure, des transmittances
  quantifiables, l’ordre cœur > milieu > frange et une couverture publique
  `0/20` ou `20/20` ;
- aucune coordonnée chromatique et aucune version du jeu `0.1.2` n’est
  modifiée.

## 0.1.2 — 2026-07-28

- ajout du champ gouverné `glassModel` au schéma `1.2.0` ;
- valeur `null` explicite pour les vingt teintes : aucun modèle cœur–milieu–frange
  n’est publié sans valeurs propres à l’étalon et provenance ;
- retrait du dégradé générique auparavant calculé dans l’interface ;
- validation des trois intensités dérivées sans écrêtage chromatique silencieux ;
- aucune coordonnée d’affichage uniforme modifiée ;
- les vingt teintes conservent le statut `didactic`.

## 0.1.1 — 2026-07-28

- ajout du schéma JSON `1.1.0`, prêt à recevoir des mesures spectrales ;
- formalisation de la cible OIV-MA-AS2-11, type I, révision R2009 ;
- ajout des sources OIV, W3C et Sharma dans les métadonnées ;
- ajout d’une provenance résolue pour les vingt teintes ;
- aucune coordonnée d’affichage modifiée ;
- les vingt teintes conservent le statut `didactic`.

## 0.1.0 — 2026-07-28

- première bibliothèque canonique de Robe ;
- quatre familles et vingt teintes ;
- trois niveaux d’intensité ;
- coordonnées d’affichage OKLCH issues d’une construction didactique interne ;
- statut `didactic`, mesure `null` et provenance explicites pour chaque teinte.

Cette version organise un continuum cohérent à l’écran. Elle ne constitue pas
encore une bibliothèque de mesures spectrophotométriques.
