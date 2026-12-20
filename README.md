# Petite école

Petits jeux pour les enfants de 4 à 6 ans (moyenne et grande section), utilisables seuls et sans connexion :
compter, reconnaître les lettres capitales, entendre les sons, lire et écrire ses premiers mots.

Construit sur la base de [Maths en étoiles](https://github.com/paulazuelos/maths-etoiles).

## Principes

- **Pas besoin de savoir lire** : chaque consigne est dite à voix haute (voix française du téléphone), avec un bouton pour la réécouter.
- **Pas d'échec** : on réessaie jusqu'à trouver ; après deux erreurs, la bonne réponse est montrée.
- **Niveaux par exercice** : un niveau monte quand l'enfant réussit 4 questions sur 5 du premier coup.
- **Récompenses** : des étoiles et un autocollant d'animal à chaque série, à collectionner dans l'album.
- **Mes défis du jour** : 3 exercices par jour (le moins réussi, le moins joué, un nouveau), annoncés par Coco ; chaque défi relevé double les étoiles,
  et les 3 défis donnent un **autocollant doré** (12 à collectionner, avec le nombre de jours d'affilée).
- **Changer d'exercice** : après N séries d'affilée du même exercice (réglable, 3 par défaut), Coco propose un autre exercice ;
  en mode strict, l'exercice « fait dodo » jusqu'à ce qu'un autre soit joué.
- **Espace parents** protégé par un calcul : prénom, durée maximale d'une séance, changement d'exercice, voix, niveaux, exercices désactivables.
- **Hors ligne** : l'appli s'installe sur l'écran d'accueil et garde ses fichiers en mémoire.

## Exercices

Les niveaux suivent les programmes de maternelle de 2025.

### Nombres
| Exercice | Niveaux |
|---|---|
| Combien ? | 1 à 3, 1 à 5, 1 à 6, 1 à 10 rangés, 1 à 10 en désordre (on touche chaque objet pour compter) |
| Coup d'œil | Dé 1 à 3, dé 1 à 6, doigts 1 à 5, doigts 1 à 10, points en désordre |
| Les paires | Points/chiffres, doigts/chiffres, points/doigts, dé/chiffres, chiffres/doigts |
| Plus ou moins | Le plus, le moins, autant, le plus grand nombre |
| Le chemin des nombres | Nombre caché jusqu'à 5, 10, 20, 30 ; juste avant, juste après |
| Remplis le panier | Mettre exactement N objets : jusqu'à 3, 5, 10, puis autant que le dé ou que les doigts |
| Cache-cache | « 5 coccinelles en tout, combien sous la feuille ? » jusqu'à 5, 7, 10 |
| La boîte magique | On met des bonbons dans une boîte, on en ajoute ou on en enlève : combien dedans ? |
| Les suites de motifs | AB, AAB/ABB, ABC, motifs plus longs, image manquante au milieu |
| Trace les chiffres | Au doigt, dans le sens appris à l'école : 1 à 5, 6 à 9 et 0, tous |

### Lettres
| Exercice | Niveaux |
|---|---|
| Trouve la lettre | Lettres du prénom, voyelles, tout l'alphabet, lettres qui se ressemblent |
| Lettres jumelles | Lettres différentes, puis qui se ressemblent (E/F, M/N, O/Q…) |
| Le train des lettres | Lettre manquante de A à F, de A à J, tout l'alphabet, sans aide |
| Grande et petite lettre | Voyelles, lettres faciles, toutes, b/d/p/q |
| Trace les lettres | Au doigt : lignes droites (I L T E F H), obliques (A V N M K X Z Y W), courbes (O C D P B R G J Q S U), toutes |
| Mon prénom | Lettres mobiles : avec le modèle, modèle qui se cache, sans modèle |

### Sons
L'ordre suit les recommandations : d'abord les syllabes, puis les voyelles, puis les consonnes qui se prolongent (f, v, s, z, ch, j, l, r, m, n), enfin p, b, t, d, k, g. La voix nomme chaque image en l'éclairant.

| Exercice | Niveaux |
|---|---|
| Frappe les syllabes | Mots de 1-2, 3, puis 4 syllabes ; la voix redit le mot syllabe par syllabe |
| Les rimes | Quel mot finit pareil ? 2, 3, puis 4 images |
| Ça commence pareil | Même première syllabe, 2, 3, puis 4 images |
| J'entends le son | a i o u ; é ou on an in ; f v s z ch j ; l r ; m n ; p b t d k g |
| Où est le son ? | Au début ou à la fin, puis aussi au milieu |
| La lettre qui chante | Voyelles ; f v s z j ; l r m n ; toutes |
| Colle les sons | Deux syllabes, trois syllabes, puis deux sons (r… i → riz) |

### Mots
| Exercice | Niveaux |
|---|---|
| Le mot et l'image | 10 mots, 30 mots, tous les mots, puis l'image vers le mot |
| Les mots jumeaux | Retrouver le même mot parmi des mots qui se ressemblent |
| Écris le mot | Lettres mobiles : copier, modèle qui se cache, de mémoire |
| J'écris ce que j'entends | Mots réguliers (une lettre par son) de 2-3, 4, puis 5 lettres et plus ; l'aide fait entendre le son à chercher |
| Lis la syllabe | Reconnaître une syllabe écrite (MA, LI, RO…) parmi 2, 3, puis des syllabes proches |

Le lexique (`js/data.js`) compte une centaine de mots illustrés par des emojis, chacun découpé en syllabes orales et en sons.

### Tracer au doigt
Chaque lettre et chaque chiffre est décrit dans `js/ex-trace.js` comme une suite de traits, dans l'ordre et le sens appris à l'école
(le O part du haut et tourne vers la gauche, le E commence par le trait vertical…). L'enfant part du point vert ; une bille lui montre
le chemin ; le trait se colore à mesure qu'il le suit. Un trait abandonné en route est à refaire.

## La voix

- Les consignes, les mots et les syllabes sont lus par la **voix française du téléphone** (synthèse vocale d'Android, qui marche hors ligne
  quand la voix française est installée). L'espace parents permet de choisir la voix et la vitesse.
- Les **sons isolés** (« fffff », « p »…) sont **enregistrés avec la voix du parent** (25 sons livrés dans `audio/`) ; les encouragements
  restent dits par la voix du téléphone, et peuvent en option être enregistrés aussi. Le tout se fait dans l'espace parents,
  section *Ma voix* : ils servent aussitôt sur le téléphone, et s'exportent en .zip pour être ajoutés au dossier `audio/`.
  Voir [RECORDINGS.md](RECORDINGS.md).

## Fichiers

- `index.html` : écrans et styles
- `js/data.js` : lexique illustré (emoji, syllabes, phonèmes), noms des lettres, autocollants
- `js/core.js` : sauvegarde, voix, moteur de séries, récompenses, espace parents
- `js/ex-*.js` : exercices, par lot
- `js/voix.js` : studio d'enregistrement de la voix du parent, export .zip, chargement de `audio/`
- `audio/` : voix enregistrées (`index.json` relie chaque son à son fichier)
- `js/vendor/jszip.min.js` : JSZip 3.10.1 (licence MIT), pour l'export .zip
- `sw.js` : mode hors ligne. **Changer `VERSION` à chaque modification.**
- `fonts/` : Fredoka et Andika (police conçue pour l'apprentissage de la lecture), licence SIL Open Font License
