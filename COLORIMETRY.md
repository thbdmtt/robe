# Contrat colorimétrique

## Objet

Ce document définit ce que « précis » signifie pour Robe et L’Œil.

La précision comporte trois niveaux distincts :

1. **précision de la donnée** — mesure, calcul et provenance ;
2. **précision du rendu** — conversion vers le gamut de l’écran ;
3. **précision de l’observation** — écran, réglages et lumière ambiante.

L’application contrôle les deux premiers niveaux. Elle guide le troisième sans
prétendre contrôler physiquement l’appareil de l’utilisateur.

## Référentiel canonique

La base scientifique est la méthode OIV-MA-AS2-11 de détermination des
caractéristiques chromatiques selon CIELAB :

- transmittance mesurée de 380 à 780 nm ;
- intervalle de 5 nm ;
- illuminant D65 ;
- observateur standard à 10° ;
- trajet optique normalisé à 10 mm ;
- coordonnées `L*`, `a*`, `b*` ;
- grandeurs dérivées `C*` et angle de teinte `h°`.

Le blanc de référence défini par la méthode pour D65 et l’observateur 10° est
`Xn = 94,825`, `Yn = 100`, `Zn = 107,381`.

Les mesures peuvent employer une cuve plus courte pour les vins très intenses,
notamment les rouges, mais leur transmittance doit être normalisée avant
comparaison.

Chaque valeur CIELAB doit conserver avec elle son point blanc, son observateur
et ses conditions de mesure. Une triplette `L*a*b*` sans ces métadonnées est
incomplète.

## Statuts des références

Chaque étalon reçoit exactement un statut :

- **mesuré** — issu d’un spectre et d’un protocole documentés ;
- **validé par experts** — valeur revue visuellement par un panel identifié ;
- **didactique** — valeur construite pour former un continuum cohérent ;
- **provisoire** — valeur en attente de mesure ou de validation.

L’interface peut simplifier ces termes, mais ne doit jamais laisser croire
qu’une construction didactique est une mesure instrumentale.

## Termes et catégories

Un terme professionnel n’est pas réduit à un point. Il possède :

- un prototype ou centroïde ;
- une plage de clarté ;
- une plage de chroma ;
- une plage de teinte ;
- des voisins ;
- des zones de chevauchement ;
- des confusions fréquentes.

La catégorie ne doit pas être déduite d’une unique frontière arbitraire. Lorsque
deux termes sont plausibles, l’atlas doit pouvoir le montrer.

La taxonomie sépare :

- **famille** : blanc, rosé, rouge ou macération ;
- **teinte** : position sur le continuum chromatique ;
- **intensité** : pâle, moyenne ou profonde ;
- **évolution** : jeune, en évolution ou évoluée ;
- **zone du verre** : cœur, zone médiane ou frange.

## Différence entre deux couleurs

Les distances pédagogiques et les comparaisons utilisent CIEDE2000 (`ΔE00`) à
partir de données CIELAB compatibles.

Sont interdits pour calculer une difficulté ou une proximité :

- la distance euclidienne entre deux triplets RGB ;
- la différence entre deux codes hex ;
- l’angle HSL ou HSV utilisé seul ;
- des seuils non documentés.

Les niveaux de difficulté de L’Œil seront calibrés empiriquement à partir de
`ΔE00`. Ils ne seront pas figés avant des essais utilisateurs.

## Conversion vers l’écran

La chaîne de rendu doit :

1. lire les métadonnées de la référence ;
2. calculer ou récupérer les valeurs tristimulus correspondantes ;
3. produire un rendu Display P3 lorsqu’il est représentable ;
4. produire un repli sRGB ;
5. détecter les sorties de gamut ;
6. appliquer un gamut mapping documenté qui préserve autant que possible
   clarté et teinte ;
7. enregistrer l’écart `ΔE00` introduit par le rendu.

Les coordonnées OIV ne doivent pas être transmises naïvement à la fonction CSS
`lab()`. Le Lab CSS est défini relativement à D50 et sa conversion doit être
traitée explicitement.

De plus, les valeurs OIV sont calculées pour l’observateur 10°, alors que les
matrices RGB d’affichage reposent usuellement sur l’observateur 2°. Pour les
références mesurées, Robe repartira donc du spectre complet pour calculer la
cible d’affichage ; une simple triplette Lab OIV ne suffit pas à garantir ce
passage.

Les valeurs CSS d’affichage sont des produits générés. Elles ne constituent
jamais la source de vérité.

## Chambre d’observation

Le mode d’examen utilise :

