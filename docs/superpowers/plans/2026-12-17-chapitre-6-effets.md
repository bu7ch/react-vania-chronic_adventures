# Chapitre 6 (effets et useEffect) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter le Chapitre 6 « Les effets, la mémoire du royaume » (README, quête, test rapide, deux projets d'exemple) sur `main`, puis ses corrigés sur `solutions-ch6-phase2`.

**Architecture:** Contenu dans `aventuriers/chapitres/06-effets/`. Deux projets d'exemple, source unique du code cité : `carnet-oublieux/` (copie exacte de `05-contexte/projets-exemples/carnet-contexte/`) et `carnet-memoire/` (persistance `localStorage` + horloge de taverne ; démo du chapitre). Vérification dans un banc d'essai Vite git-ignoré, `.superpowers/sdd/2026-12-17-chapitre-6-effets/banc/`, avec des tests de rendu jamais publiés.

**Tech Stack:** Markdown (français), React 19 + Vite 8 (gabarit `react`, oxlint), CSS « console arcanique » du Chapitre 2 ; banc : vitest + jsdom + @testing-library/react + @testing-library/user-event (faux minuteurs vitest pour l'horloge et le défi chronométré) ; Jekyll 4 pour la GitHub Page.

**Spec:** `docs/superpowers/specs/2026-12-17-chapitre-6-effets-design.md` (et, pour les contraintes communes, `docs/superpowers/specs/2026-12-17-chapitre-5-contexte-design.md`).

## Global Constraints

- Français, tutoiement, phrases courtes, terme technique exact à côté de la métaphore, jargon défini sur place, **pas de tiret cadratin « — » dans le corps du texte** (autorisé seulement dans les titres « ## Phase N : … — durée »).
- Notions autorisées : chapitres 1 à 5 + ce chapitre. **Pas de `fetch`, `async`/`await`, `useLayoutEffect`, `useMemo`, `useCallback`, `useRef`.** `localStorage`, `JSON.stringify` / `JSON.parse`, `try` / `catch`, `setInterval` / `clearInterval`, `addEventListener` / `removeEventListener` définis sur place à leur première apparition.
- Clé de stockage des quêtes : `"react-vania:quests"`. Lecture robuste : clé absente, JSON illisible ou valeur qui n'est pas un tableau → quêtes de départ.
- Tout code publié a tourné dans le banc sous `StrictMode` : `npx oxlint --no-ignore <dossier>` sans message, `npm run build` sans avertissement, chaque comportement annoncé prouvé par un test. Les blocs de code cités d'un projet commencent par `// carnet-xxx/Fichier.jsx` (`// ...` = coupure) et sont vérifiés identiques par `check-quotes.mjs` ; les extraits autonomes ont un test.
- Projets d'exemple : `App.css` qui commence par un commentaire dont les premiers mots sont « Rien à comprendre ici » ; s'appuient sur `chapitres/02-react-vania/code-demo/index.css`.
- Format calqué sur le Chapitre 5 (`aventuriers/chapitres/05-contexte/`) : README (sections numérotées, « 🧠 Encadré Sans métaphore », Résumé, Ton plan d'attaque, Prochaines étapes), quête 4 phases avec durées dont la somme = durée annoncée, test rapide (Q1-Q2 10 pts, Q3-Q5 15 pts, Q6 25 pts, bonus 30 = 120, seuils 90 et 75).
- Corrigés **jamais sur `main`** : branche `solutions-ch6-phase2`, dossier `aventuriers/chapitres/06-effets/solutions/`.
- Commits terminés par `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Branche `feat/chapitre-6-effets` (déjà créée).

## Review Focus

- **Stockage absent ou corrompu** : première visite, `JSON.parse` qui échoue, valeur non-tableau → les quêtes de départ, sans erreur ni avertissement. Tests dans la tâche 2.
- **Rechargement** : après ajout / terminer / supprimer, un nouveau montage relit exactement l'état sauvegardé. Test dans la tâche 2.
- **Double montage de `StrictMode`** : l'horloge n'installe jamais deux minuteurs actifs (compter les `setInterval` vivants) et s'arrête au démontage. Test dans la tâche 2.
- **Écriture pendant le rendu** : `localStorage.setItem` n'est jamais appelé pendant le rendu, seulement dans un effet (espionner `setItem` et vérifier qu'il suit le rendu). Test dans la tâche 2.
- **Défi chronométré** : terminer, supprimer ou abandonner la quête arrête le minuteur (plus aucun tick ensuite), à 0 le message d'échec s'affiche une fois. Test dans la tâche 4 (brouillon de Phase 4).

---

### Task 1: Banc d'essai + Carnet oublieux

**Files:**
- Create: `aventuriers/chapitres/06-effets/projets-exemples/carnet-oublieux/*` (copie octet pour octet de `aventuriers/chapitres/05-contexte/projets-exemples/carnet-contexte/*`)
- Banc : `.superpowers/sdd/2026-12-17-chapitre-6-effets/banc/` (projet Vite `react` + paquets de test + `tests/setup.js` qui fait échouer tout test sur `console.error` / `console.warn` + `index.css` du Ch 2), `src/oublieux/`, `tests/oublieux.test.jsx`

**Interfaces:**
- Produces: une suite partagée `tests/suite-commune.jsx` exportant `makeSuite(name, AppComponent)` avec les 7 tests de comportement du Carnet (compteurs de départ, ajout, récompense vide refusée / 0 accepté, Terminer / Rouvrir, Supprimer, messages de liste vide, ajouts sans `key` en double), réutilisée par la tâche 2.

- [ ] **Step 1:** monter le banc (`npm create vite@latest banc -- --template react`, installer vitest jsdom @testing-library/react @testing-library/user-event, config vitest `environment: "jsdom"`, setup console).
- [ ] **Step 2:** écrire `tests/suite-commune.jsx` et `tests/oublieux.test.jsx` qui l'applique à `src/oublieux/App.jsx`, plus `oublie tout au remontage` (ajouter une quête, démonter, remonter : elle a disparu). Lancer : FAIL (fichiers absents).
- [ ] **Step 3:** copier `carnet-contexte/` vers `carnet-oublieux/` et vers `src/oublieux/` ; `diff -r` vide entre les trois.
- [ ] **Step 4:** `npx vitest run` PASS ; `npx oxlint --no-ignore src/oublieux` 0 message ; `npm run build` propre.
- [ ] **Step 5:** commit `feat(06): Carnet oublieux (départ du chapitre)`.

### Task 2: Carnet mémoire (arrivée et démo)

**Files:**
- Create: `aventuriers/chapitres/06-effets/projets-exemples/carnet-memoire/*` (mêmes fichiers que `carnet-oublieux/` + `TavernClock.jsx`)
- Banc : `src/memoire/`, `tests/memoire.test.jsx`

**Interfaces:**
- Consumes: `makeSuite` (tâche 1).
- Produces:
  - `QuestsProvider.jsx` : `const STORAGE_KEY = "react-vania:quests"` ; `function loadQuests()` → tableau (stocké si lisible et tableau, sinon `initialQuests`) ; `useState(loadQuests)` (initialisation paresseuse : la fonction elle-même, pas son appel) ; un `useEffect` qui écrit `JSON.stringify(quests)` sous `STORAGE_KEY`, dépendances `[quests]`. Commentaires qui disent pourquoi la lecture n'est pas un effet et pourquoi l'écriture en est un.
  - `TavernClock.jsx` : `export default function TavernClock()` ; état `now` initialisé paresseusement avec `() => new Date()` ; `useEffect` qui installe `setInterval` (1000 ms) mettant à jour `now`, et renvoie un nettoyage `clearInterval`, dépendances `[]` ; affiche l'heure au format `HH:MM:SS` (`toLocaleTimeString("fr-FR")`). Placée dans l'en-tête de `Carnet`, avec un bouton « Masquer l'horloge » / « Afficher l'horloge » (état local de `Carnet`) pour observer le démontage.
  - Aucun autre changement par rapport à `carnet-oublieux/` (diff limité à `QuestsProvider.jsx`, `App.jsx` pour l'horloge, `TavernClock.jsx`, `App.css`).

- [ ] **Step 1: tests qui échouent** dans `tests/memoire.test.jsx` (StrictMode, `localStorage.clear()` avant chaque test) : `makeSuite("memoire", ...)` ; `se souvient au remontage` ; `clé absente → quêtes de départ` ; `JSON illisible → quêtes de départ, sans erreur` ; `valeur non-tableau → quêtes de départ` ; `écrit sous react-vania:quests après chaque changement` ; `setItem n'est pas appelé pendant le rendu` (espion qui note si un rendu est en cours) ; `l'horloge avance d'une seconde` (faux minuteurs) ; `un seul minuteur actif malgré le double montage de StrictMode` ; `masquer l'horloge arrête le minuteur` (plus aucun tick).
- [ ] **Step 2:** lancer : FAIL.
- [ ] **Step 3:** écrire `carnet-memoire/` selon les interfaces ; copier dans `src/memoire/`.
- [ ] **Step 4:** vitest PASS (tâches 1 et 2) ; oxlint 0 message sur `src/memoire` ; build propre ; `diff -r` banc / dépôt vide.
- [ ] **Step 5:** commit `feat(06): Carnet mémoire (persistance et horloge)`.

### Task 3: README du chapitre

**Files:** Create `aventuriers/chapitres/06-effets/README.md` ; banc `check-quotes.mjs`, `tests/readme-snippets.test.jsx`.

**Interfaces:** Consumes: fichiers des tâches 1-2 (cités tels quels).

- [ ] **Step 1:** écrire le README : titre « Chapitre 6 : Les effets, la mémoire du royaume » ; durée « 2 h de lecture et de pratique, puis la quête (4-5 h) » ; prérequis (Ch 4.5 rendu pur et `StrictMode`, Ch 5, Quête 5 terminée) ; avertissement « finis la Quête 5 avant d'ouvrir `projets-exemples/` » ; sections 1 le constat (le Carnet oublie), 2 le rendu reste pur (effet de bord défini ; pourquoi `localStorage.setItem` dans le rendu est une faute), 3 `useEffect` et son moment (après l'affichage), 4 les dépendances (sans tableau / `[]` / `[a]`, boucle infinie, dépendance oubliée, le linter), 5 le nettoyage et `StrictMode` (horloge, monter / démonter / remonter en dev = révélateur), 6 quand ne pas utiliser d'effet (valeur calculable, clic, prop copiée ; tableau « effet ou pas ? »), 7 assembler (`carnet-memoire/`, trois expériences : recharger, vider le stockage dans les outils du navigateur, masquer l'horloge) ; lecture paresseuse `useState(() => ...)` expliquée en section 3 ou 7 ; « 🧠 Encadré Sans métaphore » (effet de bord, effet, dépendances, nettoyage, montage / démontage, `localStorage`, initialisation paresseuse) ; Résumé ; Ton plan d'attaque ; Prochaines étapes (la passe UI puis le Chapitre 7, « à venir », sans lien).
- [ ] **Step 2:** `node check-quotes.mjs` : 0 écart.
- [ ] **Step 3:** `tests/readme-snippets.test.jsx` : un test par affirmation sur un extrait autonome (ordre rendu → effet, effet sans tableau relancé à chaque rendu, `[]` une fois (deux en dev avec nettoyage entre), dépendance oubliée qui lit une valeur périmée, boucle infinie évitée, nettoyage appelé avant le prochain effet et au démontage). PASS, oxlint propre.
- [ ] **Step 4:** relire (pas de « — », pas de notion interdite, termes définis avant usage). Commit `docs(06): README du chapitre`.

### Task 4: Quête 6

**Files:** Create `aventuriers/chapitres/06-effets/quete-6.md` ; banc `src/quete/` (extraits fautifs et corrigés), `tests/quete-bugs.test.jsx`, `src/phase4/`, `tests/phase4.test.jsx`, `check-quete.mjs`.

- [ ] **Step 1:** écrire la quête : en-tête (durée totale = somme des phases, dans « 4-5 h ») ; Phase 1 CREATE : rendre `carnet-oublieux/` persistant étape par étape, **sans regarder** `carnet-memoire/`, puis ajouter l'horloge, critère de fin ; Phase 2 ANALYZE : « teste un seul extrait à la fois et recharge entre deux », 8 extraits complets `BugN.jsx` (au minimum : boucle infinie, dépendance oubliée, nettoyage manquant d'un minuteur, nettoyage manquant d'un écouteur clavier, effet inutile pour une valeur calculable, effet pour réagir à un clic, écriture dans `localStorage` pendant le rendu, prop copiée dans l'état par un effet), puis 6 questions écrites, et la consigne de supprimer les `BugN.jsx` avant la Phase 4 ; Phase 3 EVALUATE : grilles « effet ou pas effet ? » (lignes formulées pour que 5 = le mieux) ; Phase 4 CREATE libre : défi chronométré selon la spec (temps restant non sauvegardé, message d'échec à 0, arrêt propre si terminée / supprimée / abandonnée), contraintes (effets justifiés en commentaire, nettoyage, pas d'état dérivé, pas de mutation, `key`, zéro avertissement, `npm run lint` sans message), 4 questions de relecture (dont une qui prépare la passe UI), bonus (sauvegarde du filtre et de l'aventurier actif) ; Validation finale.
- [ ] **Step 2:** `tests/quete-bugs.test.jsx` : chaque extrait, comportement annoncé **avant** correction et version corrigée. PASS. `node check-quete.mjs` : code de la quête identique aux extraits testés.
- [ ] **Step 3:** brouillon de Phase 4 dans `src/phase4/` + `tests/phase4.test.jsx` (un test par exigence, faux minuteurs). PASS, oxlint et build propres.
- [ ] **Step 4:** commit `docs(06): quête 6`.

### Task 5: Test rapide

**Files:** Create `aventuriers/chapitres/06-effets/test-rapide.md` ; banc `tests/test-rapide.test.jsx`.

- [ ] **Step 1:** écrire le test au format du Chapitre 5 (Solutions → `chapitres/06-effets/solutions/test-rapide-solutions.md` sur `solutions-ch6-phase2` ; 90+ → passe UI / Chapitre 7 à venir). Couvrir : moment d'exécution, dépendances, nettoyage, `StrictMode`, lecture paresseuse, « effet ou pas ? » (Q6, ne récompense pas « un effet pour tout »). Une seule bonne réponse par question, options de longueur et de détail comparables. Barème et clé de réponse dans le rapport, pas dans le `.md`.
- [ ] **Step 2:** un test par question qui montre du code. PASS. Commit `docs(06): test rapide`.

### Task 6: Intégration sur `main`

**Files:** Modify `aventuriers/ROADMAP.md` (Ch 6 disponible ; « Prévu » : 1. passe UI, 2. Ch 7+ …), `aventuriers/README.md`, `aventuriers/STRUCTURE.md` (`06-useeffect-sideeffects/` → `06-effets/`, branche), `aventuriers/GETTING_STARTED.md` si cité, `aventuriers/CHANGELOG.md`, `aventuriers/chapitres/05-contexte/README.md` (Prochaines étapes : lien vers `../06-effets/README.md`), `aventuriers/chapitres/05-contexte/test-rapide.md` et `quete-5.md` (mentions « Chapitre 6 à venir »), `index.md` racine.

- [ ] **Step 1:** appliquer ; `grep -rn "Chapitre 6\|Ch 6\|06-" aventuriers index.md` ne laisse aucun « à venir » pour le Ch 6.
- [ ] **Step 2:** `bundle exec jekyll build` : succès ; `_site/aventuriers/chapitres/06-effets/{index,quete-6,test-rapide}.html` existent ; liens du Ch 5 et de l'accueil vers `/aventuriers/chapitres/06-effets/`. Supprimer `_site` et `.jekyll-cache`.
- [ ] **Step 3:** commit `docs(06): intégration du chapitre`. **Ne pas pousser** (le contrôleur pousse et ouvre la PR après la relecture finale).

### Task 7: Corrigés sur `solutions-ch6-phase2`

Après le merge, sur une branche `solutions-ch6-phase2` créée depuis `main`.

**Files:** Create `aventuriers/chapitres/06-effets/solutions/{test-rapide-solutions.md,phase2-analyze.md,phase4-create/*}` au format de `solutions-ch5-phase2`.

- [ ] **Step 1:** écrire les corrigés à partir des clés et extraits testés (tâches 4 et 5) ; grille de notation pour le bonus du test ; Phase 4 : fichiers par composant + `README.md` (choix, chaque effet justifié, réponses aux questions de relecture, bonus `⭐ BONUS`, libertés signalées).
- [ ] **Step 2:** `check-solutions.mjs` : code des `.md` identique au code testé ; vitest, oxlint, build propres.
- [ ] **Step 3:** commit ; le contrôleur pousse après relecture.
