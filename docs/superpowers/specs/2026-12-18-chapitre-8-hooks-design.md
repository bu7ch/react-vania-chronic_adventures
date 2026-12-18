# Chapitre 8 : les hooks personnalisés (design)

**Date :** 2026-12-18
**Cours :** « React.js pour les aventuriers » (`aventuriers/`), en français, tutoiement, métaphore RPG.

## Intention

Deuxième des trois chapitres qui construisent **un seul jeu**, à montrer dans un portfolio. L'élève continue le sien (`mon-rpg`, chapitre 7) : le combat survit au rechargement, le monstre fait attendre sa riposte, plusieurs adversaires se succèdent. Ces besoins servent à apprendre à **écrire ses propres hooks**.

## Approches considérées (choix de l'auteur : A)

- **A, retenue : partir des besoins du jeu.** On écrit la logique dans le composant, on en a besoin une deuxième fois ou elle encombre, puis on l'extrait. Chaque hook a une raison vécue. Coût : le réducteur du chapitre 7 doit évoluer en route.
- B : extraire d'abord les hooks du Carnet et de l'horloge, puis les apporter dans le jeu. La réutilisation entre projets se voit mieux, mais le jeu n'avance qu'à mi-chapitre.
- C : une boîte de cinq ou six petits hooks classiques. Varié, mais recopié sans en vivre la raison.

## Objectifs

L'élève sait :

1. Reconnaître qu'une logique avec état ou effet mérite un hook : elle se répète, ou elle encombre le composant.
2. Extraire un hook sans changer le comportement, choisir ce qu'il reçoit et ce qu'il renvoie (parfois rien).
3. Expliquer que deux composants qui appellent le même hook partagent le **code**, pas l'**état**, et quoi faire pour partager l'état (remonter l'état, contexte).
4. Distinguer un hook d'une simple fonction : sans hook dedans, pas de préfixe `use`.
5. Respecter les règles des hooks, et donner à un effet extrait ses dépendances exactes.
6. Sauvegarder une partie, la relire au départ, et survivre à une sauvegarde ancienne ou illisible.
7. Faire jouer le monstre après un délai, avec un minuteur bien nettoyé.

## Non-objectifs

Expérience, objets, quêtes, taverne (ch. 9) ; animations et sons ; `useRef`, `useMemo`, `useCallback`, `useEffectEvent` ; bibliothèques de hooks ; sauvegarde en ligne ou synchronisée entre onglets ; publication d'un hook sur npm ; outil de test (bonus).

## Anti-objectifs

- Un élève qui range tout dans des hooks. « Quand ne pas en écrire » pèse autant que la syntaxe.
- Un hook « générique » écrit avant d'avoir deux usages.
- Casser le jeu de l'élève, ou sa règle personnelle, sans lui dire comment réparer.
- Du code publié qui n'a pas tourné.

## Ce qui change dans les règles du combat

Au chapitre 7, une action contenait le coup **et** la riposte. Ici elles se séparent :

- `phase` gagne une valeur : `"fight" | "riposte" | "won" | "lost"`. `"riposte"` veut dire « le monstre va frapper ».
- L'état gagne `guarding` (vrai si le héros s'est protégé) : la riposte arrive plus tard et doit s'en souvenir.
- `attack` (avec `heroRoll`), `defend` et `potion` ne portent plus le dé du monstre. Nouvelle action `{ type: "riposte", monsterRoll }`.
- Pendant `"riposte"`, seules `riposte` et `restart` agissent. Hors de `"riposte"`, l'action `riposte` renvoie l'état tel quel.
- Dégâts, coup puissant, victoire, défaite et équilibre : inchangés. Le tour avance à la riposte.
- La fonction `strikeBack` du chapitre 7 se coupe en deux : ce qui met en attente, et ce qui frappe. **Comme l'élève ne l'a écrite qu'une fois, sa règle personnelle suit** ; la quête donne un mode d'emploi pour chaque idée de règle du chapitre 7 (dernier souffle, armure, viser, bombe, poison).

## Les hooks du chapitre

