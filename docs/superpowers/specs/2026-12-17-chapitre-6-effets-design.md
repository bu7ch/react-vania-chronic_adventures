# Chapitre 6 : les effets et `useEffect` (design)

**Date :** 2026-12-17
**Cours :** « React.js pour les aventuriers » (`aventuriers/`), en français, tutoiement, métaphore RPG.

## Intention

Le chapitre 6 est le suivant de la feuille de route (« `useEffect` et effets de bord »). Il répond à la question laissée ouverte par les Quêtes 4 et 5 et par la fin du Chapitre 5 : « recharge la page : toutes tes quêtes ajoutées disparaissent ». Le Chapitre 4.5 a posé que le rendu doit être **pur** ; ce chapitre montre **où** mettre ce qui ne l'est pas.

Après ce chapitre, l'auteur prévoit une passe sur l'UI avant les chapitres 7 et suivants (la feuille de route sera mise à jour en ce sens).

## Objectifs

L'apprenant sait :

1. Dire ce qu'est un **effet de bord** et pourquoi il n'a pas sa place dans le rendu (lien avec le rendu pur du 4.5).
2. Écrire un `useEffect` et savoir **quand** il s'exécute (après l'affichage, après chaque rendu concerné).
3. Choisir le **tableau de dépendances** : sans tableau, `[]`, `[a, b]` ; reconnaître une dépendance oubliée et la boucle infinie.
4. Écrire un **nettoyage** (*cleanup*) quand l'effet installe quelque chose (minuteur, écouteur) ; comprendre pourquoi `StrictMode` monte, démonte et remonte le composant en développement, et ce que ça révèle.
5. **Sauvegarder** l'état dans `localStorage` avec un effet, et le **relire** au démarrage sans effet, avec l'initialisation paresseuse `useState(() => ...)`.
6. Savoir **quand ne pas** utiliser d'effet : valeur calculable (état dérivé), réaction à un clic (gestionnaire d'événement), copie d'une prop dans l'état.

## Non-objectifs

