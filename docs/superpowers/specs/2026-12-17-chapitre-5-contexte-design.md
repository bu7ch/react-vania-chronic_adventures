# Chapitre 5 : le contexte et le prop drilling (design)

**Date :** 2026-12-17
**Cours :** « React.js pour les aventuriers » (`aventuriers/`), en français, tutoiement, métaphore RPG.

## Intention

Le chapitre 5 est le prochain chapitre de la feuille de route (« Patterns de composants avancés »). L'auteur a resserré son objectif : **en sortant du chapitre, l'apprenant a compris le contexte et comment éviter le prop drilling.** Le reste des « patterns avancés » attend.

Le chapitre est annoncé par la Quête 4 : la question 2 de relecture de la Phase 4 demande combien de composants la fonction « Terminer » traverse et ce qui se passerait avec trois niveaux de plus. Le chapitre 5 répond à cette question.

## Objectifs

L'apprenant sait :

1. **Reconnaître le prop drilling** dans un code et dire ce qu'il coûte (composants intermédiaires qui reçoivent et transmettent des props qu'ils n'utilisent pas, renommages en cascade, composants difficiles à déplacer).
2. **Le résoudre d'abord par la composition** : passer des éléments avec `children` (ou une prop qui contient un élément) au lieu de passer des données à travers les niveaux.
3. **Utiliser le contexte** : `createContext`, le Provider (`<MonContexte value={...}>` en React 19 ; mentionner `<MonContexte.Provider>` qu'il croisera dans du code plus ancien), `useContext`.
4. **Savoir ce que le contexte fait et ne fait pas** : il transmet une valeur à tout le sous-arbre ; ce n'est pas une variable globale (une valeur par Provider, le plus proche gagne, valeur par défaut sans Provider) ; quand la valeur change, tous les composants qui le lisent se redessinent.
5. **Choisir** entre props, composition et contexte, et savoir quand **ne pas** utiliser le contexte (un ou deux niveaux, composant qu'on veut réutilisable ailleurs).
6. **Écrire un petit hook de lecture** (`useQuests()`) qui enveloppe `useContext` et signale clairement l'oubli du Provider. C'est le seul hook personnalisé du chapitre.

## Non-objectifs

Hors du chapitre (gardés pour les bonus ou plus tard) : hooks personnalisés en général, composants contrôlés / non contrôlés au-delà de ce que le Chapitre 4 a montré, compound components, render props, HOC, bibliothèques d'état (Redux, Zustand…), optimisation des rendus du contexte (`useMemo`, découpage en plusieurs contextes pour la performance), `useEffect` (Chapitre 6), persistance des données.

`useReducer` (vu au 4.5) **n'est pas** un objectif. Il peut apparaître au plus dans un encadré « pour aller plus loin » (contexte + reducer), pas dans la quête ni le test.

## Anti-objectifs (ce qui serait un échec même si tout fonctionne)

- L'apprenant ressort avec le réflexe « tout dans un contexte ». La composition et les props doivent rester la première réponse.
- Le contexte présenté comme une variable globale ou un magasin magique, sans dire qu'il redessine ses lecteurs.
- Un chapitre qui ne parle pas au code de l'apprenant : le fil rouge doit rester le Carnet de quêtes de la Quête 4.
- Du code publié qui n'a pas tourné.

## Contraintes

- **Format habituel d'un chapitre** (voir chapitres 2 à 4) : `README.md` numéroté par sections, encadré « 🧠 Sans métaphore », « Résumé du chapitre », « Ton plan d'attaque », « Prochaines étapes » ; `quete-5.md` en 4 phases (CREATE, ANALYZE, EVALUATE, CREATE libre) avec durées par phase et durée totale égale à leur somme ; `test-rapide.md` à 6 questions (2 faciles, 3 moyennes, 1 difficile) + défi bonus, barème sur 120, seuils 90 et 75, corrigé **hors de `main`**.
- **Solutions hors de `main`** : branche `solutions-ch5-phase2`, dossier `chapitres/05-.../solutions/` (corrigé du test rapide, `phase2-analyze.md`, solution de référence de la Phase 4), même format que les branches des chapitres 1 à 4.
- **Notions autorisées** : chapitres 1 à 4.5 + ce chapitre. Pas de `useEffect`.
- **Tout code publié a été exécuté** : projet Vite React récent, `StrictMode`, `npm run lint` (oxlint dans les gabarits récents) et `npm run build` sans avertissement, comportements annoncés vérifiés (tests de rendu jetables, non publiés).
- **Démo au thème « console arcanique »** (`DESIGN.md`, `PRODUCT.md`) : s'appuie sur le `index.css` du Chapitre 2 et ajoute au plus un petit `App.css` « rien à comprendre ici ». Le JSX montré dans le cours est la référence : le style s'adapte au markup, pas l'inverse.
- Style rédactionnel des chapitres existants : phrases courtes, terme technique exact à côté de la métaphore, jargon défini sur place, pas de tiret cadratin dans le corps du texte.

## Approches considérées

**Fil rouge du chapitre**
- **A. Le Carnet de quêtes de la Quête 4 (choisi par l'auteur).** L'apprenant l'a écrit, la question 2 de relecture l'a préparé.
- B. La Taverne des démos : trop plate pour que le drilling se sente, il faudrait la complexifier artificiellement.
- C. Un projet neuf (expédition, inventaire partagé) : on perd « ton propre code te pose problème ».

**Code de départ**
- **A. Un Carnet de départ fourni sur `main` (choisi par l'auteur)**, restructuré exprès sur 4 à 5 niveaux avec un drilling visible. Seule option où README, quête, démo et corrigé parlent du même code. Prix : il ressemble au corrigé de la Quête 4, d'où un avertissement en tête de chapitre (« finis la Quête 4 avant d'ouvrir ce dossier »).
- B. L'apprenant restructure son propre Carnet : formateur, mais pas de code commun à citer et une phase entière perdue à rendre le code plus profond.
- C. Le corrigé de la Quête 4 tel quel : seulement deux niveaux de drilling, et renvoie l'apprenant sur une branche de solutions en plein chapitre.

## Ce qui est décidé

- **Objectif du chapitre** : contexte + éviter le prop drilling (auteur).
- **Fil rouge** : le Carnet de quêtes (auteur).
- **Code de départ** : `projets-exemples/carnet-depart/` sur `main` (auteur).
- **Contenu du README**, dans cet ordre (proposé, accepté par l'auteur) :
  1. Le constat : le prop drilling dans le Carnet de départ, ce qu'il coûte.
  2. Premier remède : la composition (`children`, éléments passés en props).
  3. Le contexte : `createContext`, Provider, `useContext`.
  4. Ce que le contexte fait et ne fait pas (Provider le plus proche, valeur par défaut, redessine ses lecteurs).
  5. Quand ne pas l'utiliser ; tableau de choix props / composition / contexte.
  6. Le hook de lecture `useQuests()` avec erreur claire hors Provider.
  7. Assembler : le Carnet sans drilling (le projet d'exemple d'arrivée).

## Calls du rédacteur (corrigeables par l'auteur)

- **Titre et dossier** : « Chapitre 5 : Le contexte, la voix du royaume » (métaphore : un héraut qui porte un message à tout le royaume sans passer de main en main), dossier `chapitres/05-contexte/`. Le titre de la feuille de route « Patterns de composants avancés » devient ce titre ; `STRUCTURE.md`, `README.md`, `ROADMAP.md`, le 4.5 (« Prochaines étapes », test rapide) et les liens sont mis à jour.
- **Carnet de départ** : reprend les fonctionnalités de la Phase 4 de la Quête 4 (ajouter, terminer/rouvrir, supprimer, filtrer, compteurs dérivés) avec un arbre du type `App` → `QuestBoard` → `QuestColumn` → `QuestCard` → `QuestActions`, l'état dans `App`, et les fonctions (`onToggle`, `onRemove`) ainsi que le filtre qui traversent tous les niveaux. Il se distingue du corrigé de la Quête 4 (découpage et noms différents) pour ne pas le dévoiler tel quel.
- **Projet d'arrivée** `projets-exemples/carnet-contexte/` sur `main` : la version refactorée montrée en section 7 du README (contexte `QuestsContext`, `useQuests()`, composition là où elle suffit). C'est aussi la démo du chapitre.
- **Second exemple de contexte, petit** : un réglage d'affichage (par exemple le « mode compact » ou la langue des libellés) pour montrer un contexte qui ne contient pas l'état principal et la notion de valeur par défaut. À garder court.
- **Quête 5** (fil rouge : le Carnet de départ) :
  - Phase 1 CREATE : refactorer le Carnet de départ avec composition puis contexte, jusqu'à ce qu'aucun composant intermédiaire ne transmette une prop qu'il n'utilise pas.
  - Phase 2 ANALYZE : extraits bogués ou piégeux à prédire / expliquer / corriger (Provider oublié, deux Providers imbriqués, valeur par défaut, lecteur hors du sous-arbre, contexte utilisé alors qu'une prop suffisait, objet `value` recréé…) + questions écrites.
  - Phase 3 EVALUATE : grilles comparant props / composition / contexte sur des cas concrets.
  - Phase 4 CREATE libre : ajouter au Carnet une fonctionnalité transversale (par exemple un « aventurier actif » choisi dans l'en-tête et utilisé loin dans l'arbre), avec contraintes (pas de drilling, contexte justifié en commentaire, pas d'état dérivé, pas de mutation, zéro avertissement) et questions de relecture qui annoncent le Chapitre 6 (rechargement de la page → persistance → `useEffect`).
- **Mises à jour de `main`** liées : `CHANGELOG.md`, `ROADMAP.md` (Ch 5 disponible), `README.md`, `STRUCTURE.md`, `GETTING_STARTED.md` si besoin, liens « Prochaines étapes » du 4.5 vers le Chapitre 5, et pied de chapitre du 5 vers le 6 « à venir ».
- **Branche** `solutions-ch5-phase2` créée depuis `main` après le merge du chapitre, avec le corrigé du test rapide, `phase2-analyze.md` et `phase4-create/`.

- **Précisions issues de la relecture** :
  - `projets-exemples/carnet-contexte/` sur `main` contient la réponse de la Phase 1 : même schéma que `tavern-vivante/` au Chapitre 4, avec l'avertissement « ne l'ouvre qu'après avoir fini ».
  - `throw new Error(...)` dans `useQuests()` n'a été défini que dans un atelier du 4.5 : le README le redéfinit sur place.
  - L'extrait « objet `value` recréé » de la Phase 2 demande d'**expliquer** pourquoi tous les lecteurs se redessinent, sans le corriger avec `useMemo` (hors programme).
  - L'`index.md` racine (page d'accueil de la GitHub Page) reçoit le lien vers le Chapitre 5.

## Laissé au rédacteur

Les textes, les exemples précis, le nombre exact d'extraits de la Phase 2 (8 comme aux chapitres 3 et 4 est un bon repère), les questions du test rapide, la métaphore filée, le CSS de la démo dans le cadre du thème, les tests jetables de vérification.
