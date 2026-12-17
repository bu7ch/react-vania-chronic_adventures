# Chapitre 5 (contexte et prop drilling) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter au cours le Chapitre 5 « Le contexte, la voix du royaume » (README, quête, test rapide, deux projets d'exemple) sur `main`, puis ses corrigés sur `solutions-ch5-phase2`.

**Architecture:** Le contenu vit dans `aventuriers/chapitres/05-contexte/`. Deux projets d'exemple servent de source unique pour tout le code cité : `carnet-depart/` (le Carnet de quêtes avec un prop drilling visible sur 5 niveaux) et `carnet-contexte/` (le même Carnet refactoré par composition + contexte, qui est aussi la démo). Tout le code publié est vérifié dans un projet Vite jetable hors du dépôt (« le banc d'essai »), avec des tests de rendu qui ne sont jamais publiés.

**Tech Stack:** Markdown (français), React 19 + Vite (gabarit `react`, lint oxlint), CSS « console arcanique » du Chapitre 2 ; banc d'essai : vitest + jsdom + @testing-library/react + @testing-library/user-event ; Jekyll 4 pour vérifier la GitHub Page.

**Spec:** `docs/superpowers/specs/2026-12-17-chapitre-5-contexte-design.md`

## Global Constraints

- Français, tutoiement, phrases courtes, terme technique exact à côté de la métaphore, jargon défini sur place, **pas de tiret cadratin « — » dans le corps du texte** (autorisé seulement dans les titres « Phase N : … — durée » comme aux chapitres existants).
- Notions autorisées : chapitres 1 à 4.5 + ce chapitre. **Pas de `useEffect`, pas de `useMemo`.** `useReducer` seulement dans un encadré « pour aller plus loin » du README.
- Provider écrit `<QuestsContext value={...}>` (React 19) ; `<QuestsContext.Provider>` mentionné une fois comme forme ancienne.
- Tout code publié a tourné dans le banc d'essai sous `StrictMode` : `npx oxlint <dossier>` sans message, `npm run build` sans avertissement, comportements annoncés vérifiés par un test.
- Les projets d'exemple s'appuient sur `chapitres/02-react-vania/code-demo/index.css` et ajoutent au plus un `App.css` commençant par un commentaire « Rien à comprendre ici ».
- Corrigés **jamais sur `main`** : branche `solutions-ch5-phase2`, dossier `aventuriers/chapitres/05-contexte/solutions/`.
- Test rapide : 6 questions (Q1-Q2 faciles 10 pts, Q3-Q5 moyennes 15 pts, Q6 difficile 25 pts) + défi bonus 30 pts = 120 ; seuils 90 et 75.
- Quête : 4 phases avec durée par phase ; la durée totale annoncée en tête = somme des phases.
- Commits terminés par `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Travail sur la branche `feat/chapitre-5-contexte` (déjà créée, contient le design).

## Review Focus

- **Récompense vide** : le formulaire refuse un champ récompense vide (`Number("")` vaut 0) et accepte un `0` tapé exprès. Test dans les tâches 1 et 2.
- **Lecture hors Provider** : `useQuests()` appelé hors de `<QuestsProvider>` lève une erreur dont le message nomme le Provider manquant, au lieu d'un `TypeError` obscur sur `undefined`. Test dans la tâche 2.
- **Ids sous `StrictMode`** : ajouter trois quêtes de suite, ou après avoir tout supprimé, ne crée jamais deux `key` identiques (id calculé dans la fonction de mise à jour). Test dans les tâches 1 et 2.
- **Liste vide par filtre** : chaque filtre affiche un message propre quand il n'a rien à montrer. Test dans les tâches 1 et 2.
- **Copie par l'apprenant** : les fichiers d'un projet d'exemple, copiés à plat dans `src/` d'un Vite neuf avec le `index.css` du Chapitre 2, tournent sans autre modification (imports relatifs `./X.jsx`). Vérifié par la mise en place du banc d'essai dans chaque tâche qui publie du code.

---

### Task 1: Banc d'essai + Carnet de départ (prop drilling)

**Files:**
- Create: `aventuriers/chapitres/05-contexte/projets-exemples/carnet-depart/{App.jsx,QuestForm.jsx,FilterBar.jsx,QuestBoard.jsx,QuestColumn.jsx,QuestCard.jsx,QuestActions.jsx,App.css}`
- Banc d'essai (hors dépôt) : `/private/tmp/claude-501/s/377200058164/scratchpad/verif-ch5/` (projet Vite `react`, + `vitest jsdom @testing-library/react @testing-library/user-event`), tests `tests/depart.test.jsx`

**Interfaces:**
- Produces (arbre et props, réutilisés par les tâches 2 à 4) :
  - `App` : état `quests` (données de départ = les 3 quêtes de `initialQuests` de la Quête 4, Phase 4) et `filter` (`"all" | "todo" | "done"`) ; fonctions `addQuest(title: string, difficulty: number, reward: number)`, `toggleQuest(id: number)`, `removeQuest(id: number)` ; rend `<header>` (titre + compteurs dérivés « quêtes restantes » et « or gagné »), `QuestForm onAdd`, `FilterBar filter onFilterChange`, `QuestBoard quests filter onToggle onRemove`.
  - `QuestBoard({ quests, filter, onToggle, onRemove })` : rend une `QuestColumn` « À accomplir » et/ou « Terminées » selon `filter` ; n'utilise lui-même ni `onToggle` ni `onRemove`.
  - `QuestColumn({ title, quests, emptyMessage, onToggle, onRemove })` : liste de `QuestCard` (`key={quest.id}`) ou `emptyMessage` ; n'utilise ni `onToggle` ni `onRemove`.
  - `QuestCard({ quest, onToggle, onRemove })` : titre, difficulté (`"⭐".repeat(n)`), récompense ; rend `QuestActions` ; n'utilise ni `onToggle` ni `onRemove`.
  - `QuestActions({ questId, done, onToggle, onRemove })` : boutons « Terminer » / « Rouvrir » et « Supprimer ». Seul composant qui appelle `onToggle` / `onRemove`.
  - Chaque fichier intermédiaire porte un commentaire `// 📦 Je ne fais que transmettre onToggle et onRemove` à la ligne où il les transmet (le README le citera).

