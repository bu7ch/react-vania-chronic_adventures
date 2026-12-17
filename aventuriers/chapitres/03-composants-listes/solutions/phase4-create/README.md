# 🏆 Phase 4 Solution — CREATE libre (Défi) : le Tableau des quêtes

> ✋ Ne lis ce dossier qu'**après** avoir construit ton propre tableau. Ceci est **une** solution de référence, pas la seule bonne réponse : si la tienne respecte les contraintes et n'affiche aucun avertissement, elle est valide.

## Les fichiers

| Fichier | Rôle |
|---------|------|
| [`App.jsx`](./App.jsx) | Les données, la préparation des deux listes (filtre, tri, total), la mise en page |
| [`Panel.jsx`](./Panel.jsx) | Un cadre avec un titre. Son contenu arrive par **`children`** |
| [`QuestList.jsx`](./QuestList.jsx) | Reçoit un tableau de quêtes, fait le `.map()`, gère le cas « liste vide » |
| [`QuestCard.jsx`](./QuestCard.jsx) | Une quête : titre, étoiles, mot de difficulté, récompense |
| [`App.css`](./App.css) | Un peu de style, à côté du `src/index.css` du Chapitre 2 (facultatif) |

Pour l'essayer : copie les cinq fichiers dans le dossier `src/` d'un projet Vite (celui de la Quête 2 convient), à la place de `App.jsx`.

Ce qui s'affiche :

```
📋 Le Tableau des quêtes
2 quêtes à accomplir · 1020 pièces d'or à gagner

À accomplir
  Chasser le dragon de la montagne
  ⭐⭐⭐⭐⭐ Mortel · 900 pièces d'or
  💰 Très bien payée
  [Terminer]

  Escorter la caravane
  ⭐⭐ Moyen · 120 pièces d'or
  [Terminer]

Terminées
  Livrer le message au roi
  ⭐ Facile · 40 pièces d'or

  Nettoyer la cave aux rats
  ⭐ Facile · 25 pièces d'or

  Retrouver le chat de l'aubergiste
  ⭐ Facile · 0 pièces d'or
```

## Les contraintes, une par une

| Contrainte | Où |
|------------|-----|
| Au moins trois composants en plus de `App` | `Panel`, `QuestList`, `QuestCard` |
| Au moins un composant avec `children` | `Panel` (le contenu de chaque section) et `QuestCard` (le bouton) |
| Au moins une valeur par défaut | `reward = 0` dans `QuestCard`, `canComplete = false` dans `QuestList` |
| Une `key` correcte partout | `key={quest.id}` sur `<QuestCard>`, l'élément le plus extérieur du `.map()` |
| Chaque composant dans son fichier | Un fichier par composant, avec `export default` |
| Quêtes à accomplir triées par récompense décroissante | `.filter(...).sort((a, b) => b.reward - a.reward)` dans `App` |
| Message si une section est vide | Le `if (quests.length === 0)` de `QuestList` |
| Nombre de quêtes à accomplir en haut | `todoQuests.length` dans le `<header>` |

## Les choix expliqués

**Les données sont préparées dans `App`, avant le `return`.** `App` décide *quoi* afficher (quelles quêtes, dans quel ordre). Les autres composants décident seulement *comment* l'afficher. Résultat : `QuestList` ne sait même pas qu'il existe des quêtes terminées, et on l'utilise deux fois sans rien changer.

**Le tri ne touche pas au tableau d'origine.** `.sort()` modifie le tableau sur lequel on l'appelle (Phase 2, Bug 8). Ici, on l'appelle sur le résultat de `.filter()`, qui est déjà un **nouveau** tableau : `quests` reste intact. Si tu tries sans filtrer avant, copie d'abord : `[...quests].sort(...)`.

**Pourquoi `QuestCard` reçoit des props séparées (`title`, `difficulty`, `reward`) plutôt que l'objet `quest` entier ?** On voit tout de suite, dans la signature, ce que le composant utilise. Et c'est ce qui permet la valeur par défaut `reward = 0`. Passer `quest={quest}` serait aussi correct : c'est le débat de la Phase 3.

**Le bouton passe par `children`.** `QuestCard` ne sait pas qu'il existe un bouton « Terminer » : c'est `QuestList` qui le glisse entre `<QuestCard>` et `</QuestCard>`, et seulement si `canComplete` est vrai. Les quêtes terminées utilisent la même `QuestCard`, sans bouton.

**`canComplete={true}` et pas `canComplete="true"`.** Une valeur qui n'est pas du texte se passe entre accolades. `canComplete && (...)` affiche le bouton si `canComplete` vaut `true`, et rien s'il vaut `false` (sa valeur par défaut).

