# 🏆 Phase 4 Solution — CREATE libre (Le Carnet de quêtes)

> ✋ Ne lis ce dossier qu'**après** avoir construit ton propre carnet. C'est **une** solution possible, pas **la** seule : si la tienne respecte les contraintes, elle est juste.

## Pour l'essayer

Garde le `src/index.css` du Chapitre 2, puis copie dans `src/` les sept fichiers de ce dossier (sauf ce `README.md`). `App.css` remplace celui de la Quête 3. Lance `npm run dev`.

Ce code a été exécuté dans un projet Vite neuf (avec `StrictMode`) : `npm run lint` et `npm run build` passent sans erreur ni avertissement, et la console reste vide pendant l'utilisation.

## Les composants

```
App                 ← POSSÈDE l'état (quests, filter) et les fonctions qui le modifient
├── QuestStats      ← affiche les deux compteurs calculés par App
├── QuestForm       ← son PROPRE état local : ce qui est en cours de saisie
├── FilterBar       ← les trois boutons de filtre, le bouton actif en or
└── QuestList       ← la liste déjà filtrée, ou un message si elle est vide
    └── QuestCard   ← une quête : Terminer / Rouvrir, Supprimer
```

| Fichier | Rôle | État ? |
|---------|------|--------|
| [`App.jsx`](./App.jsx) | Les données de départ, l'état, `addQuest`, `toggleQuest`, `removeQuest`, les valeurs calculées | `quests`, `filter` |
| [`QuestForm.jsx`](./QuestForm.jsx) | Le formulaire d'ajout (titre, difficulté, récompense) | `title`, `difficulty`, `rewardText` |
| [`FilterBar.jsx`](./FilterBar.jsx) | « Toutes », « À accomplir », « Terminées » | aucun |
| [`QuestList.jsx`](./QuestList.jsx) | Le `.map()` des cartes, le message de liste vide | aucun |
| [`QuestCard.jsx`](./QuestCard.jsx) | Une carte de quête | aucun |
| [`QuestStats.jsx`](./QuestStats.jsx) | « 2 quêtes à accomplir. 💰 40 pièces d'or déjà gagnées. » | aucun |
| [`App.css`](./App.css) | La mise en page (rien à comprendre) | |

## Les choix, et pourquoi

**Où vit l'état ?** On applique la règle du Chapitre 4 : *le plus petit composant qui est parent de tous ceux qui en ont besoin*.

- `quests` sert au formulaire (doublons), à la liste, aux cartes (terminer, supprimer) et aux compteurs : il vit dans **`App`**.
- `filter` sert à `FilterBar` (montrer le bouton actif) **et** au calcul de la liste affichée : deux frères en ont besoin, il vit aussi dans **`App`**.
- Le texte en cours de saisie n'intéresse que le formulaire : il reste **local à `QuestForm`**. Seule la quête validée remonte, via `onAdd`.

Ces justifications sont aussi écrites en commentaire en haut de `App` et de `QuestForm`, comme le demande la consigne.

**Aucune modification en place.** Les trois recettes du chapitre, rien d'autre : `[...current, newQuest]` pour ajouter, `.filter(...)` pour supprimer, `.map(...)` avec `{ ...quest, done: !quest.done }` pour terminer ou rouvrir. Chaque fois avec la forme fonction `setQuests((current) => ...)`, puisque le nouvel état dépend de l'ancien.

**Aucun état dérivé.** Le nombre de quêtes restantes, l'or gagné, la liste filtrée et le message de félicitations sont **calculés à chaque rendu** dans `App`. L'or gagné utilise `.reduce()`, vu dans les libertés de la Quête 3 : `quests.filter((quest) => quest.done).reduce((total, quest) => total + quest.reward, 0)`.

**Des `key` partout.** `key={quest.id}` sur les cartes, `key={option.value}` sur les filtres, `key={level}` sur les `<option>` de difficulté. Jamais l'indice. Les nouveaux `id` se calculent avec `Math.max(0, ...ids) + 1` : même après avoir tout supprimé, on repart à 1 sans doublon.

**Le piège `Number("")`.** `event.target.value` est **toujours du texte**. Pour la difficulté (une liste déroulante, jamais vide), on convertit tout de suite : `setDifficulty(Number(event.target.value))`. Pour la récompense, on garde le **texte** dans l'état (`rewardText`) et on ne convertit qu'au moment de valider. Pourquoi ? Parce que `Number("")` vaut `0` : si on convertissait à chaque frappe, un champ vidé deviendrait une récompense de 0, et on ne pourrait plus distinguer « 0 » de « rien du tout ». La règle de validation :

```jsx
const reward = Number(rewardText);
const isRewardValid = rewardText.trim() !== "" && reward >= 0;
```

Un champ vide est refusé ; un `0` tapé exprès est accepté (une quête bénévole, ça existe) ; un nombre négatif est refusé.