`fetch` et l'asynchrone (`async`/`await`, requêtes qui se croisent), `useLayoutEffect`, `useInsertionEffect`, hooks personnalisés à effets (au-delà d'une mention), bibliothèques de données (React Query…), `useMemo` / `useCallback`, `useRef` (sauf s'il devient indispensable : à éviter), Server Components.

## Anti-objectifs

- L'apprenant ressort avec le réflexe « un effet pour tout » (synchroniser un état sur un autre, réagir à un clic dans un effet). La section « quand ne pas l'utiliser » et la Phase 3 doivent peser autant que la syntaxe.
- Le double appel de `StrictMode` présenté comme un bug à contourner : c'est un révélateur de nettoyage manquant.
- Du code publié qui n'a pas tourné.

## Contraintes

- Mêmes contraintes de format, de style et de vérification qu'au Chapitre 5 (`docs/superpowers/specs/2026-12-17-chapitre-5-contexte-design.md`, section Contraintes) : README numéroté avec « Sans métaphore », résumé, plan d'attaque, prochaines étapes ; quête en 4 phases avec durées dont la somme fait la durée annoncée ; test rapide 6 questions + bonus sur 120, seuils 90 et 75 ; corrigés sur la branche `solutions-ch6-phase2` ; tout code publié exécuté dans un projet Vite React récent sous `StrictMode`, lint (oxlint) et build sans message ; démo au thème « console arcanique » ; pas de tiret cadratin dans le corps du texte.
- Notions autorisées : chapitres 1 à 5 + ce chapitre.
- `localStorage` et `JSON.stringify` / `JSON.parse` sont nouveaux : les définir sur place. Prévoir le cas d'une donnée absente ou illisible (première visite, JSON corrompu).
- Le linter récent peut signaler un `setState` appelé directement dans le corps d'un effet : le code publié doit être propre, et si le chapitre montre ce piège, il l'explique.

## Approches considérées

- **Retenue : la méthode du Chapitre 5.** Fil rouge = le Carnet de quêtes à contexte du Chapitre 5 ; deux projets d'exemple sur `main` (départ et arrivée) ; README, quête, test, corrigés.
- Un projet neuf (horloge, minuteur de combat) : casse le fil rouge et la question « recharge la page » qui attend sa réponse depuis deux quêtes.
- Partir du code de l'apprenant : pas de code commun à citer.

## Ce qui est décidé (par l'auteur)

- Pas de `fetch` dans ce chapitre.
- Titre « Chapitre 6 : Les effets, la mémoire du royaume », dossier `chapitres/06-effets/`.
- Projets : `projets-exemples/carnet-oublieux/` (copie du `carnet-contexte/` du Chapitre 5, qui perd tout au rechargement) et `projets-exemples/carnet-memoire/` (lit `localStorage` au démarrage avec `useState(() => ...)`, l'écrit dans un effet à chaque changement ; c'est aussi la démo).
- Exemple de nettoyage : une horloge de taverne (minuteur) ou un raccourci clavier (écouteur) ; double passage de `StrictMode` observé.
- README en 7 sections : 1 le constat (le Carnet oublie), 2 le rendu reste pur, 3 `useEffect` et son moment, 4 les dépendances, 5 le nettoyage et `StrictMode`, 6 quand ne pas utiliser d'effet, 7 assembler.
- Quête 6 : Phase 1 rendre le Carnet persistant ; Phase 2 huit effets fautifs (boucle infinie, dépendance oubliée, nettoyage manquant, effet inutile…) ; Phase 3 grilles « effet ou pas effet ? » ; Phase 4 par exemple un minuteur de quête ou la sauvegarde du filtre et de l'aventurier actif.
- Test rapide, puis corrigés sur `solutions-ch6-phase2`.
- Même processus qu'au Chapitre 5 : étapes rédigées par des agents, relues, vérifiées par des tests ; relecture finale ; PR mergée seulement avec l'accord de l'auteur ; corrigés ensuite.

## Calls du rédacteur (corrigeables)

- **Exemple de nettoyage retenu : l'horloge de taverne** (`TavernClock`, `setInterval` / `clearInterval`, affichée dans l'en-tête de `carnet-memoire`). Le raccourci clavier (`addEventListener` / `removeEventListener`) apparaît en Phase 2 ou en Phase 4 pour varier.
- **Clé de stockage** : `"react-vania:quests"` (préfixe pour ne pas entrer en collision avec d'autres sites en `localhost`).
- **Lecture robuste** : une fonction `loadQuests()` (dans `QuestsProvider.jsx` ou un petit fichier `storage.js`) qui renvoie les quêtes de départ si rien n'est stocké ou si le JSON est illisible (`try` / `catch` défini sur place).
- **Phase 4** : un minuteur par quête (« quête chronométrée » : temps restant qui défile, la quête échoue à 0, arrêt propre quand on la termine ou la supprime), avec en bonus la sauvegarde du filtre et de l'aventurier actif. Questions de relecture qui préparent la passe UI et le chapitre suivant.
- **Mises à jour de `main`** : CHANGELOG, ROADMAP (Ch 6 disponible, puis « passe UI » avant les Ch 7+), README, STRUCTURE (`06-useeffect-sideeffects/` → `06-effets/`), GETTING_STARTED si besoin, liens du Chapitre 5 (« Prochaines étapes », test rapide, quête), `index.md` racine.

## Précisions issues de la relecture (calls du rédacteur)

- **Départ de la Phase 1** : comme au Chapitre 5, l'apprenant part de `carnet-oublieux/` (code commun citable), avec l'avertissement « finis la Quête 5 avant d'ouvrir `projets-exemples/` » ; `carnet-memoire/` est la réponse de la Phase 1, à ne regarder qu'après.
- **`loadQuests()`** vit dans `QuestsProvider.jsx` (un seul fichier touché par la persistance, rien de nouveau à importer).
- **Lecture robuste** : si la clé est absente, si `JSON.parse` échoue ou si la valeur lue n'est pas un tableau, on repart des quêtes de départ. Pas de migration de schéma.
- **Phase 4, quête chronométrée, sans toucher au schéma des quêtes** : un « défi chronométré » se lance sur une quête depuis sa carte ; le temps restant est un état d'interface, **non sauvegardé** ; à 0, un message d'échec s'affiche (pas de nouveau statut stocké) ; le minuteur s'arrête proprement si la quête est terminée, supprimée ou le défi abandonné. Bonus : sauvegarder aussi le filtre et l'aventurier actif (sous leurs propres clés).
- **Phase 2** : chaque extrait a un symptôme observable (affichage, console, compteur d'appels, avertissement du linter), vérifié par un test jetable sous `StrictMode`, comme au Chapitre 5.
- **Versions** : celles du banc d'essai du Chapitre 5 (gabarit `npm create vite@latest -- --template react` actuel : React 19, Vite 8, oxlint).
- **Liens du Chapitre 5 et `index.md`** : mis à jour sur la même branche que le Chapitre 6, donc publiés ensemble au merge.

## Laissé au rédacteur

Les textes, la métaphore filée (la mémoire du royaume : chroniqueur, registre…), les extraits précis de la Phase 2, les questions du test, le CSS de la démo dans le cadre du thème, les tests jetables.
