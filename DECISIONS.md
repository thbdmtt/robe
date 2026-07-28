# Journal des décisions

Les décisions ci-dessous sont considérées comme acceptées. Toute remise en
cause doit être ajoutée comme une nouvelle décision, avec ses conséquences.

## ADR-001 — Deux PWA distinctes

- **Date** : 2026-07-28
- **Statut** : accepté

Robe est l’atlas de référence. L’Œil est l’application d’entraînement. Les
séparer préserve une expérience contemplative dans la première et une expérience
active dans la seconde.

**Conséquences** : deux manifestes, deux icônes, deux installations et deux
cycles de publication.

## ADR-002 — Robe possède la source chromatique canonique

- **Date** : 2026-07-28
- **Statut** : accepté

Les étalons, le schéma et les conversions sont maintenus dans Robe. L’Œil
consomme un artefact versionné et n’édite aucune couleur.

**Conséquences** : toute publication de L’Œil doit épingler une version du jeu
de données et vérifier son checksum.

## ADR-003 — Les termes sont des régions, pas des codes hex

- **Date** : 2026-07-28
- **Statut** : accepté

Chaque terme possède un prototype, des plages et des voisins. Un code
d’affichage est une sortie générée.

**Conséquences** : le modèle de données et l’interface doivent rendre visibles
les continuités et les chevauchements.

## ADR-004 — Séparer l’identité visuelle et l’observation

- **Date** : 2026-07-28
- **Statut** : accepté

Le chrome éditorial sombre disparaît dans une chambre d’observation
achromatique, uniforme et constante.

**Conséquences** : aucun dégradé, motif, ombre ou anneau adjacent n’est autorisé
dans la chambre. Les captures de l’atlas et les tests du mode Étalon sont
évalués séparément.

## ADR-005 — CIELAB OIV et CIEDE2000

- **Date** : 2026-07-28
- **Statut** : accepté

Les données sont documentées selon les conditions de la méthode OIV et les
différences sont calculées avec CIEDE2000.

**Conséquences** : aucune proximité pédagogique n’est calculée directement en
RGB, HSL ou hexadécimal.

## ADR-006 — Pas de reconnaissance photographique en première version

- **Date** : 2026-07-28
- **Statut** : accepté

La caméra introduit trop de variables non contrôlées sans cible physique de
calibration.

**Conséquences** : aucun accès caméra ni promesse d’identification automatique
dans le premier périmètre.

## ADR-007 — Fonctionnement local et hors connexion

- **Date** : 2026-07-28
- **Statut** : accepté

Robe ne nécessite ni compte ni serveur applicatif.

**Conséquences** : le jeu de données complet est livré avec la PWA et les
préférences restent sur l’appareil.

## ADR-008 — Une seule construction statique pour GitHub Pages

- **Date** : 2026-07-28
- **Statut** : accepté

Robe utilise Vite comme unique chaîne de développement et de production. La
version construite localement est celle que publie GitHub Pages.

**Conséquences** : aucun Worker, serveur Next, stockage Cloudflare, D1, Drizzle
ou configuration d’hébergement secondaire n’est conservé. La CI exécute la
suite complète, construit l’artefact Pages puis valide ce même artefact.

## ADR-009 — Le verre est dérivé du spectre, jamais de l’étalon écran

- **Date** : 2026-07-28
- **Statut** : accepté

Le cœur, le milieu et la frange représentent un même liquide observé selon des
trajets optiques différents. Chaque zone est donc recalculée par Beer-Lambert,
longueur d’onde par longueur d’onde, depuis un spectre mesuré. Une
transformation directe de Lab, LCh, OKLCH, RGB ou hexadécimal est interdite.

La géométrie repose sur un verre ISO 3591, mais son volume, son inclinaison, son
axe d’observation et ses trajets sont des paramètres propres au protocole Robe
qui doivent être mesurés et versionnés.

**Conséquences** : un `glassModel` exige une mesure quantifiable, trois
acquisitions au minimum, une provenance résolue et des trajets ordonnés. Quatre
vins — un par famille — suffisent à valider le pipeline pilote, sans publication.
La vue publique exige une couverture atomique de vingt étalons sur vingt.
