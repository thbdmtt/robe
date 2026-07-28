# Protocole « Dans le verre »

## Objet

Ce document gouverne la future vue cœur–milieu–frange de Robe. Il ne publie
aucune couleur nouvelle et ne réactive pas la vue dans l’application.

Le principe physique est le suivant : le cœur et la frange ne sont pas deux
liquides différents. Un même vin est observé à travers des épaisseurs
différentes. Robe doit donc recalculer chaque zone depuis le spectre mesuré du
vin, longueur d’onde par longueur d’onde, puis seulement convertir le résultat
vers un espace d’affichage.

Une transformation directe de `L*`, `C*`, `h°`, OKLCH, RGB ou hexadécimal est
interdite, même si elle semble visuellement plausible.

L’identifiant du contrat préparatoire est `ROBE-GLASS-SPECTRAL-v0.2`.

## Premier verrou : obtenir les spectres

La géométrie et le moteur ne peuvent produire aucun étalon en l’absence de
mesure. Une source admissible doit fournir :

- les 81 transmittances brutes de 380 à 780 nm par pas de 5 nm ;
- le trajet optique réellement utilisé ;
- la limite de quantification de l’instrument ;
- les métadonnées d’appareil, de calibration et de préparation ;
- le nombre de répétitions ;
- une licence permettant de conserver et de republier les données nécessaires.

Deux voies sont acceptables :

1. un partenariat avec un laboratoire qui remet les séries numériques brutes ;
2. un jeu de spectres existant, documenté et licencié pour cet usage.

Une photographie, un code couleur, un nuancier imprimé ou une courbe extraite
visuellement d’un PDF ne suffit pas au statut mesuré.

Une mesure réelle décrit un échantillon. Elle ne devient pas automatiquement
l’étalon d’un terme comme « rubis » ou « or » : cette association exige une
sélection et une revue expertes séparées.

## Géométrie d’observation

Le montage de référence emploiera le verre de dégustation
`ISO 3591:1977`. Cette norme fixe le type de verre ; elle ne fixe pas, à elle
seule, le remplissage, l’inclinaison ni les trois trajets optiques de Robe.

Chaque acquisition géométrique doit donc conserver :

- la référence et la révision du verre ;
- le volume versé ;
- l’angle réel du verre ;
- l’axe d’observation dans un repère documenté ;
- le fond achromatique uniforme et l’éclairage ;
- la méthode de détermination du trajet optique ;
- les trajets du cœur, de la zone médiane et de la frange.

Robe ne retient pour l’instant aucun angle ni aucun volume par défaut. Ces
valeurs seront établies sur un montage physique, puis versionnées. Une
inclinaison usuelle, notamment proche de 45°, ne doit pas être attribuée à la
norme ISO sans source.

Les trois zones suivent un même profil d’observation et doivent respecter :

```text
trajet cœur > trajet milieu > trajet frange > 0
```

## Calcul spectral

Pour une transmittance mesurée `T₀(λ)` sur un trajet `d₀`, la transmittance
attendue sur le trajet `dᵢ` est calculée, pour chaque longueur d’onde :

```text
Tᵢ(λ) = 100 × (T₀(λ) / 100) ^ (dᵢ / d₀)
```

Le pipeline est bifurqué après ce calcul spectral :

```text
spectre brut + trajet mesuré
          ↓ Beer-Lambert, pour chaque λ
spectre de la zone
          ├── D65 / observateur 10° → XYZ → Lab → LCh → ΔE00
          └── D65 / observateur 2°  → XYZ → Oklab/OKLCH
                                             ↓
                                      Display P3 + sRGB
                                      + écart de gamut
```

La branche 10° conserve la compatibilité analytique OIV. La branche 2° produit
la cible d’affichage. Une conversion `Lab OIV → OKLCH` ne remplace pas le
recalcul spectral : elle mélangerait deux conditions d’observation.

