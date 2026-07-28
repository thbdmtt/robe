# Système de design

## Intention

Robe appartient à la même famille visuelle que les Atlas mentaux et la Carte des
Vins, mais son contenu exige une règle supplémentaire : l’identité graphique ne
doit jamais contaminer l’observation de la couleur.

L’application alterne donc entre deux espaces :

- **l’atlas**, sombre, éditorial et enveloppant ;
- **la chambre d’observation**, neutre, silencieuse et plein écran.

## Fondations

### Chrome de l’atlas

- fond principal : `#08100e` ;
- surface : `#0d1613` ;
- texte principal : ivoire chaud ;
- texte secondaire : gris sauge ;
- titres : Spectral ;
- interface : Instrument Sans ;
- données : Space Mono.

Ces couleurs servent uniquement à l’interface. Elles ne doivent jamais être
utilisées comme étalons de vin.

### Chambre d’observation

Le fond neutre définitif sera choisi après tests sur les écrans cibles. Il doit :

- rester identique pour tous les étalons d’un même protocole ;
- ne porter aucun motif ;
- masquer les accents colorés de l’interface ;
- permettre une courte adaptation visuelle ;
- éviter l’éblouissement sur écran OLED.

## Premier écran

L’ouverture ne ressemble pas à un tableau de bord. Elle montre immédiatement
la section active et son continuum.

```text
ROBE · ATLAS CHROMATIQUE                    01 / 04

     BLANCS     ROSÉS     ROUGES     MACÉRATION

 ┌────────────────────────────────────────────────┐
 │                                                │
 │            CHAMP CHROMATIQUE ACTIF             │
 │                                                │
 └────────────────────────────────────────────────┘

 jaune-vert         citron          or         ambré
 pâle  ·  moyen  ·  profond              Voir l’étalon
```

Les libellés ressemblent à des coordonnées éditoriales. Les cartes empilées,
badges décoratifs et graphiques de tableau de bord sont à éviter.

## Navigation

- glissement horizontal : teinte ;
- glissement vertical : intensité ;
- toucher ou `Entrée` : ouvrir l’étalon ;
- glissement à deux doigts ou commande dédiée : comparer ;
- flèches du clavier : déplacer le point actif ;
- `Échap` : revenir au continuum.

Les gestes possèdent toujours une commande visible ou accessible au clavier.

## Vue Étalon

La couleur occupe la majorité de l’écran. Pendant quelques secondes, seuls
restent :

- le nom ;
- un repère de famille ;
- une commande discrète pour afficher les informations ;
- une commande pour fermer la chambre.

Le nom peut ensuite être masqué afin de permettre une observation sans indice
verbal.

## Future vue Dans le verre

Cette vue n’est pas active dans la version `0.1.2`. Elle ne pourra être ajoutée
que lorsque le jeu de données fournira, pour les vingt étalons, un modèle
reproductible conforme à `GLASS_PROTOCOL.md` :

- un spectre mesuré admissible ;
- une géométrie identique et versionnée ;
- les trajets du cœur, de la zone médiane et de la frange ;
- des couleurs de zone générées spectre par spectre ;
- un contour de verre constant et très discret ;
- un fond neutre identique.

Il ne doit pas comporter :

- de photographie ;
- de reflet aléatoire ;
- de décor de table ;
- de profondeur de champ ;
- d’ombre colorée ;
- de variation incontrôlée entre deux étalons.

## Mouvement

Les transitions sont lentes et fonctionnelles :

- 180 à 240 ms pour l’interface ;
- transition chromatique perceptuelle lors du déplacement ;
- aucune animation décorative pendant l’observation ;
- suppression des transitions avec `prefers-reduced-motion`.

## Accessibilité

- cible interactive minimale de 44 px ;
- focus clavier très visible ;
- libellé textuel pour toute couleur ;
- structure utilisable sans perception chromatique ;
- valeurs techniques accessibles aux lecteurs d’écran ;
- contraste du texte contrôlé indépendamment de l’étalon ;
- aucun résultat communiqué uniquement par une variation de couleur.

Le plein écran ne doit jamais enfermer l’utilisateur : la sortie reste
accessible au clavier, au toucher et aux technologies d’assistance.

## Responsive

- mobile : continuum centré, commandes proches du pouce ;
- tablette : espace d’observation prioritaire ;
- grand écran : index latéral possible, masqué en mode Étalon ;
- orientation paysage prise en charge sans imposer la rotation.

## Icône

L’icône de Robe doit être abstraite et calme : un disque ou une lentille
chromatique sur fond vert-noir. Elle ne doit pas montrer un verre réaliste ni
une grappe de raisin. L’icône de L’Œil reprendra la même géométrie avec un signe
distinctif lié à l’observation.