**Un bouton désactivé plutôt qu'un message d'erreur.** `canSubmit` est encore une valeur **calculée** : le bouton « Ajouter » est `disabled` tant que le titre est vide, que la récompense est invalide ou que le titre existe déjà. Pas besoin d'un état `error` à synchroniser. Un bouton d'envoi désactivé bloque aussi l'envoi par la touche Entrée. Le `if (!canSubmit) return;` dans `handleSubmit` n'est qu'une double sécurité : si un jour tu retires le `disabled`, le formulaire reste protégé.

## Bonus (marqué `⭐ BONUS` dans le code)

**1. Pas de titre en double, sans tenir compte des majuscules.** `App` passe à `QuestForm` la liste des titres existants. Le formulaire compare en minuscules (`toLowerCase()` renvoie le texte tout en minuscules, comme `trim()` renvoie le texte sans espaces autour) :

```jsx
const isDuplicate =
  existingTitles.filter(
    (existing) => existing.toLowerCase() === cleanTitle.toLowerCase()
  ).length > 0;
```

« ESCORTER la caravane » est donc refusé, avec un message qui explique pourquoi le bouton est grisé.

**2. Félicitations quand tout est terminé.** Une valeur dérivée de plus, dans `App` :

```jsx
const allDone = quests.length > 0 && remainingCount === 0;
```

On exige au moins une quête : un carnet vide n'a rien d'un exploit.

Libertés prises au passage : les étoiles (`"⭐".repeat(difficulty)`), un halo sur les difficultés 4 et 5, et un message vide différent pour chaque filtre.

---

## Les 4 questions de relecture

### 1. Recharge la page (F5). Qu'arrive-t-il aux quêtes ajoutées ?

### Réponse

**Elles disparaissent**, et les quêtes terminées redeviennent comme au départ. L'état vit **dans la mémoire de React**, pour la page ouverte. Recharger la page relance tout le programme depuis zéro : `useState(initialQuests)` repart des données de départ. Pour garder les quêtes, il faudrait les **enregistrer ailleurs** (dans le navigateur ou sur un serveur) et les relire au démarrage. C'est un « effet de bord », que tu verras avec `useEffect`.

### 2. Combien de composants traverse la fonction qui termine une quête ?

### Réponse

Dans cette solution, **deux** composants entre `App` et le bouton : `App` donne `toggleQuest` à **`QuestList`** (prop `onToggle`), qui en fait `() => onToggle(quest.id)` pour **`QuestCard`**, qui la donne au `<button>`.

Avec 3 niveaux de plus, il faudrait ajouter la prop `onToggle` à **chaque** composant intermédiaire, même à ceux qui ne s'en servent pas et ne font que la passer plus bas. C'est fastidieux, facile à casser lors d'un renommage, et ça encombre des composants qui n'ont rien demandé. On appelle ça le *prop drilling* (« forer » à travers les props). Les patterns avancés de la suite du cours répondent à ce problème.

### 3. As-tu des `setX(valeur)` là où il faudrait `setX((current) => ...)` ?

### Réponse

Non. Les trois fonctions qui modifient `quests` utilisent la forme fonction, car le nouveau tableau dépend de l'ancien. Les `setX(valeur)` qui restent sont sûrs, car la nouvelle valeur **ne dépend pas** de l'ancienne :

- `setFilter` reçoit `"all"`, `"todo"` ou `"done"`, choisi par le bouton ;
- `setTitle(event.target.value)` et `setRewardText(...)` recopient ce que l'utilisateur a tapé ;
- `setTitle("")`, `setDifficulty(1)`, `setRewardText("")` vident le formulaire.

**Comment le savoir ?** Pose-toi la question : « est-ce que je lis l'**ancien** état pour calculer le nouveau ? » Si oui (`count + 1`, `quests.map(...)`, `!quest.done`), et que l'appel peut être répété ou retardé, la forme fonction s'impose. Si la valeur vient d'ailleurs (un clic, une frappe, une constante), une valeur directe suffit.

### 4. Et si « Terminer » s'appliquait une seconde plus tard ?

### Réponse

**Avec cette solution, oui, on peut avoir confiance**, parce que `toggleQuest` utilise la forme fonction. Imagine :

```jsx
function toggleQuest(id) {
  setTimeout(() => {
    setQuests((current) =>
      current.map((quest) => (quest.id === id ? { ...quest, done: !quest.done } : quest))
    );
  }, 1000);
}
```

Si tu cliques très vite sur « Terminer » pour trois quêtes, chaque minuteur reçoit `current`, la liste **la plus à jour** au moment où il s'exécute : les trois quêtes finissent terminées.

Avec `setQuests(quests.map(...))` à la place, chaque minuteur utiliserait la photo `quests` prise **au moment du clic**, c'est-à-dire la même liste de départ pour les trois. Chacun écraserait le travail du précédent : à la fin, **seule la dernière quête cliquée** serait terminée. Nous l'avons vérifié en exécutant les deux versions. C'est le sujet du Chapitre 4.5.
