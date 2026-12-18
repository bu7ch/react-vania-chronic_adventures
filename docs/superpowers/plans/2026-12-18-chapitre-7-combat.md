# Chapitre 7 (le réducteur, les règles du combat) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter le Chapitre 7 « Le réducteur, les règles du combat » (README, quête, test rapide, deux projets d'exemple, mise en ligne) sur `main`, puis ses corrigés sur `solutions-ch7-phase2`.

**Architecture:** Contenu dans `aventuriers/chapitres/07-combat/`. Deux projets d'exemple au comportement identique, source unique du code cité : `combat-eparpille/` (plusieurs `useState`, départ) et `combat-reducteur/` (`useReducer`, arrivée et démo). Vérification dans un banc Vite git-ignoré, `.superpowers/sdd/2026-12-18-chapitre-7-combat/banc/`, jamais publié.

**Tech Stack:** Markdown (français), React 19 + Vite (gabarit `react` actuel, oxlint), CSS « La Machine a ton numéro » ; banc : vitest + jsdom + @testing-library/react ; Jekyll 4 avec le thème du site ; GitHub Pages pour le jeu de l'élève.

**Spec:** `docs/superpowers/specs/2026-12-18-chapitre-7-combat-design.md`

## Global Constraints

- Français, tutoiement, phrases courtes, terme technique exact à côté de la métaphore, jargon défini sur place, **pas de tiret cadratin « — » dans le corps du texte** (autorisé seulement dans les titres « ## Phase N : … — durée »).
- Notions autorisées : chapitres 1 à 6 + ce chapitre. Pas de `useRef`, `useMemo`, `useCallback`, hook personnalisé nouveau, délai de riposte, sauvegarde, routeur, ni troisième argument de `useReducer`. `useReducer`, réducteur, action, `dispatch`, `switch`, `throw`, `Math.random`, `Math.floor`, `Math.ceil` sont définis sur place à leur première apparition (l'atelier du 4.5 est facultatif).
- État : `{ phase, turn, hero, monster, potions, log }`, `phase` ∈ `"fight" | "won" | "lost"`. Actions : `{ type: "attack", heroRoll, monsterRoll }`, `{ type: "defend", monsterRoll }`, `{ type: "potion", monsterRoll }`, `{ type: "restart" }`. Action inconnue : `throw new Error("Action inconnue : " + action.type)`.
- Règles : riposte dans la même action ; défense = `Math.ceil(dégâts / 2)` ; coup puissant quand `turn % 3 === 0`, dégâts du monstre × 2, annoncé avant le choix et **dérivé** de `turn` ; monstre à 0 → `"won"` sans riposte ; héros à 0 → `"lost"` ; vie jamais sous 0 ni au-dessus du maximum ; toute action sauf `restart` hors `"fight"` renvoie l'état reçu tel quel ; potion sans stock ou à pleine vie : état inchangé.
- Le réducteur est pur : ni `Math.random`, ni `Date`, ni `console`, ni modification de l'état reçu. Identifiants du journal dérivés de l'état.
- Personnages originaux, sans lien avec un roman, un film ou un jeu existant.
- Projets d'exemple = fichiers `src/` à copier, pas des projets Vite complets ; s'appuient sur `chapitres/02-react-vania/code-demo/index.css` ; `App.css` commence par un commentaire dont les premiers mots sont « Rien à comprendre ici » et règle `--cam: "CAM 07"`.
- Tout code publié a tourné dans le banc sous `StrictMode` : `npx oxlint --no-ignore <dossier>` et `npm run build` sans message, chaque comportement annoncé prouvé par un test. Les blocs cités d'un projet commencent par `// combat-xxx/Fichier.jsx` (`// ...` = coupure) et sont vérifiés identiques par script.
- Format calqué sur `aventuriers/chapitres/06-effets/`. Quête de **5-6 h** : phases 75-90, 60-75, 45-60, 120-135 min. Test rapide : Q1-Q2 10 pts, Q3-Q5 15 pts, Q6 25 pts, bonus 30 = 120, seuils 90 et 75.
- Corrigés **jamais sur `main`** : branche `solutions-ch7-phase2`. Aucun dépôt GitHub créé, aucun push, aucune PR par un agent.
- Branche `feat/chapitre-7-combat`. Commits terminés par `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- **Double clic rapide sur le coup final** : deux `attack` de suite quand le monstre tombe. Une seule victoire, une seule ligne de victoire au journal, pas de riposte. Test en tâche 1.
- **Coup puissant sur une défense ou une potion** : les dégâts doublent d'abord, puis la défense les divise ; la potion soigne avant la riposte. Test en tâche 1.
- **« Rejouer » après victoire ou défaite** : tout revient au départ (vie, potions, tour, journal), sans `key` en double. Test en tâche 1.
- **Jeu publié sous `/<dépôt>/`** : sans `base`, page blanche et fichiers en 404 ; avec `base: "./"`, le jeu s'affiche. Essai en tâche 4.
- **Règle personnelle de l'élève** : un champ d'état et un type d'action ajoutés ne cassent ni `restart` ni la garde de fin de combat. Test en tâche 4 (brouillon de Phase 4).

---

### Task 1: Banc, règles du combat et les deux projets

**Files:**
- Create: `aventuriers/chapitres/07-combat/projets-exemples/combat-eparpille/{App,FighterCard,CombatLog}.jsx`, `dice.js`, `App.css`
- Create: `aventuriers/chapitres/07-combat/projets-exemples/combat-reducteur/` : les mêmes fichiers + `combatReducer.js`
- Banc : `tests/{reducer,combat}.test.jsx`, `tests/suite-combat.jsx`, `equilibrage.mjs`

**Interfaces:**
- Produces: `combatReducer.js` → `export const initialState`, `export function isHeavyTurn(turn)`, `export function combatReducer(state, action)`.
- Produces: `dice.js` → `export function rollDice(min, max)` : entier entre `min` et `max` inclus.
- Produces: `FighterCard({ emoji, name, health, maxHealth })`, `CombatLog({ entries })` avec `entries = [{ id, text }]` ; identiques dans les deux projets. Boutons : « Attaquer », « Se défendre », « Potion (N) », « Rejouer ».
- Produces: `makeCombatSuite(name, App)` dans `tests/suite-combat.jsx`.

- [ ] **Step 1:** monter le banc (gabarit Vite `react`, vitest jsdom, garde qui **enregistre** `console.error` / `console.warn` et échoue dans `afterEach`).
- [ ] **Step 2: tests du réducteur, sans React** : attaque (dégâts, riposte, tour + 1) ; monstre à 0 → `"won"`, sans riposte ; héros à 0 → `"lost"` ; jamais de vie négative ; défense d'un coup de 9 → 5 ; tour 3, jet de 9 : 18 subis, 9 en défense ; potion soigne puis riposte, sans dépasser le maximum ; potion sans stock ou à pleine vie → **même référence** ; attaque après `"won"` ou `"lost"` → même référence ; `restart` → état de départ ; action inconnue → erreur ; état gelé (`Object.freeze` en profondeur) jamais modifié ; deux appels identiques → résultats égaux ; `id` du journal uniques.
- [ ] **Step 3: `makeCombatSuite`**, sous `StrictMode`, `Math.random` simulé, appliquée aux deux projets : affichage de départ, chaque bouton, annonce du coup puissant au tour 3 et pas au tour 1, potion désactivée sans stock ou à pleine vie, victoire, défaite, rejouer, double clic sur le coup final. Lancer les tests : FAIL.
- [ ] **Step 4:** écrire les deux projets. `combat-eparpille` est correct, sans bug caché, mais range chaque valeur dans son `useState` et répète la riposte dans chaque gestionnaire : c'est le constat du chapitre.
- [ ] **Step 5: équilibrage** : `equilibrage.mjs` joue 10 000 combats avec le vrai réducteur. Attaquer toujours : 15 à 45 % de victoires. Défendre sur coup puissant et boire quand la vie est basse : 70 à 95 %. Durée médiane de cette stratégie : 6 à 12 tours. Ajuster les chiffres, puis les noter dans le rapport.
- [ ] **Step 6:** tests PASS, oxlint et build propres, banc et dépôt identiques (`diff -r`), captures lues à 1280 et 375 px. Commit `feat(07): le combat, règles éparpillées puis réducteur`.

### Task 2: README du chapitre

**Files:** Create `aventuriers/chapitres/07-combat/README.md` ; banc `check-quotes.mjs`, `tests/readme-snippets.test.jsx`.

**Interfaces:** Consumes: les fichiers de la tâche 1, cités tels quels.

- [ ] **Step 1:** écrire le README, 550 à 650 lignes : durée, prérequis (Ch 6), avertissement de ne pas ouvrir `combat-reducteur/` avant la Phase 1 ; 1 le constat ; 2 actions et réducteur ; 3 `useReducer` et `dispatch` ; 4 le hasard reste dehors ; 5 les états impossibles ; 6 quand garder `useState` (tableau de choix) ; 7 assembler (trois expériences « prédis avant de lancer »), puis annoncer la mise en ligne, faite pas à pas dans la quête ; « 🧠 Encadré Sans métaphore » ; Résumé ; Ton plan d'attaque ; Prochaines étapes (Ch 8, « à venir », sans lien).
- [ ] **Step 2:** un test par affirmation vérifiable, dont : sous `StrictMode`, React appelle le réducteur deux fois, et un dé lancé dedans donne deux tirages ; décrire exactement ce qui est observé, pas ce qu'on suppose. `check-quotes.mjs` : 0 écart.
- [ ] **Step 3:** commit `docs(07): README du chapitre`.

### Task 3: Quête 7, phases 1 à 3

**Files:** Create `aventuriers/chapitres/07-combat/quete-7.md` ; banc `src/quete/`, `tests/quete-bugs.test.jsx`, `check-quete.mjs`.

- [ ] **Step 1:** en-tête et Phase 1 : créer le projet `mon-rpg` avec Vite, y copier `combat-eparpille/`, passer au réducteur étape par étape, vérifier le réducteur dans la console sans React, critère de fin.
- [ ] **Step 2:** Phase 2 : huit extraits complets `BugN.jsx`, un par faute de la spec (état modifié en place, dé dans le réducteur, `return` oublié, action inconnue avalée, attaque après la victoire, vie négative, valeur dérivée stockée, effet de bord dans le réducteur), puis 6 questions écrites et la consigne de supprimer les fichiers.
- [ ] **Step 3:** Phase 3 : grilles « `useState` ou `useReducer` ? » (5 = le mieux), cas à trancher, débat. Le réducteur ne doit pas gagner partout.
- [ ] **Step 4:** `quete-bugs.test.jsx` : symptôme annoncé avant correction, comportement correct après. `check-quete.mjs` : 0 écart. Commit `docs(07): quête 7, phases 1 à 3`.

### Task 4: Quête 7, phase 4 et mise en ligne

**Files:** Modify `aventuriers/chapitres/07-combat/quete-7.md` ; Create `aventuriers/chapitres/07-combat/mise-en-ligne/deploy.yml` ; banc `src/phase4/`, `tests/phase4.test.jsx`, `essai-pages/`.

**Interfaces:** Produces: `deploy.yml`, à copier par l'élève dans `.github/workflows/` de son dépôt.

- [ ] **Step 1:** Phase 4 : choisir son univers (conseil : personnages inventés, car le dépôt est public) ; ajouter **une règle à soi** (exemples donnés, champs et actions nouveaux permis, ceux du cours non renommés) ; contraintes (réducteur pur, zéro avertissement, lint propre) ; mettre en ligne ; écrire un README court (le jeu, la règle ajoutée, le lien, ce qu'on a appris) ; 4 questions de relecture, dont une qui prépare le Ch 8 ; bonus ; Validation finale.
- [ ] **Step 2:** mise en ligne pas à pas : `base: "./"` dans `vite.config.js`, créer le dépôt public, premier envoi (`git init` à `git push`, chaque commande expliquée), activer Pages avec GitHub Actions, copier `deploy.yml`. Se fonder sur la documentation officielle actuelle de Vite et de GitHub (versions d'actions vérifiées en ligne, sources dans le rapport). Tableau de dépannage : page blanche par erreur JavaScript (Console), page blanche par fichiers en 404 (Réseau), 404 de GitHub, workflow en échec.
- [ ] **Step 3: essai local** : construire le jeu et le servir sous `/mon-rpg/` ; sans `base`, constater page blanche et 404 ; avec `base: "./"`, le jeu s'affiche. Valider la syntaxe de `deploy.yml` et vérifier que `npm ci && npm run build` passe sur un projet neuf. Écrire dans le rapport que le workflow n'a pas tourné sur GitHub.
- [ ] **Step 4:** brouillon de référence dans `src/phase4/`, avec un univers et une règle d'exemple, un test par exigence. Commit `docs(07): quête 7, phase 4 et mise en ligne`.

### Task 5: Test rapide

**Files:** Create `aventuriers/chapitres/07-combat/test-rapide.md` ; banc `tests/test-rapide.test.jsx`.

- [ ] **Step 1:** écrire le test au format du Chapitre 6 : lecture d'un réducteur, pureté, hasard, `dispatch`, garde hors combat, Q6 « `useState` ou `useReducer` ? » (ne récompense pas « réducteur partout »). Une seule bonne réponse, options de longueur comparable, bonnes lettres variées. Clé et barème dans le rapport seulement.
- [ ] **Step 2:** un test par question qui montre du code. Commit `docs(07): test rapide`.

### Task 6: Intégration sur `main`

**Files:** Modify `aventuriers/{ROADMAP,README,STRUCTURE,GETTING_STARTED,CHANGELOG}.md`, `aventuriers/chapitres/06-effets/{README,quete-6,test-rapide}.md`, `index.md`.

- [ ] **Step 1:** Ch 7 disponible partout ; ROADMAP : « Prévu » devient 1. Ch 8 hooks personnalisés, 2. Ch 9 le jeu complet, 3. bonus ; l'idée « site statique » est retirée (le site existe) ; la passe UI n'est plus annoncée à venir nulle part ; plan rapide et durées totales de `README.md` recalculés.
- [ ] **Step 2:** étendre `docs/site-checks/check-site.sh` avec `CAM 07` sur la page du chapitre ; le script affiche `OK` ; tous les liens internes du chapitre et vers lui existent dans le site construit ; captures du chapitre lues à 1280 et 320 px.
- [ ] **Step 3:** commit `docs(07): intégration du chapitre`. Ne pas pousser.

### Task 7: Corrigés sur `solutions-ch7-phase2`

Après la fusion, sur une branche créée depuis `main`.

**Files:** Create `aventuriers/chapitres/07-combat/solutions/{test-rapide-solutions.md,phase2-analyze.md,phase4-create/*}` au format de `solutions-ch6-phase2`.

- [ ] **Step 1:** écrire les corrigés depuis les clés et extraits testés : test rapide et grille du bonus, Phase 2 avec réponses aux questions, pistes pour la Phase 3, Phase 4 de référence avec README.
- [ ] **Step 2:** `check-solutions.mjs` : 0 écart ; tests, oxlint et build propres. Commit ; le contrôleur pousse après relecture, avec l'accord de l'auteur.