- [ ] **Step 1: Monter le banc d'essai** — `npm create vite@latest verif-ch5 -- --template react`, `npm install`, installer les 4 paquets de test, config vitest `environment: "jsdom"`, copier `index.css` du Chapitre 2 dans `src/`. Ajouter un `setupTests` qui fait échouer tout test si `console.error` ou `console.warn` est appelé.

- [ ] **Step 2: Écrire les tests qui échouent** dans `tests/depart.test.jsx`, en rendant `<StrictMode><App /></StrictMode>` depuis les fichiers de `carnet-depart/` copiés dans `src/depart/` :
  - `affiche 2 quêtes restantes et 40 pièces d'or gagnées au départ`
  - `ajoute une quête (titre, difficulté 3, récompense 50) et met les compteurs à jour`
  - `refuse une récompense vide, accepte 0`
  - `Terminer puis Rouvrir déplace la quête entre les colonnes`
  - `Supprimer retire la quête`
  - `chaque filtre montre son message quand il est vide` (supprimer les 3 quêtes puis passer par les 3 filtres)
  - `trois ajouts de suite après avoir tout supprimé : aucune key en double` (couvert par l'échec sur console.error)

- [ ] **Step 3: Lancer** `npx vitest run tests/depart.test.jsx` — attendu : FAIL (fichiers absents).

- [ ] **Step 4: Écrire `carnet-depart/`** selon les interfaces ci-dessus. Le formulaire garde la récompense en texte dans son état local et ne l'envoie que si elle n'est pas vide. Id = `Math.max(0, ...current.map((q) => q.id)) + 1` calculé dans `setQuests((current) => ...)`. `App.css` : grille de deux colonnes, filtre actif visible (`.active` + `aria-pressed`).

- [ ] **Step 5: Vérifier** — `npx vitest run tests/depart.test.jsx` : PASS ; `npx oxlint src/depart` : 0 message ; `npm run build` avec `main.jsx` qui monte ce Carnet : « ✓ built », sans avertissement.

- [ ] **Step 6: Commit** — `git add aventuriers/chapitres/05-contexte/projets-exemples/carnet-depart && git commit -m "feat(05): Carnet de départ avec prop drilling"`

### Task 2: Carnet avec contexte (projet d'arrivée et démo)

**Files:**
- Create: `aventuriers/chapitres/05-contexte/projets-exemples/carnet-contexte/{App.jsx,QuestsContext.jsx,DisplayContext.jsx,QuestForm.jsx,FilterBar.jsx,QuestBoard.jsx,QuestColumn.jsx,QuestCard.jsx,QuestActions.jsx,App.css}`
- Banc d'essai : `tests/contexte.test.jsx`

**Interfaces:**
- Consumes: les fonctionnalités et données de la tâche 1 (mêmes textes visibles, pour que les tests de la tâche 1 se réutilisent).
- Produces:
  - `QuestsContext.jsx` : `export const QuestsContext = createContext(null)` ; `export function QuestsProvider({ children })` qui détient `quests` et expose `{ quests, addQuest, toggleQuest, removeQuest }` ; `export function useQuests()` qui renvoie cette valeur et lève `new Error("useQuests() doit être utilisé à l'intérieur de <QuestsProvider>.")` si elle vaut `null`.
  - `DisplayContext.jsx` : `export const DisplayContext = createContext("normal")` (valeurs `"normal" | "compact"`). Sans Provider, la valeur par défaut `"normal"` s'applique. `App` détient l'état `display` et fournit `<DisplayContext value={display}>` ; un bouton de l'en-tête bascule le mode ; `QuestCard` lit le mode et masque la récompense en mode compact.
  - Le filtre reste un état de `App` passé en props (un ou deux niveaux : la leçon « props d'abord »).
  - Composition : `App` construit les colonnes et les passe en `children` à `QuestBoard`, qui ne connaît plus ni `quests` ni les fonctions. `QuestActions` lit `toggleQuest` / `removeQuest` via `useQuests()`. Plus aucun composant ne transmet une prop qu'il n'utilise pas.

- [ ] **Step 1: Écrire les tests qui échouent** dans `tests/contexte.test.jsx` : les 7 tests de la tâche 1, réexécutés sur `src/contexte/`, plus :
  - `useQuests hors de QuestsProvider lève une erreur qui nomme QuestsProvider` (rendre un composant qui appelle `useQuests()` seul ; attendre l'erreur ; ce test neutralise volontairement le garde-fou `console.error` du setup)
  - `le mode compact masque les récompenses, le mode normal les montre`
  - `un QuestCard rendu sans DisplayContext utilise "normal"`
  - `aucun composant intermédiaire ne reçoit onToggle ni onRemove` : lecture des fichiers source, assertion qu'aucun ne contient `onToggle` ni `onRemove`.

- [ ] **Step 2: Lancer** `npx vitest run tests/contexte.test.jsx` — attendu : FAIL.

- [ ] **Step 3: Écrire `carnet-contexte/`** selon les interfaces. `QuestsProvider` reprend les trois fonctions de la tâche 1 sans changement de logique.

- [ ] **Step 4: Vérifier** — vitest : PASS (tests des tâches 1 et 2) ; `npx oxlint src/contexte` : 0 message ; build sans avertissement.

- [ ] **Step 5: Commit** — `git commit -m "feat(05): Carnet avec contexte (projet d'arrivée et démo)"`

### Task 3: README du chapitre

**Files:**
- Create: `aventuriers/chapitres/05-contexte/README.md`
- Banc d'essai : `tests/readme-snippets.test.jsx`, script `check-quotes.mjs`

**Interfaces:**
- Consumes: les fichiers des tâches 1 et 2 (cités tels quels), les noms `QuestsContext`, `QuestsProvider`, `useQuests`, `DisplayContext`.

- [ ] **Step 1: Écrire le README** : titre « Chapitre 5 : Le contexte, la voix du royaume » ; en tête, l'avertissement « finis la Quête 4 avant d'ouvrir `projets-exemples/` » ; sections numérotées dans l'ordre du spec (1 le constat, 2 la composition, 3 le contexte, 4 ce qu'il fait et ne fait pas, 5 quand ne pas l'utiliser + tableau props / composition / contexte, 6 `useQuests()` avec `throw new Error` redéfini sur place, 7 assembler : renvoi vers `carnet-contexte/` et trois expériences à faire) ; encadré « pour aller plus loin : contexte + `useReducer` » ; « 🧠 Encadré Sans métaphore » (contexte, Provider, consommateur, prop drilling, composition, valeur par défaut) ; « Résumé du chapitre » ; « Ton plan d'attaque » (durées) ; « Prochaines étapes » vers le Chapitre 6 « à venir » (sans lien).

- [ ] **Step 2: Vérifier les citations** — `node check-quotes.mjs` : chaque bloc de code du README annoncé comme extrait d'un fichier des projets d'exemple y figure à l'identique (comparaison ligne à ligne après suppression des `// ...`). Attendu : 0 écart.

- [ ] **Step 3: Vérifier les extraits autonomes** dans `tests/readme-snippets.test.jsx` : un test par affirmation du README sur un extrait qui n'est pas dans les projets (Provider le plus proche gagne, valeur par défaut sans Provider, un lecteur se redessine quand la valeur change, forme `.Provider` équivalente). Attendu : PASS, oxlint propre.

- [ ] **Step 4: Relire** : pas de « — » dans le corps, pas de `useEffect` / `useMemo`, termes définis avant usage. Commit `docs(05): README du chapitre`.

### Task 4: Quête 5

**Files:**
- Create: `aventuriers/chapitres/05-contexte/quete-5.md`
- Banc d'essai : `tests/quete-bugs.test.jsx`, `tests/phase4.test.jsx`, dossier `src/phase4/` (brouillon de solution, réutilisé en tâche 7)

**Interfaces:**
- Consumes: `carnet-depart/` (point de départ de la Phase 1), `carnet-contexte/` (réponse de la Phase 1).
- Produces: la numérotation des extraits (Bug 1 à Bug 8) et des questions (Q1-Q6) de la Phase 2, l'énoncé exact de la Phase 4 : reprise par les tâches 5 et 7.

- [ ] **Step 1: Écrire `quete-5.md`** :
  - Phase 1 CREATE : refactorer `carnet-depart/` étape par étape (composition de `QuestBoard`, puis `QuestsContext` + `QuestsProvider`, puis `useQuests()`, puis `DisplayContext`) ; critère de fin : plus aucun composant ne transmet une prop qu'il n'utilise pas ; renvoi vers `carnet-contexte/` pour comparer, après coup.
  - Phase 2 ANALYZE : consigne « teste un seul extrait à la fois et recharge entre deux » ; 8 extraits complets (Provider oublié → `null` ; Provider oublié avec `useQuests()` → erreur claire ; deux Providers imbriqués ; valeur par défaut utilisée par erreur ; lecteur placé hors du sous-arbre ; contexte utilisé pour une donnée à un seul niveau ; contexte importé depuis le mauvais fichier ou recréé dans un composant ; objet `value` recréé à chaque rendu : **expliquer** seulement, pas corriger) ; puis 6 questions écrites.
  - Phase 3 EVALUATE : trois grilles props / composition / contexte sur des cas concrets, à justifier.
  - Phase 4 CREATE libre : « l'aventurier actif » choisi dans l'en-tête et utilisé loin dans l'arbre (par ex. quêtes attribuées à un aventurier) ; contraintes : pas de drilling, contexte justifié en commentaire, pas d'état dérivé, pas de mutation, `key` correctes, zéro avertissement ; 4 questions de relecture, dont une sur le rechargement de la page qui annonce le Chapitre 6 ; bonus.
  - Durées par phase et durée totale = somme ; « Validation finale ».

- [ ] **Step 2: Vérifier la Phase 2** — `tests/quete-bugs.test.jsx` : pour chaque extrait, un test qui constate le comportement annoncé par la quête **avant** correction, et un test qui constate la version corrigée (gardée pour la tâche 7). Attendu : PASS.

- [ ] **Step 3: Vérifier que la Phase 4 est faisable** avec les seules notions autorisées : écrire une solution brouillon dans `src/phase4/` et ses tests dans `tests/phase4.test.jsx` (chaque exigence de l'énoncé = un test). Attendu : PASS, oxlint propre, build propre. Ajuster l'énoncé si une exigence s'avère ambiguë.

- [ ] **Step 4: Commit** `docs(05): quête 5`.

### Task 5: Test rapide

**Files:**
- Create: `aventuriers/chapitres/05-contexte/test-rapide.md`
- Banc d'essai : `tests/test-rapide.test.jsx`

- [ ] **Step 1: Écrire le test** au format du Chapitre 4 (titres « Question N (Facile|Moyen|Difficile) : … », 3 choix A/B/C, défi bonus, section Scoring avec le barème des Global Constraints, section Solutions qui renvoie vers `chapitres/05-contexte/solutions/test-rapide-solutions.md` sur `solutions-ch5-phase2`). Couvrir : reconnaître le drilling, composition, Provider le plus proche, valeur par défaut, redessin des lecteurs, choix props / contexte.
- [ ] **Step 2: Vérifier** — un test par question qui montre du code, prouvant que la bonne réponse est la seule vraie. Attendu : PASS.
- [ ] **Step 3: Commit** `docs(05): test rapide`.

### Task 6: Intégration sur `main` (liens, docs, site) et PR

**Files:**
- Modify: `aventuriers/ROADMAP.md` (Ch 5 dans « Disponible », retiré de « Prévu »), `aventuriers/README.md` (structure du cours, état, arbre des branches avec `solutions-ch5-phase2`, progression), `aventuriers/STRUCTURE.md` (`05-patterns-avances/` → `05-contexte/`, branche), `aventuriers/GETTING_STARTED.md` (si le Ch 5 y est cité), `aventuriers/CHANGELOG.md` (« Ajouté »), `aventuriers/chapitres/04-5-forge-reactomancien/README.md:438` et `test-rapide.md:154,166` (lien vers `../05-contexte/README.md`), `aventuriers/chapitres/04-etat/quete-4.md:405` (« La 2 prépare le Chapitre 5, le contexte »), `index.md` racine (lien « Chapitre 5 : Le contexte, la voix du royaume »).

- [ ] **Step 1: Appliquer les modifications** ci-dessus ; plus aucune occurrence de « Patterns de composants avancés » / « patterns composants avancés » comme titre du Ch 5 (`grep -rn -i "patterns.*avanc" aventuriers index.md` ne renvoie que la ligne Bonus de la feuille de route et les bonus).
- [ ] **Step 2: Vérifier le site** — `bundle exec jekyll build` à la racine : succès ; `_site/aventuriers/chapitres/05-contexte/index.html` et `quete-5.html` existent, le JSX `value={{` s'y affiche tel quel, les liens du 4.5 et de l'accueil pointent vers `/aventuriers/chapitres/05-contexte/`. Supprimer `_site`.
- [ ] **Step 3: Commit, pousser la branche, ouvrir la PR** vers `main` (résumé du chapitre, ce qui a été vérifié). **Ne pas merger sans l'accord de l'auteur.**

### Task 7: Corrigés sur `solutions-ch5-phase2`

À faire **après** le merge de la tâche 6.

**Files:**
- Create (sur une nouvelle branche `solutions-ch5-phase2` partant de `main`) : `aventuriers/chapitres/05-contexte/solutions/{test-rapide-solutions.md,phase2-analyze.md,phase4-create/*.jsx,phase4-create/App.css,phase4-create/README.md}`

**Interfaces:**
- Consumes: versions corrigées et tests de la tâche 4 (`tests/quete-bugs.test.jsx`, `src/phase4/`, `tests/phase4.test.jsx`), questions de la tâche 5.

- [ ] **Step 1: Écrire les corrigés** au format des branches `solutions-ch4-phase2` (« ### Réponse », « Raison courte », correction complète ; README de Phase 4 avec choix, réponses aux questions de relecture, bonus marqué `⭐ BONUS`).
- [ ] **Step 2: Vérifier** — le code des `.md` est identique au code testé ; tests des tâches 4 et 5 : PASS ; oxlint et build propres sur `phase4-create/`.
- [ ] **Step 3: Commit et pousser** `solutions-ch5-phase2` (accord de l'auteur requis pour pousser).
