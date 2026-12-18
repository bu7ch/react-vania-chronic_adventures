# Chapitre 7 : le réducteur, les règles du combat (design)

**Date :** 2026-12-18
**Cours :** « React.js pour les aventuriers » (`aventuriers/`), en français, tutoiement, métaphore RPG.

## Intention

Le chapitre 7 ouvre la dernière partie de la feuille de route : « construire un jeu RPG complet ». L'auteur veut que l'élève en sorte avec **un projet à montrer dans un portfolio**. Si tous les élèves rendent le même jeu, il ne montre rien d'eux : le cours impose donc la **mécanique**, et l'élève choisit son **univers**.

Le jeu grandit sur trois chapitres, dans un seul projet :

- **Ch 7, le combat** : `useReducer`, un héros contre un monstre, première mise en ligne.
- **Ch 8, les hooks personnalisés** : sauvegarde, riposte avec délai, plusieurs monstres.
- **Ch 9, le jeu complet** : taverne, quêtes et récompenses reliées, finitions, README et présentation.

Ce document ne couvre que le chapitre 7.

## Approches considérées (choix de l'auteur : A)

- **A, retenue : un seul jeu qui grandit**, en ligne dès le ch. 7. Un vrai projet suivi, montrable tôt. Coût : fournir un point de départ à chaque chapitre, pour ne pas bloquer qui en a manqué un.
- B : des projets séparés, assemblés au ch. 9. Rien de montrable avant la fin, assemblage long.
- C : un grand chapitre-projet. Trop d'un coup, `useReducer` y serait noyé.

## Objectifs

L'élève sait :

1. Reconnaître le moment où `useState` ne suffit plus : un clic change plusieurs valeurs liées, et les règles s'éparpillent.
2. Écrire un réducteur pur (état, action, nouvel état) et l'utiliser avec `useReducer` et `dispatch`.
3. Garder le **hasard hors du réducteur** : lancer les dés dans le gestionnaire de clic, puis envoyer le résultat dans l'action. Comprendre pourquoi un réducteur impur se trahit sous `StrictMode`.
4. Rendre les états impossibles inoffensifs : une action reçue hors combat renvoie l'état tel quel ; `phase` plutôt que plusieurs booléens.
5. Vérifier un réducteur sans React, en l'appelant comme une simple fonction.
6. Mettre son jeu en ligne avec GitHub Pages.

## Non-objectifs

Délais et animations de riposte, sauvegarde, plusieurs monstres, hooks personnalisés (ch. 8) ; expérience, objets, quêtes, taverne (ch. 9) ; contexte + réducteur (simple renvoi au ch. 5) ; bibliothèque d'état ; outil de test (bonus) ; troisième argument de `useReducer` ; routeur.

## Anti-objectifs

- Un élève qui remplace tous ses `useState` par `useReducer`. La section « quand ne pas l'utiliser » pèse autant que la syntaxe.
- Un jeu de portfolio identique à celui du cours.
- Une mise en ligne qui échoue sans que l'élève sache pourquoi.
- Du code publié qui n'a pas tourné.

## Les règles du jeu

- Un héros contre un monstre. À chaque tour, le joueur choisit **Attaquer**, **Se défendre** ou **Potion** ; le monstre riposte dans la même action.
- Se défendre divise par deux les dégâts reçus (arrondis au supérieur). Une potion rend des points de vie, sans dépasser le maximum ; leur nombre est limité.
- **Coup puissant** : un tour sur trois, la riposte fait double dégât, et l'écran l'annonce avant que le joueur choisisse. Sans cela, se défendre ne servirait jamais. L'annonce est une valeur dérivée du numéro de tour, pas un état.
- Un monstre à 0 ne riposte pas : victoire. Le héros à 0 : défaite. « Rejouer » revient à l'état de départ.
- Un journal raconte chaque action.

**État :** `{ phase, turn, hero, monster, potions, log }`, avec `phase` valant `"fight"`, `"won"` ou `"lost"`.
**Actions :** `{ type: "attack", heroRoll, monsterRoll }`, `{ type: "defend", monsterRoll }`, `{ type: "potion", monsterRoll }`, `{ type: "restart" }`. Les identifiants du journal sont calculés à partir de l'état, jamais tirés au sort.

**Équilibrage :** le rédacteur règle les chiffres par simulation. Attaquer sans réfléchir doit perdre souvent ; jouer avec bon sens doit gagner le plus souvent, en 6 à 12 tours environ.

## Contraintes

