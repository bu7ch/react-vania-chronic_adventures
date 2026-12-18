# Chapitre 8 (les hooks personnalisés) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter le Chapitre 8 « Les hooks personnalisés, les techniques de l'aventurier » (README, quête, test rapide, deux projets d'exemple, script de simulation) sur `main`, puis ses corrigés sur `solutions-ch8-phase2`.

**Architecture:** Contenu dans `aventuriers/chapitres/08-hooks/`. Deux projets au comportement identique, source unique du code cité : `combat-encombre/` (tout dans `App.jsx`, départ) et `combat-hooks/` (trois hooks, arrivée et démo). Banc Vite git-ignoré, `.superpowers/sdd/2026-12-18-chapitre-8-hooks/banc/`, jamais publié.

**Tech Stack:** Markdown (français), React 19 + Vite (gabarit `react` actuel, oxlint), CSS « La Machine a ton numéro » ; banc : vitest + jsdom + @testing-library/react ; Jekyll 4 avec le thème du site.

**Spec:** `docs/superpowers/specs/2026-12-18-chapitre-8-hooks-design.md`

## Global Constraints

- Français, tutoiement, phrases courtes, terme technique exact à côté de la métaphore, jargon défini sur place, **pas de tiret cadratin « — » dans le corps du texte** (autorisé seulement dans les titres « ## Phase N : … — durée »).
- Notions autorisées : chapitres 1 à 7 + ce chapitre. Pas de `useRef`, `useMemo`, `useCallback`, `useEffectEvent`, bibliothèque de hooks, routeur. Le troisième argument de `useReducer`, `setTimeout`, `clearTimeout` et `aria-disabled` sont définis sur place.
- État : `{ phase, turn, hero, monster, potions, guarding, log }`, `phase` ∈ `"fight" | "riposte" | "won" | "lost"`. Actions : `{ type: "attack", heroRoll }`, `{ type: "defend" }`, `{ type: "potion" }`, `{ type: "riposte", monsterRoll }`, `{ type: "restart" }`. Action inconnue pendant `"fight"` : `throw new Error("Action inconnue : " + action.type)`.
- Règles : pendant `"riposte"`, seules `riposte` et `restart` agissent ; `riposte` hors de `"riposte"` et tout refus renvoient **l'état reçu tel quel** ; le tour avance à la riposte ; `guarding` repasse à `false` après elle. Nombres, coup puissant, défense, potion, victoire, défaite : ceux du chapitre 7. Journal : deux lignes par tour, même numéro.
- Le réducteur est pur. Le dé du monstre est lancé dans le minuteur, celui du héros dans le gestionnaire.
- Écran : `isOver` = gagné ou perdu ; « Rejouer » toujours visible sous les actions ; boutons d'action en `aria-disabled`, jamais `disabled` ; le focus clavier reste sur le bouton pendant tout un combat.
- Registre : clés `demo-08:combat` et `demo-08:rythme` dans les deux démos, `mon-rpg:combat` et `mon-rpg:rythme` dans le jeu de l'élève (la démo ne doit jamais écraser sa partie). `readSave` rend `start` si la clé manque ou si le texte est illisible ; `useCombat` n'accepte qu'un objet pour la partie (fusion avec `initialState`) et une valeur connue pour le rythme.
- Noms du chapitre 7 conservés. Personnages originaux, sans lien avec un roman, un film ou un jeu existant.
- Projets d'exemple = fichiers `src/` à copier, avec `chapitres/02-react-vania/code-demo/index.css` ; `App.css` commence par « Rien à comprendre ici » et règle `--cam: "CAM 08"`. Liens vers un **dossier** : adresse GitHub complète.
- Tout code publié a tourné dans le banc sous `StrictMode` : oxlint et build sans message, chaque comportement annoncé prouvé par un test. Les blocs cités commencent par `// combat-xxx/Fichier` et sont vérifiés identiques par script.
- Format calqué sur `aventuriers/chapitres/07-combat/`. Quête de **6-7 h** : phases 135-150, 60-75, 45-60, 120-135 min. Test rapide : Q1-Q2 10 pts, Q3-Q5 15 pts, Q6 25 pts, bonus 30 = 120, seuils 90 et 75.
- Corrigés **jamais sur `main`**. Aucun push, aucune PR, aucun dépôt créé par un agent. Branche `feat/chapitre-8-hooks`. Commits terminés par `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- **Clics répétés pendant l'attente** : un seul coup, une seule riposte. Test en tâche 1.
- **Rechargement pendant l'attente**, après une défense : la riposte arrive une fois, dégâts réduits. Test en tâche 1.
- **« Rejouer » pendant l'attente** : nouveau combat, aucune riposte fantôme. Test en tâche 1.
- **Sauvegarde du mauvais genre** (`null`, liste, texte coupé, champ absent, rythme inconnu) : le jeu s'ouvre, sans `NaN`. Test en tâche 1.
- **Règle personnelle du chapitre 7** (les cinq idées, dont le poison qui tue) : elle marche après la séparation du tour. Test en tâche 3.

---

### Task 1: Banc, réducteur en deux temps et les deux projets

**Files:**
- Create: `aventuriers/chapitres/08-hooks/projets-exemples/combat-encombre/{App,FighterCard,CombatLog}.jsx`, `combatReducer.js`, `dice.js`, `App.css`
- Create: `aventuriers/chapitres/08-hooks/projets-exemples/combat-hooks/` : les mêmes fichiers + `save.js`, `useMonsterTurn.js`, `useCombat.js`
- Banc : `tests/{reducer,combat,hooks}.test.jsx`, `tests/suite-combat.jsx`, `equilibrage.mjs`

**Interfaces:**
- Produces: `combatReducer.js` → `initialState`, `isHeavyTurn(turn)`, `combatReducer(state, action)`.
- Produces: `save.js` → `readSave(key, start)`, `useSave(key, value)` (ne renvoie rien).
- Produces: `useMonsterTurn.js` → `useMonsterTurn(phase, delay, dispatch)`.
- Produces: `useCombat.js` → `useCombat()` renvoie `{ state, speed, setSpeed, attack, defend, drink, restart }`, `speed` ∈ `"fast" | "normal" | "slow"`.
- Produces: `makeCombatSuite(name, App)`. Boutons : « Attaquer », « Se défendre », « Potion (N) », « Rejouer ».

- [ ] **Step 1:** monter le banc (gabarit Vite `react`, vitest jsdom, garde qui enregistre `console.error` / `console.warn` et échoue dans `afterEach`).
- [ ] **Step 2: tests du réducteur** : ceux du chapitre 7 adaptés aux deux temps ; attaque → `"riposte"`, tour inchangé, vie du héros inchangée ; riposte → `"fight"`, tour + 1 ; défense d'un 9 → 5, au tour 3 → 9 ; chaque action refusée → même référence ; état gelé jamais modifié ; `id` du journal uniques ; à dés égaux, un combat complet donne les mêmes vies que le réducteur du chapitre 7.
- [ ] **Step 3: `makeCombatSuite`**, sous `StrictMode`, horloge simulée, appliquée aux deux projets : affichage, chaque bouton, annonce d'attente, coup puissant, victoire, défaite, les quatre premières lignes de Review Focus, changement de rythme pendant l'attente, démontage sans riposte tardive, rythme gardé après rechargement. FAIL d'abord.
- [ ] **Step 4:** écrire les deux projets. `combat-encombre` est correct, sans bug caché : il est seulement long, avec deux sauvegardes jumelles.
- [ ] **Step 5:** tests PASS ; `equilibrage.mjs` : mêmes taux de victoire qu'au chapitre 7, à 2 points près ; oxlint et build propres ; banc et dépôt identiques. Dans Chrome : un combat entier au clavier sans perdre le focus, un rechargement pendant l'attente, captures lues à 1280 et 375 px. Commit `feat(08): le combat encombré, puis ses trois hooks`.

### Task 2: README du chapitre

**Files:** Create `aventuriers/chapitres/08-hooks/README.md` ; banc `check-quotes.mjs`, `tests/readme-snippets.test.jsx`.

- [ ] **Step 1:** 550 à 650 lignes : durée, prérequis (Ch 7), `combat-hooks/` à ne pas ouvrir avant la Phase 1 ; 1 le constat (tour en deux temps, composant encombré, sauvegardes jumelles) ; 2 extraire `useSave` ; 3 un hook ou une simple fonction (`readSave`) ; 4 chacun son état, avec un mini-hook jetable ; 5 le tour du monstre ; 6 quand ne pas écrire de hook (tableau de choix) ; 7 l'idée de `useCombat`, pause pour la Phase 1, comparaison, trois expériences dont les deux `useCombat()` qui divergent ; « 🧠 Encadré Sans métaphore » ; Résumé ; Ton plan d'attaque ; Prochaines étapes (Ch 9, « à venir », sans lien).
- [ ] **Step 2:** un test par affirmation vérifiable, formulée selon ce qui est observé. `check-quotes.mjs` : 0 écart. Commit `docs(08): README du chapitre`.

### Task 3: Quête 8, phases 1 à 3

**Files:** Create `aventuriers/chapitres/08-hooks/quete-8.md` ; banc `src/quete/`, `tests/{quete-bugs,regles}.test.jsx`, `check-quete.mjs`.

- [ ] **Step 1:** en-tête et Phase 1, séance a : séparer le tour dans `mon-rpg`, méthode en trois questions pour une règle inventée, mode d'emploi de chacune des cinq idées du chapitre 7, vérification avec Node. Séance b : réparer l'écran, sauvegarder, différer la riposte, régler le rythme (JSX fourni), extraire les trois hooks. Chaque étape finit par « Comment tester » et « Si tu bloques ». Le jeu marche à la fin de chaque étape.
- [ ] **Step 2:** `regles.test.jsx` : les cinq règles, avant et après la séparation, dont le poison qui achève le monstre (`"won"`, pas de coup).
- [ ] **Step 3:** Phase 2 : huit extraits `BugN.jsx`, un par faute de la spec, puis 6 questions. Phase 3 : grilles « hook, composant, contexte ou simple fonction ? », cas à trancher, débat ; le hook ne gagne pas partout.
- [ ] **Step 4:** symptôme prouvé avant correction, comportement correct après ; `check-quete.mjs` : 0 écart ; Phase 1 suivie à la lettre dans un projet neuf. Commit `docs(08): quête 8, phases 1 à 3`.

### Task 4: Quête 8, phase 4

**Files:** Modify `aventuriers/chapitres/08-hooks/quete-8.md` ; Create `aventuriers/chapitres/08-hooks/simulation/combats.js` ; banc `src/phase4/`, `tests/phase4.test.jsx`.

**Interfaces:** Produces: `combats.js`, lancé avec Node dans le projet de l'élève ; joue N combats avec `combatReducer` et compare deux stratégies.

- [ ] **Step 1:** Phase 4 : au moins trois adversaires dans un tableau ; champ `stage` ; action `{ type: "next" }`, qui ne marche qu'après une victoire et passe la garde ; force de l'adversaire lue dans le tableau par l'étape ; ce que le héros garde entre deux combats ; ancienne sauvegarde sans `stage` ; mesurer avec `combats.js` ; un hook à soi justifié ; envoi en ligne avec les commandes du chapitre 7 ; 4 questions de relecture, dont une qui prépare le Ch 9 ; bonus ; Validation finale.
- [ ] **Step 2:** jeu de référence dans `src/phase4/`, un test par exigence, équilibre mesuré et noté ; joué dans Chrome jusqu'au dernier adversaire, avec un rechargement entre deux combats. Commit `docs(08): quête 8, phase 4`.

### Task 5: Test rapide

**Files:** Create `aventuriers/chapitres/08-hooks/test-rapide.md` ; banc `tests/test-rapide.test.jsx`.

- [ ] **Step 1:** extraction, hook ou fonction, état non partagé, dépendances et nettoyage, sauvegarde ancienne, Q6 « faut-il un hook ici ? » (ne récompense pas « hook partout »). Une seule bonne réponse, options de longueur comparable, chaque notion testée est enseignée. Clé et barème dans le rapport seulement.
- [ ] **Step 2:** un test par question qui montre du code. Commit `docs(08): test rapide`.

### Task 6: Intégration sur `main`

**Files:** Modify `aventuriers/{ROADMAP,README,STRUCTURE,GETTING_STARTED,CHANGELOG}.md`, `aventuriers/chapitres/07-combat/{README,quete-7,test-rapide}.md`, `index.md`, `docs/site-checks/check-site.sh`.

- [ ] **Step 1:** Ch 8 disponible partout ; « Prévu » devient 1. Ch 9 le jeu complet, 2. bonus ; durées totales, tempo et plan rapide recalculés ; fins du chapitre 7 reliées au 8.
- [ ] **Step 2:** `CAM 08` dans `check-site.sh`, qui affiche `OK` ; liens internes valides dans le site construit ; captures lues à 1280 et 320 px. Commit `docs(08): intégration du chapitre`.

### Task 7: Corrigés sur `solutions-ch8-phase2`

Après la fusion, sur une branche créée depuis `main`.

**Files:** Create `aventuriers/chapitres/08-hooks/solutions/{test-rapide-solutions.md,phase2-analyze.md,phase4-create/*}` au format de `solutions-ch7-phase2`.

- [ ] **Step 1:** test rapide et grille du bonus, Phase 2 avec réponses, pistes pour la Phase 3, règles adaptées de la Phase 1, jeu de référence avec README.
- [ ] **Step 2:** `check-solutions.mjs` : 0 écart ; tests, oxlint et build propres. Commit ; le contrôleur pousse après relecture, avec l'accord de l'auteur.
