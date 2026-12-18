# Changelog

Historique des changements du cours. Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## [Non publié]

### Ajouté
- **Chapitre 8 : Les hooks personnalisés, les techniques de l'aventurier** : README (hook personnalisé, `useSave`, hook ou simple fonction, état propre à chaque appel, `useMonsterTurn`, quand ne pas écrire de hook, `useCombat`), quête (4 phases, de ton jeu encombré à plusieurs monstres et un hook à toi), test rapide, 2 projets d'exemple (`combat-encombre`, `combat-hooks`), script de simulation `simulation/combats.js`. Corrigés sur la branche `solutions-ch8-phase2`.
- **Chapitre 7 : Le réducteur, les règles du combat** : README (`useReducer`, réducteur pur, actions, `switch` et `throw`, coup puissant dérivé du tour, quand garder `useState`, mise en ligne), quête (4 phases, de ton premier réducteur à ton jeu en ligne), test rapide, 2 projets d'exemple (`combat-eparpille`, `combat-reducteur`), workflow de mise en ligne `mise-en-ligne/deploy.yml`. Corrigés sur la branche `solutions-ch7-phase2`.
- **Chapitre 6 : Les effets, la mémoire du royaume** : README (effets de bord, `useEffect`, tableau de dépendances, nettoyage, `localStorage`, horloge, `StrictMode`, quand ne pas utiliser un effet), quête (4 phases), test rapide, 2 projets d'exemple (`carnet-oublieux`, `carnet-memoire`). Corrigés sur la branche `solutions-ch6-phase2`.
- **Chapitre 5 : Le contexte, la voix du royaume** : README (prop drilling, composition, `createContext` / Provider / `useContext`, valeur par défaut, quand ne pas utiliser le contexte, hook `useQuests()`), quête (4 phases), test rapide, 2 projets d'exemple (`carnet-depart`, `carnet-contexte`). Corrigés sur la branche `solutions-ch5-phase2`.
- Corrigés des phases 2 et 4 des quêtes 2, 3 et 4, sur leurs branches de solutions (`solutions-ch2-phase2` à `solutions-ch4-phase2`) : réponses aux bugs et questions d'analyse, solution de référence du défi, chacune exécutée dans un projet Vite.
- Publication du cours en GitHub Page (build Jekyll 4 via GitHub Actions).
- **Chapitre 4.5 : La forge du réactomancien** : README (DOM virtuel, file d'attente et regroupement des mises à jour, clés, ordre des hooks, avec les réponses aux exos), 6 mini-exos, démo `mini-react.js`, 2 ateliers comparatifs (JavaScript « à la main » contre React, `useState` contre `useReducer`), test rapide.
- **Chapitre 4 : L'État, ta barre de santé** : README, quête (4 phases), test rapide, projet d'exemple `tavern-vivante`.
- **Chapitre 2 : Bienvenue à React-vania** : README, quête (4 phases), test rapide, démo (`code-demo/`).
- **Chapitre 3 : Les Composants et les Listes** : README, quête (4 phases), test rapide, projets d'exemple `hero-gallery` et `item-list`.
- `exo-destructuring.js` (Ch 1) : exercice à compléter, avec vérifications automatiques.
- `ROADMAP.md`, `CHANGELOG.md`, `CONTRIBUTE.md`.
- README du Chapitre 1 : sections sur les template literals, les conditions, `this` et l'exécution du code avec Node.
- README du Chapitre 2 : explication de `import` / `export` et de ce que React peut afficher.

### Modifié
- Le site du cours (GitHub Pages) abandonne le thème `jekyll-theme-primer` pour son propre layout et une feuille `assets/css/site.css` : même DA « La Machine a ton numéro » que les démos, en immersion totale. Bandeau caméra `● EN DIRECT · CAM NN` numéroté par chapitre, colonne de lecture fixe, code coloré (jaune pour les mots-clés, menthe et bleu pâle réservés à la syntaxe) dans des crochets d'angle, citations et détails en panneaux à crochets jaunes. Sans JavaScript. `PRODUCT.md` et `DESIGN.md` décrivent le site.
- Les solutions quittent `main` : corrigés des tests rapides (chapitres 1 à 4.5), réponses en clair du test du Chapitre 1, « Réponse attendue » de la quête 1 et réponses aux mini-exos du 4.5 sont déplacés sur les branches de solutions (`solutions-ch1-phase2` à `solutions-ch4-phase2`, `solutions-ch45-mini-exos`). Les tests rapides et le README du 4.5 renvoient vers elles.
- Refonte graphique des démos des chapitres 2 à 4 : thème « La Machine a ton numéro » (écran de surveillance de nuit, panneaux à crochets d'angle dont la couleur dit l'état : blanc stable, jaune suivi, rouge danger ; santé en dix segments ; polices Barlow Semi Condensed, Atkinson Hyperlegible Next et Atkinson Hyperlegible Mono via Google Fonts, choisies pour la lisibilité). Il remplace le premier thème « La console arcanique » et s'applique aussi aux démos des chapitres 5 et 6. CSS seul : le JSX des démos et les extraits du cours n'ont pas changé. Ajout de `PRODUCT.md` et `DESIGN.md` pour documenter le produit et le design system.
- Le barème des tests rapides passe de 130 à 120 points (le total était mal calculé) ; seuils : 90 et 75.
- `README.md` et `GETTING_STARTED.md` : URLs du dépôt, commandes de clonage, état réel du cours, accès aux solutions, versions de Node et de Vite.
- `quete-1.md` : boîte à outils pour lire les approches B et C (factory, paramètre par défaut, propriété raccourcie, classe, spread), étape `takeDamage` ajoutée, grille de la Phase 3 à remplir soi-même, test sur `this` corrigé.
- Branche `solutions-ch1-phase2` : `phase4-create.js` ne plante plus (bonus « voleur »), réponse Q1 alignée sur la quête.
- `GETTING_STARTED.md` : la Quête 1 se fait en JavaScript pur (`node hero.js`) et non plus dans un composant React.
- Les solutions vivent sur des branches (une par chapitre : `solutions-chN-phase2`), documenté dans `STRUCTURE.md` et `README.md`.

### Corrigé
- Quêtes 2 à 4 (relevé en écrivant les corrigés) : tester les bugs un par un (Quêtes 3 et 4), l'erreur sur les props en lecture seule n'existe qu'en développement (Ch 3), le linter ne repère pas toutes les erreurs et peut être oxlint ou ESLint (Ch 4), libertés de la Phase 4 de la Quête 2 précisées (« Légende » à partir du niveau 10, couleur de barre et santé critique), durée de la Quête 3 alignée sur ses phases.
- Relecture des chapitres 4 et 4.5 : expérience de mutation reformulée (l'écran reste figé puis « rattrape »), énigme de l'exo 2 remplacée, exo 6 refait (un hook doit précéder le hook conditionnel), réponses des exos alignées sur `StrictMode`, linter introduit (`npm run lint`), jargon défini sur place, règle de la forme fonction nuancée, atelier `useReducer` complété avec l'action « ajouter », durées de la quête 2 et de la quête 4 alignées sur leurs phases.
- Liens de sommaire cassés dans `GETTING_STARTED.md` et `STRUCTURE.md` (titres avec emoji).
- Plusieurs durées estimées incohérentes entre les chapitres et les quêtes.

## [0.1.0] - 2026-05-19

### Ajouté
- Structure du dépôt (`README.md`, `GETTING_STARTED.md`, `STRUCTURE.md`, `LICENSE`).
- **Chapitre 1 : Le Royaume de JavaScript** : README, quête 1, test rapide, mini-exos.