- Format, style et vérification des chapitres 5 et 6 : README numéroté avec « Sans métaphore », résumé, plan d'attaque, prochaines étapes ; quête en 4 phases dont la somme des durées fait la durée annoncée ; test rapide de 6 questions et un bonus sur 120, seuils 90 et 75 ; pas de tiret cadratin dans le corps du texte.
- Tout code publié est exécuté dans un projet Vite React récent sous `StrictMode` ; lint (oxlint) et build sans message.
- Notions autorisées : chapitres 1 à 6, plus ce chapitre. `useReducer` n'a été vu qu'en atelier facultatif (ch. 4.5) : tout réexpliquer, `switch` et `throw` compris, et renvoyer à l'atelier sans le recopier.
- Démos au thème « La Machine a ton numéro » : `index.css` du chapitre 2 et un petit `App.css` par projet, bandeau `CAM 07`.
- Corrigés hors de `main`, sur `solutions-ch7-phase2`.
- Personnages de démo originaux (pas de héros de roman ou de jeu connu). La quête conseille la même chose à l'élève : un portfolio public se montre mieux avec un univers à soi.

## Contenu

**Dossier :** `chapitres/07-combat/`. **Titre :** « Chapitre 7 : Le réducteur, les règles du combat ».

**Projets d'exemple**
- `projets-exemples/combat-eparpille/` : le combat fonctionne, avec plusieurs `useState`, et ses règles sont dispersées dans les gestionnaires. C'est le point de départ.
- `projets-exemples/combat-reducteur/` : le même jeu, règles dans `combatReducer.js`, dés dans `dice.js`. C'est la démo et la réponse de la Phase 1.

**README, 7 sections :** 1 le constat (un clic, cinq `set`) ; 2 actions et réducteur ; 3 `useReducer` et `dispatch` ; 4 le hasard reste dehors ; 5 les états impossibles ; 6 quand garder `useState` ; 7 assembler, puis mettre en ligne.

**Quête 7**
- Phase 1 : créer son projet de jeu, partir de `combat-eparpille` et passer au réducteur.
- Phase 2 : huit réducteurs ou usages fautifs, chacun avec un symptôme observable (état modifié en place, dé lancé dans le réducteur, `return` oublié, action inconnue avalée, attaque après la victoire, vie négative, valeur dérivée stockée, effet de bord dans le réducteur).
- Phase 3 : grilles « `useState` ou `useReducer` ? ».
- Phase 4 : son univers (noms, textes, apparence), **une règle à soi** ajoutée au réducteur, puis la mise en ligne et un README court pour son dépôt.

**Mise en ligne :** GitHub Pages, avec un fichier de workflow fourni à copier. Chaque étape Git est donnée (créer le dépôt, premier envoi, activer Pages), avec un tableau « ça ne marche pas » : page blanche, 404, workflow en échec.

**Mises à jour de `main` :** ROADMAP (ch. 7 disponible, ch. 8 et 9 décrits, passe UI retirée des choses à venir), fin du chapitre 6 et liens du test et de la quête 6, README, STRUCTURE, GETTING_STARTED si besoin, CHANGELOG, `index.md`.

## Choix du rédacteur (à corriger si besoin)

- Le **coup puissant** annoncé, ajouté pour que se défendre ait un intérêt.
- La riposte est résolue dans la même action que le coup du joueur ; le délai arrive au ch. 8.
- GitHub Pages plutôt qu'un autre hébergeur : un seul compte, et un dépôt à montrer aux recruteurs.
- Le réducteur lance une erreur sur une action inconnue, comme dans l'atelier du 4.5.

## Laissé au rédacteur

Les textes et la métaphore filée, les noms du héros et du monstre, les chiffres dans le cadre de l'équilibrage, les extraits de la Phase 2, les questions du test, les grilles, le CSS des démos dans le thème, les tests jetables.

## Précisions issues de la relecture (choix du rédacteur)

- **Forme des projets d'exemple** : des fichiers `src/` à copier, comme aux chapitres précédents, pas des projets Vite complets. L'élève crée son projet avec `npm create vite@latest`.
- **Dépôt de l'élève** : un dépôt à lui, public, séparé de celui du cours. Son jeu Vite est à la racine, donc le workflow aussi (`.github/workflows/`). Ni fork, ni sous-dossier.
- **Adresse sous `/<dépôt>/`** : `base: "./"` dans `vite.config.js`. Pas besoin d'y écrire le nom du dépôt, et cela suffit sans routeur.
- **Vérification de la mise en ligne** : au minimum, construire le projet et le servir sous un sous-dossier en local, avec et sans `base`, pour constater la page blanche puis sa correction. Un essai réel demande de créer un dépôt public temporaire sur le compte GitHub de l'auteur : seulement avec son accord, demandé le moment venu. Sans accord, le rapport dit clairement que le workflow n'a pas tourné sur GitHub.
- **Action inconnue** : le réducteur lance une erreur et la page devient blanche. Le chapitre le dit franchement (mieux vaut un bug bruyant) et le tableau de dépannage apprend à distinguer les deux pages blanches : erreur de l'application dans l'onglet Console, fichiers en 404 dans l'onglet Réseau.
- **Suite au chapitre 8** : l'élève continue **son** jeu. Sa règle peut ajouter des champs à l'état et des types d'action, sans renommer ceux du cours. Qui n'a pas fini partira de `combat-reducteur`.
- **Durée de la quête : 5-6 h**, soit 75-90, 60-75, 45-60 et 120-135 min.
