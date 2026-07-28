# Protocole d’acquisition des couleurs

## Objet

Ce protocole définit les informations minimales permettant à Robe d’accepter
une référence comme **mesurée**. Il prépare l’import des futurs spectres sans
modifier le statut des vingt repères didactiques actuels.

La méthode cible est `OIV-MA-AS2-11`, type I, révision R2009.

## Appareillage

- spectrophotomètre couvrant au minimum 380–780 nm ;
- résolution spectrale de 5 nm ou meilleure ;
- cuves appariées de 1, 2 ou 10 mm ;
- eau distillée pour établir la ligne de base ;
- identification du fabricant, du modèle, du numéro de série si disponible et
  de la dernière calibration ;
- limite de quantification documentée pour la configuration employée.

## Préparation de l’échantillon

1. Prélever un échantillon homogène et représentatif.
2. Clarifier par centrifugation si le vin est trouble.
3. Éliminer autant que possible le dioxyde de carbone des vins jeunes ou
   effervescents.
4. Documenter la température, la clarification, le dégazage et tout traitement
   supplémentaire.

## Acquisition spectrale

- mesurer la transmittance de 380 à 780 nm inclus ;
- enregistrer une valeur tous les 5 nm, soit exactement 81 valeurs ;
- utiliser l’eau distillée dans une cuve de même trajet optique comme blanc ;
- choisir D65 et l’observateur standard 10° ;
- utiliser en principe 10 mm pour les blancs et rosés, et 1 mm pour les rouges
  très intenses, sans dépasser la zone linéaire de l’instrument ;
- conserver le nombre d’acquisitions indépendantes.

Une série incomplète, une longueur d’onde manquante ou une transmittance hors de
`[0, 100] %` est refusée par le schéma.

Une valeur à zéro ou sous la limite de quantification peut être archivée avec
la mesure, mais elle n’est pas exploitable pour un modèle « Dans le verre ».
L’échantillon doit alors être remesuré dans une cuve plus courte. Robe
n’invente pas une valeur positive à la place.

## Normalisation du trajet optique

Toutes les comparaisons OIV sont ramenées à 10 mm. Robe applique la relation
issue de Beer-Lambert :

```text
T₁₀ = 100 × (Tmesurée / 100) ^ (10 / d)
```

où `d` est le trajet optique mesuré en millimètres. La valeur brute et le trajet
initial sont conservés ; la normalisation ne les remplace jamais.

## Valeurs dérivées

Le calcul OIV produit :

- `X`, `Y`, `Z` sous D65 et observateur 10° ;
- `L*`, `a*`, `b*` avec le blanc de référence
  `Xn = 94,825`, `Yn = 100`, `Zn = 107,381` ;
- `C*` et l’angle de teinte `h°`.

Les différences entre mesures compatibles sont calculées avec CIEDE2000. Le
moteur de Robe est testé sur les 34 couples publiés par Sharma, Wu et Dalal.

## Passage vers l’écran

Les valeurs OIV 10° ne doivent pas être injectées directement dans `lab()` en
CSS : le Lab CSS utilise D50, et les espaces RGB d’affichage reposent sur
d’autres conditions colorimétriques.

Pour une mesure spectrale, le futur générateur d’affichage recalculera une cible
pour l’observateur 2° à partir du spectre, puis produira Display P3 et sRGB avec
un gamut mapping documenté. En l’absence du spectre complet, Robe n’attribue pas
de rendu « mesuré ».

## Passage au statut « mesuré »

Une référence ne peut devenir `measured` que si elle possède :

- les 81 transmittances brutes ;
- le trajet optique mesuré et sa normalisation à 10 mm ;
- la limite de quantification et le nombre de répétitions ;
- les métadonnées de l’instrument et de la calibration ;
- les conditions de préparation de l’échantillon ;
- les coordonnées Lab OIV assorties de D65 et 10° ;
- une provenance résolue dans le jeu de données ;
- une revue de cohérence numérique.

Une mesure réelle reste un échantillon. Elle ne devient un étalon de vocabulaire
qu’après revue et décision explicite.

Le passage d’une mesure à des zones cœur–milieu–frange relève du contrat séparé
[`GLASS_PROTOCOL.md`](./GLASS_PROTOCOL.md). Il exige un calcul spectral par
longueur d’onde et ne peut jamais partir du triplet Lab agrégé.

## Références

- OIV, [OIV-MA-AS2-11 — Détermination des caractéristiques chromatiques selon CIELab](https://www.oiv.int/public/medias/2327/oiv-ma-as2-11.pdf)
- W3C, [CSS Color Module Level 4](https://www.w3.org/TR/css-color-4/)
- Sharma, Wu et Dalal, [CIEDE2000 — article et données de validation](https://hajim.rochester.edu/ece/sites/gsharma/ciede2000/)
