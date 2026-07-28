# Instructions projet

Ces instructions s’appliquent à tout le projet Robe.

## Produit

- Conserver Robe comme atlas contemplatif ; ne pas y ajouter de score ou de
  progression d’entraînement.
- Rédiger l’interface et la documentation produit en français.
- Maintenir la cohérence visuelle avec les Atlas mentaux et la Carte des Vins.
- Protéger le mode Étalon de tout élément visuel coloré parasite.

## Couleurs

- Ne jamais inventer ou ajuster silencieusement une valeur chromatique.
- Toute valeur source doit avoir un statut et une provenance.
- Ne jamais utiliser un code hex, RGB, HSL ou CSS comme source canonique d’un
  étalon.
- Conserver illuminant, observateur et conditions de mesure avec les valeurs
  CIELAB.
- Calculer les proximités avec CIEDE2000.
- Mettre à jour `COLORIMETRY.md`, `DATA_MODEL.md` et le journal de données lors
  d’un changement de méthode ou d’étalon.

## Architecture

- Préserver une sortie statique et un fonctionnement hors connexion.
- Garder le moteur colorimétrique indépendant de React et de l’interface.
- Générer les rendus P3/sRGB à partir des données canoniques.
- Versionner l’artefact partagé consommé par L’Œil.
- Ne pas ajouter de compte, d’API distante ou de télémétrie sans décision
  explicite.

## Qualité

- Tester les conversions sur des valeurs de référence.
- Valider le schéma et les références internes avant chaque build.
- Tester clavier, toucher, réduction des mouvements et mode hors connexion.
- Documenter toute limite de fidélité au lieu de la masquer.
- Préserver les fichiers et réglages locaux existants sans rapport avec la
  tâche.