- un environnement neutre constant ;
- une luminosité de fond maîtrisée ;
- aucun motif adjacent ;
- aucun accent coloré visible près de l’étalon ;
- une transition d’adaptation avant l’exercice ou l’observation.

Le chrome sombre de Robe disparaît pendant l’observation afin de limiter les
effets de contraste simultané.

Un protocole court recommande :

- de désactiver Night Shift, True Tone ou tout filtre de confort visuel ;
- d’éviter la luminosité automatique ;
- de choisir une luminosité stable ;
- d’éviter une lumière ambiante colorée ;
- de nettoyer l’écran ;
- d’observer à une distance constante.

Ce protocole améliore la répétabilité sans transformer l’écran en instrument de
laboratoire.

## Modèle « Dans le verre »

Une robe réelle n’est pas uniforme parce que le même liquide est observé à
travers des trajets optiques différents. Le futur modèle emploiera trois zones :

- **cœur** ;
- **zone médiane** ;
- **frange**.

Chaque zone est recalculée depuis le spectre mesuré de l’étalon, longueur
d’onde par longueur d’onde, avec Beer-Lambert. La chaîne correcte est :

```text
transmittance mesurée
  → transmittance au trajet de la zone
  → intégration spectrale XYZ
  → Lab/LCh D65 10° pour l’analyse
  → Oklab/OKLCH D65 2° pour l’affichage
  → Display P3 et sRGB
```

Il est interdit de déplacer directement un point Lab, LCh ou OKLCH pour
simuler la profondeur. Une valeur nulle ou sous la limite de quantification ne
peut pas être extrapolée en une frange plus claire ; l’échantillon doit être
remesuré dans une cuve plus courte.

La géométrie emploiera un verre ISO 3591 et conservera explicitement le volume,
l’inclinaison, l’axe de vue et les trois trajets. La norme du verre ne fournit
pas silencieusement ces paramètres.

Dans le jeu `0.1.2`, `glassModel` vaut explicitement `null` pour chaque étalon.
La vue n’est donc pas affichée. Il est interdit de fabriquer le cœur ou la
frange par un décalage générique appliqué à l’étalon uniforme.

Le protocole, le pilote de quatre vins et la condition de publication `20/20`
sont définis dans `GLASS_PROTOCOL.md`.

La chambre d’observation actuelle utilise un fond achromatique uni `#d8d8d8`,
sans dégradé, motif, ombre ou anneau adjacent. Sa valeur ne varie pas avec
l’étalon.

## Limites assumées

Une PWA ne peut pas connaître de manière fiable :

- l’étalonnage matériel de l’écran ;
- sa luminance réelle ;
- l’état de ses filtres système ;
- la distribution spectrale de la lumière ambiante ;
- la perception individuelle de l’utilisateur.

Robe est donc un outil rigoureux d’apprentissage et de comparaison relative,
ainsi qu’une simulation absolue aussi fidèle que le matériel le permet. Elle
n’est ni un spectrophotomètre ni une preuve analytique.

La reconnaissance par caméra est exclue de la première version. Exposition,
balance des blancs, traitement HDR et profil colorimétrique introduiraient une
fausse précision sans cible de calibration placée dans l’image.

## Validation

Sont désormais automatisés :

- conformité au schéma JSON ;
- intégrité des 81 valeurs d’un spectre OIV ;
- normalisation du trajet optique à 10 mm ;
- remise à l’échelle vers un trajet plus court ;
- refus d’une extrapolation depuis un zéro instrumental ;
- contrôle de la limite de quantification pour le modèle de verre ;
- conversions XYZ/Lab/LCh ;
- CIEDE2000 vérifié sur les 34 couples de Sharma, Wu et Dalal.

Restent à mettre en place :

1. calcul spectral séparé pour la cible d’affichage 2° ;
2. conversion Display P3 et sRGB ;
3. mesure des erreurs de gamut ;
4. vérification sur les appareils cibles ;
5. revue par professionnels ;
6. constitution de la bibliothèque de spectres mesurés ;
7. mesure et validation de la géométrie cœur–milieu–frange.

## Références

- OIV, [Détermination des caractéristiques chromatiques selon CIELAB](https://www.oiv.int/fr/node/3565)
- OIV, [Recueil des méthodes internationales d’analyse des vins et des moûts](https://www.oiv.int/standards/compendium-of-international-methods-of-wine-and-must-analysis)
- ISO/CIE, [11664-6:2022 — Formule de différence de couleur CIEDE2000](https://www.iso.org/fr/standard/82662.html)
- W3C, [CSS Color Module Level 4](https://www.w3.org/TR/css-color-4/)