| Fichier | Contenu | Raison d'être |
|---------|---------|---------------|
| `save.js` | `readSave(key, start)`, **simple fonction**, et `useSave(key, value)`, hook qui ne renvoie rien | Deux sauvegardes : la partie et le rythme de la riposte |
| `useMonsterTurn.js` | `useMonsterTurn(phase, delay, dispatch)` : le minuteur et son nettoyage | Un effet délicat, sorti du composant pour être lu seul. Pas de réutilisation : c'est dit franchement |
| `useCombat.js` | `useCombat()` renvoie l'état, les actions et le réglage du rythme | Réunit les autres. `App.jsx` ne garde que l'affichage |

- **Le rythme de la riposte** (rapide, normal, lent) est un réglage du joueur, gardé avec `useState`. C'est lui qui crée le deuxième besoin de sauvegarde.
- **Lecture au départ :** troisième argument de `useReducer`, expliqué comme l'initialisation paresseuse du chapitre 6.
- **Sauvegarde ancienne :** `{ ...initialState, ...sauvegarde }`, pour qu'un champ ajouté plus tard ait sa valeur de départ. Texte illisible : on repart du début.
- **Clés préfixées** (`mon-rpg:combat`, `mon-rpg:rythme`) : tous les jeux publiés sous `pseudo.github.io` partagent le même registre.
- **L'erreur classique, montrée en vrai** (expérience de la section 7, une fois `useCombat` connu) : appeler `useCombat()` aussi dans une carte de combattant. Deux combats divergent à l'écran et écrivent dans la même sauvegarde. Remède : un seul appel, puis des props.

**Essai jetable déjà fait** (StrictMode, six tests réussis) : une seule riposte par coup, rechargement pendant l'attente, « Rejouer » pendant l'attente, changement de rythme pendant l'attente, deux appels indépendants, sauvegarde ancienne ou illisible.

## Contraintes

- Format, style et vérification du chapitre 7 : README numéroté avec « Sans métaphore », résumé, plan d'attaque, prochaines étapes ; quête en 4 phases ; test rapide de 6 questions et un bonus sur 120, seuils 90 et 75 ; pas de tiret cadratin dans le corps du texte.
- Tout code publié est exécuté dans un projet Vite React récent sous `StrictMode` ; oxlint et build sans message. Les blocs cités sont identiques aux fichiers.
- Notions autorisées : chapitres 1 à 7, plus ce chapitre.
- Les noms imposés au chapitre 7 ne changent pas (`phase`, `turn`, `hero`, `monster`, `potions`, `log`, `combatReducer`, `initialState`, `isHeavyTurn`).
- Démos au thème « La Machine a ton numéro », bandeau `CAM 08`. Personnages originaux.
- Jouable au clavier : les boutons ne perdent pas le focus à chaque riposte. Pendant l'attente, ils restent atteignables (`aria-disabled`) et c'est la garde du réducteur qui ignore le clic.
- Liens vers les dossiers d'exemples : adresses GitHub complètes (un dossier donne une 404 sur le site).
- Corrigés hors de `main`, sur `solutions-ch8-phase2`.

## Contenu

**Dossier :** `chapitres/08-hooks/`. **Titre :** « Chapitre 8 : Les hooks personnalisés, les techniques de l'aventurier ».

**Projets d'exemple** (fichiers `src/` à copier)
- `combat-encombre/` : le combat avec sauvegarde, rythme et riposte différée, **tout dans `App.jsx`**. Correct, mais difficile à lire. C'est le constat.
- `combat-hooks/` : le même comportement, avec les trois hooks. Démo et réponse de la Phase 1.

**README, 7 sections :** 1 le constat (le tour en deux temps, un composant encombré, deux sauvegardes jumelles) ; 2 extraire son premier hook, `useSave` ; 3 un hook ou une simple fonction ? ; 4 chacun son état (avec un mini-hook jetable) ; 5 le tour du monstre, un effet dans un hook ; 6 quand **ne pas** écrire de hook ; 7 assembler avec `useCombat`.

