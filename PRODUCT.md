# Produit

## Vision

Robe doit devenir l’atlas de référence que l’on ouvre pour apprendre une
couleur, vérifier un terme ou observer une transition. L’expérience évoque une
table lumineuse de dégustation : très peu d’interface, aucune distraction et
une grande surface consacrée à la couleur.

L’application ne cherche pas à reconnaître automatiquement un vin ni à en
déduire un cépage, une origine ou un âge. Elle apprend à décrire ce que l’œil
voit avec un vocabulaire stable et une progression perceptuelle cohérente.

## Public

- sommeliers et équipes de salle ;
- étudiants en dégustation ;
- professionnels du vin ;
- amateurs souhaitant structurer leur vocabulaire visuel.

## Besoins couverts

L’utilisateur doit pouvoir :

- parcourir les couleurs par famille de vin ;
- comprendre la différence entre teinte, intensité et évolution ;
- voir où se situe un terme dans un continuum ;
- comparer un terme à ses voisins immédiats ;
- observer une couleur uniforme puis sa traduction dans un verre ;
- retrouver les coordonnées et la provenance d’un étalon ;
- utiliser l’atlas sans connexion.

## Organisation

### Familles

La navigation principale comporte quatre sections :

1. **Blancs**
2. **Rosés**
3. **Rouges**
4. **Macération**

Des ensembles spécialisés — vins oxydatifs, vins de voile ou vins mutés —
pourront être ajoutés après validation du socle. Ils ne doivent pas brouiller la
taxonomie initiale.

### Axes de lecture

Dans chaque section :

- l’axe horizontal représente la progression de la teinte ;
- l’axe vertical représente l’intensité, de pâle à profonde ;
- l’évolution est une information distincte, associée aux transitions de teinte
  et aux différences entre cœur et frange.

Les termes professionnels servent de repères sur un continuum. Les frontières
entre deux termes restent visibles et peuvent se chevaucher.

## Parcours principal

1. L’application s’ouvre directement sur le champ chromatique.
2. L’utilisateur choisit une famille ou reprend la dernière consultée.
3. Un glissement parcourt le continuum de teinte.
4. Un déplacement vertical change l’intensité.
5. Un toucher ouvre l’étalon en plein écran et masque presque toute l’interface.
6. Un second geste affiche la fiche : nom, voisins, coordonnées, provenance et
   limites d’interprétation.
7. Le bouton « Dans le verre » remplace l’aplat par le modèle cœur–frange.

## Informations d’une fiche

La lecture est progressive :

1. nom principal ;
2. famille, teinte, intensité et évolution ;
3. voisins et confusions fréquentes ;
4. modèle du cœur, de la zone médiane et de la frange ;
5. données CIELAB et différence avec les étalons voisins ;
6. statut et provenance de la référence.

Les valeurs techniques ne sont jamais nécessaires pour utiliser l’atlas, mais
elles restent accessibles.

## Périmètre de la première version

- quatre familles ;
- environ 30 à 40 étalons soigneusement validés ;
- navigation tactile, clavier et souris ;
- vues Étalon et Dans le verre ;
- comparaison ponctuelle de deux références, sans notation ;
- favoris et dernière position stockés localement ;
- mode hors connexion complet ;
- interface française.

## Hors périmètre initial

- exercices, scores et progression pédagogique ;
- identification d’un vin par photographie ;
- diagnostic de défaut ou d’oxydation ;
- déduction automatique du cépage, du millésime ou de la région ;
- compte utilisateur ou synchronisation distante ;
- réseau social et contenu communautaire.

Ces exclusions protègent la vocation de Robe : être une référence visuelle
stable. Les exercices appartiennent à L’Œil.

## Critères de réussite

La première version est réussie si :

- un utilisateur comprend l’organisation sans tutoriel long ;
- les mêmes références rendent de manière cohérente sur les écrans cibles ;
- chaque couleur affichée possède une provenance et un statut explicites ;
- les catégories voisines sont perceptibles sans rupture artificielle ;
- l’application reste utilisable hors connexion et installable sur mobile ;
- aucun élément d’interface ne concurrence visuellement l’étalon observé.