Les coordonnées d’affichage des zones sont des produits dérivés. La source
canonique reste le spectre brut, son trajet et la géométrie versionnée.

## Limites instrumentales

Une transmittance enregistrée à zéro ou sous la limite de quantification n’est
pas une mesure exacte de zéro. Beer-Lambert ne peut pas reconstruire de manière
fiable une zone plus claire à partir d’une longueur d’onde censurée.

Conséquences :

- la mesure brute peut être archivée avec sa limite instrumentale ;
- elle ne peut pas alimenter un modèle « Dans le verre » précis ;
- l’échantillon doit être remesuré dans une cuve plus courte jusqu’à ce que
  toutes les longueurs d’onde utiles soient au-dessus de la limite de
  quantification ;
- aucune valeur de remplacement positive ne peut être injectée silencieusement.

## Statut et provenance

Un `glassModel` publié doit :

- porter le statut `spectrally-derived` ;
- référencer exactement une mesure spectrale du même étalon ;
- déclarer la méthode `beer-lambert-per-wavelength` ;
- déclarer les observateurs 10° analytique et 2° affichage ;
- conserver la géométrie et le trajet de chaque zone ;
- fournir une provenance résolue et versionnée.

La présence de trois valeurs OKLCH seules est insuffisante. Le schéma et la
validation doivent refuser un modèle qui ne peut pas être régénéré depuis sa
mesure.

## Seuil pilote

Le pipeline peut être déclaré **validé en laboratoire, non publiable** lorsque
toutes les conditions suivantes sont réunies :

- quatre vins mesurés au minimum, un par famille Robe ;
- au moins un échantillon pâle et un échantillon dense dans l’ensemble pilote ;
- trois acquisitions indépendantes au minimum par condition ;
- au moins deux trajets de cuve réellement mesurés pour chaque vin, afin de
  comparer une prédiction Beer-Lambert à une mesure indépendante ;
- aucune valeur utilisée sous la limite de quantification ;
- une géométrie complète et reproductible pour les trois zones ;
- les deux branches 10° et 2° calculées de bout en bout.

Ces quatre vins valident la méthode, pas le vocabulaire et pas la couverture de
l’atlas. Aucun résultat pilote ne déclenche l’affichage public.

## Seuil de publication

La vue publique ne peut être activée que lorsque :

- les vingt étalons affichés disposent chacun d’un spectre admissible ;
- les vingt associations entre échantillon mesuré et terme ont été revues
  explicitement ;
- les trois zones de chaque étalon sont régénérables par la même version du
  protocole ;
- aucune zone n’utilise une valeur censurée ou un repli générique ;
- les contrôles numériques, multi-écrans, clavier, tactile, mouvement réduit et
  hors connexion sont réussis ;
- le jeu, le schéma, le moteur et le journal sont publiés atomiquement.

La couverture requise est donc `20/20`. En dessous, la vue reste désactivée
pour tous afin de ne pas mélanger références gouvernées et simulations.

## État actuel

Le jeu `0.1.2` contient vingt repères d’écran didactiques, sans spectre. Leur
champ `glassModel` reste `null`. La fondation v0.2 documente et verrouille le
futur pipeline ; elle n’invente ni cœur, ni milieu, ni frange.

## Références

- ISO, [ISO 3591:1977 — Verre à dégustation pour l’analyse sensorielle](https://www.iso.org/standard/9002.html)
- OIV, [OIV-MA-AS2-11 — Caractéristiques chromatiques selon CIELab](https://www.oiv.int/standards/compendium-of-international-methods-of-wine-and-must-analysis/annex-a-methods-of-analysis-of-wines-and-musts/section-2-physical-analysis)
- Silva et al., [Colour assessment of port wines using colorimetric and spectrophotometric methods](https://ives-openscience.eu/43790/)
- W3C, [CSS Color Module Level 4](https://www.w3.org/TR/css-color-4/)