**Quête 8, 6-7 h**
- Phase 1 (135-150 min, en deux séances) : dans `mon-rpg`, **a)** séparer coup et riposte et adapter sa règle, vérifié avec Node ; **b)** sauvegarde, riposte différée et rythme (JSX du réglage fourni) écrits dans `App.jsx`, puis extraits dans les trois hooks. Qui n'a pas fini le chapitre 7 part de `combat-reducteur`.
- Phase 2 (60-75 min) : huit hooks fautifs au symptôme observable (nettoyage oublié, dépendance oubliée, hook appelé dans une condition, état cru partagé, lecture du registre dans un effet, clé en double, hook sans `use`, riposte lancée pendant le rendu).
- Phase 3 (45-60 min) : grilles « hook, composant, contexte ou simple fonction ? ».
- Phase 4 (120-135 min) : **au moins trois adversaires** qui se succèdent, inventés par l'élève et rangés dans un tableau ; l'état retient l'étape et « Adversaire suivant » est une action du réducteur. Un script Node de simulation est fourni à adapter. Puis **un hook à soi**, lié à une fonction visible du jeu (raccourcis clavier, titre de l'onglet, meilleur score, ou une idée à lui) et justifié par écrit, y compris pourquoi ni une simple fonction ni un composant ne suffisait. Enfin, l'envoi de la nouvelle version en ligne.

**Mises à jour de `main` :** ROADMAP, README, STRUCTURE, GETTING_STARTED, CHANGELOG, `index.md`, fins du README, de la quête et du test du chapitre 7, `check-site.sh`.

## Choix du rédacteur (à corriger si besoin)

- Le **réglage du rythme** de la riposte, ajouté pour que la deuxième sauvegarde soit un vrai besoin.
- Trois hooks seulement, sans version générique du minuteur.
- Les adversaires successifs sont dans la quête, pas dans la leçon ni dans les démos. La vie et les potions récupérées entre deux combats sont décidées et mesurées par l'élève.
- `aria-disabled` pendant l'attente, au lieu de `disabled`.

## Laissé au rédacteur

Les textes et la métaphore, les durées du délai, les extraits de la Phase 2, les questions du test, les grilles, le CSS des démos dans le thème, les tests jetables.

## Précisions issues de la relecture (choix du rédacteur)

- **Durée : 6-7 h**, au lieu des 5-6 h du chapitre 7 : 135-150, 60-75, 45-60 et 120-135 min. La séparation du tour et trois hooks ne tiennent pas dans 90 minutes.
- **Ordre de lecture :** `combat-encombre` est ouvert dès la section 1, dans un projet séparé ; il montre le réducteur en deux temps. Sections 1 à 6, puis l'idée de `useCombat` en section 7, pause pour la Phase 1, retour pour comparer. Seul `combat-hooks` reste fermé jusque-là.
- **Le dé du monstre** est lancé dans `useMonsterTurn.js`, où l'élève déplace son `rollMonster`. Il est commun à tous les adversaires. En Phase 4, le réducteur ajoute la force de l'adversaire, lue dans le tableau grâce à l'étape : la signature du hook ne change pas.
- **Contrat de lecture :** `readSave` ne fait que lire le texte, et renvoie `start` si la clé manque ou si le texte est illisible. `useCombat` vérifie que la partie lue est un objet (ni `null`, ni tableau) avant de la fusionner, et que le rythme est une valeur connue. Les nombres d'un adversaire se lisent dans le tableau, jamais dans le `monster` sauvegardé. La quête dit d'appuyer sur « Rejouer » après avoir changé une valeur de départ, et de changer de clé si la forme de l'état change.
- **Règles personnelles :** les effets du héros se résolvent à son action ; ce qui réduit les dégâts ou finit le tour se résout à la riposte. Le poison agit au début de la riposte : s'il achève le monstre, `"won"` et pas de coup. La quête donne une méthode en trois questions pour une règle inventée, et un mode d'emploi **testé** pour chacune des cinq idées du chapitre 7.
- **Écran pendant l'attente :** `isOver` veut dire gagné ou perdu, plus « tout sauf `fight` ». Le titre du tour reste, une annonce dit que le monstre se prépare. « Rejouer » est toujours visible sous les actions, puisque recharger ne suffit plus pour recommencer. Tous les boutons d'action utilisent `aria-disabled`, et le réducteur refuse le clic.
- **Journal :** deux lignes par tour, avec le même numéro : le coup tout de suite, la riposte après le délai.
- **Clés des démos :** `demo-08:combat` et `demo-08:rythme`. Sur le même port, une démo qui utiliserait `mon-rpg:…` écraserait la partie de l'élève.
