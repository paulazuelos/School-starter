# Enregistrer sa voix pour Petite école

La voix de synthèse du téléphone lit très bien les consignes, les mots et les syllabes, mais elle prononce mal les sons isolés
(« fffff », « sssss », « p »). Ce sont pourtant eux que l'enfant doit entendre dans les exercices de sons.
On les remplace par ta voix : **25 sons très courts, environ 10 minutes en tout.**
Les encouragements (« Bravo ! », « Essaie encore. ») sont dits par la voix du téléphone ; les enregistrer est facultatif.

## Comment faire

1. Ouvre l'appli sur le téléphone, avec Chrome : `https://paulazuelos.github.io/school-starter/`
2. Va dans l'**espace parents** (roue dentée, puis le calcul), section **Ma voix**.
3. Pour chaque ligne, touche **●**, dis le son, l'enregistrement s'arrête tout seul (ou touche **■**).
   Il est rejoué aussitôt : recommence autant de fois que tu veux, seul le dernier est gardé.
4. Les sons enregistrés servent **tout de suite** sur ce téléphone.
5. Quand tout est enregistré, touche **Envoyer les enregistrements** (ou **Télécharger le .zip**)
   et transmets le fichier `petite-ecole-voix.zip`. Il sera ajouté au dossier `audio/` du dépôt dans un commit séparé :
   l'appli parlera alors avec ta voix sur tous les téléphones, même après une réinstallation.

## Conseils

- Une pièce calme, le téléphone à 20 cm de la bouche, sans souffler dans le micro.
- Attends que le bouton devienne rouge avant de parler.
- **Voyelles et consonnes qui se prolongent** : tiens le son environ une seconde, sans voyelle derrière
  (« fffff » et pas « feu »).
- **Consonnes courtes** (p, b, t, d, k, g) : le plus bref possible, presque sans voix (« p » et pas « peu »).
- **Encouragements (facultatif)** : avec le ton que tu prends avec ta fille. Ils ne servent que si l'interrupteur
  « Utiliser mes encouragements enregistrés » est activé dans le studio (il s'active tout seul quand on en enregistre un) ;
  sinon, la voix du téléphone félicite avec des phrases variées (et parfois le prénom).

## La liste

| Groupe | À dire | Comme dans |
|---|---|---|
| Voyelles | aaa | chat |
| | iii | lit |
| | ooo | vélo |
| | uuu | jus |
| | ééé | bébé |
| | ou | loup |
| | on | ballon |
| | an | dent |
| | in | lapin |
| Consonnes qui se prolongent | fffff | feu |
| | vvvvv | vélo |
| | sssss | serpent |
| | zzzzz | zèbre |
| | chhhh | chat |
| | jjjjj | jus |
| | lllll | lune |
| | rrrrr | rat |
| | mmmmm | maman |
| | nnnnn | nez |
| Consonnes courtes | p | papa |
| | b | bébé |
| | t | télé |
| | d | dé |
| | k | café |
| | g | gâteau |
| Encouragements (facultatif) | Bravo ! | |
| | Super, tu as trouvé ! | |
| | Génial ! | |
| | Essaie encore. | |
| | Presque ! Essaie encore. | |

## Format des fichiers

Le .zip contient un fichier par son (`a.webm`, `e-aigu.webm`, `ch.webm`, `bravo1.webm`…, format WebM/Opus enregistré par Chrome)
et un `audio/index.json` qui relie chaque son à son fichier :

```json
{ "a": "a.webm", "é": "e-aigu.webm", "ch": "ch.webm", "bravo1": "bravo1.webm" }
```

Pour l'ajouter : décompresser dans `audio/` (en remplaçant `index.json`), changer `VERSION` dans `sw.js`, faire un commit.
Ordre de priorité dans l'appli : enregistrement fait sur le téléphone, puis fichier de `audio/`, puis voix de synthèse.