**La 5e quête n'a pas de `reward`, exprès.** Elle montre la valeur par défaut en action : la fiche affiche « 0 pièces d'or » au lieu d'un blanc. Elle est rangée dans les quêtes **terminées**, et ce n'est pas un hasard.

> ⚠️ **Piège :** la valeur par défaut `reward = 0` n'existe **que dans `QuestCard`**. Dans `App`, une quête sans récompense a toujours `reward` égal à `undefined`. Si cette quête était à accomplir, le tri calculerait `undefined - 120`, ce qui donne `NaN` (« pas un nombre »), et l'ordre deviendrait imprévisible. Le total, lui, vaudrait `NaN`. Retiens que la valeur par défaut d'une prop protège l'**affichage**, pas les calculs faits ailleurs : le plus simple est de donner une `reward` à toutes les quêtes à accomplir.

**Le mot de difficulté est choisi par une fonction avec des `if`.** On ne peut pas écrire de `if` dans le JSX (Chapitre 2), mais on peut en écrire dans une fonction JavaScript normale, appelée avant le `return`. C'est plus lisible qu'une chaîne de ternaires.

**Les libertés choisies :** couleur selon la difficulté (classe `deadly` choisie par un ternaire), mention « 💰 Très bien payée » au-dessus de 500, total des récompenses avec `.reduce()`, accord de « quête » au pluriel.

## Et maintenant, le vrai travail : les réponses

### 1. Que se passe-t-il quand tu cliques ? Que voit-on à l'écran ?

Le message « Quête terminée ! » s'écrit dans la console (F12), une fois par clic. **À l'écran, rien ne change** : la quête reste dans « À accomplir », le compteur ne bouge pas.

Le bouton fonctionne : la fonction passée à `onClick` s'exécute bien. Mais elle se contente d'écrire dans la console, elle ne dit rien à React.

### 2. Avec `quest.done = true`, la valeur change-t-elle ? La quête change-t-elle de section ?

Le code testé, dans `QuestList.jsx` :

```jsx
<button
  onClick={() => {
    quest.done = true;
    console.log(quest.done);
  }}
>
  Terminer
</button>
```

- **Dans la console : oui.** Elle affiche `true`. L'objet de la quête, dans le tableau `quests`, a bien été modifié.
- **À l'écran : non.** La quête reste dans « À accomplir ».

**Pourquoi :** React ne surveille pas tes variables. Il ne redessine un composant que quand **on le lui demande**. Ici, personne ne le lui demande : la donnée a changé en mémoire, mais l'écran affiche toujours le résultat du dernier rendu.

On l'a vérifié : après le clic, si on force React à redessiner `App` (en relançant le rendu à la main), la quête passe enfin dans « Terminées » et le compteur tombe à « 1 quête à accomplir ». La donnée avait donc bien changé. Il manquait seulement le signal « redessine ».

(Un autre détail : `quest.done = true` modifie directement l'objet du tableau. Ça marche ici parce que `quest` vient du tableau, pas des props. Mais modifier une donnée dans son coin, c'est exactement le genre de chose qu'on évite en React : tu verras au Chapitre 4 comment faire proprement.)

### 3. De quoi aurait besoin le composant pour se souvenir qu'une quête a été terminée et redessiner la page ?

Il lui faudrait deux choses à la fois :

1. **Une mémoire** qui appartient au composant et qui survit d'un rendu à l'autre, pour garder la liste des quêtes et leur `done` ;
2. **Une façon de modifier cette mémoire qui prévient React**, pour qu'il rappelle le composant et redessine l'écran avec la nouvelle valeur.

Une variable normale ne fait ni l'un ni l'autre. Ces deux besoins réunis, c'est exactement ce que fournit **`useState`** : une valeur d'état, et une fonction pour la changer qui déclenche un nouveau rendu. Rendez-vous au Chapitre 4.

## Bonus

**Ajouter des quêtes en ne touchant qu'au tableau :** cette solution a déjà une 5e quête (le chat de l'aubergiste). Ajoute deux objets de plus à `quests`, chacun avec un `id` unique et une `reward`. Ils apparaissent dans la bonne section, au bon rang, et le compteur et le total se mettent à jour (« 4 quêtes à accomplir · 1635 pièces d'or à gagner »), sans toucher au JSX. C'est tout l'intérêt d'afficher à partir des données.

```jsx
{ id: 6, title: "Explorer la crypte oubliée", difficulty: 4, reward: 600, done: false },
{ id: 7, title: "Cueillir des herbes pour l'apothicaire", difficulty: 1, reward: 15, done: false },
```

**La difficulté en mot :** c'est la fonction `difficultyLabel` de `QuestCard.jsx` (1 : « Facile », 2 et 3 : « Moyen », 4 et 5 : « Mortel »).
