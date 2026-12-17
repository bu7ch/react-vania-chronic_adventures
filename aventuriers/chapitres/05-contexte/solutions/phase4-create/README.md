# 🏆 Phase 4 Solution : CREATE libre (L'aventurier actif)

> ✋ Ne lis ce dossier qu'**après** avoir ajouté ton propre aventurier actif. C'est **une** solution possible, pas **la** seule : si la tienne respecte les contraintes, elle est juste.

## Pour l'essayer

Garde le `src/index.css` du Chapitre 2, puis copie dans `src/` les douze fichiers de ce dossier (sauf ce `README.md`). Ils remplacent ceux de ta Phase 1. Supprime aussi les `BugN.jsx` de la Phase 2 s'il en reste. Lance `npm run dev`.

Ce code a été exécuté dans un projet Vite neuf (avec `StrictMode`) : `npm run lint` et `npm run build` passent sans erreur ni avertissement, et la console reste vide pendant l'utilisation.

## Ce qui change par rapport au Carnet de la Phase 1

Le point de départ est le Carnet sans prop drilling ([`carnet-contexte/`](../../projets-exemples/carnet-contexte/)). Six de ses fichiers n'ont **pas bougé** : `QuestsContext.js`, `DisplayContext.jsx`, `QuestForm.jsx`, `FilterBar.jsx`, `QuestBoard.jsx` et `QuestColumn.jsx`.

| Fichier | Ce qui change |
|---------|---------------|
| [`AdventurerContext.js`](./AdventurerContext.js) | **Nouveau.** Le canal de l'aventurier actif, sa justification en commentaire, et le hook `useAdventurer()` |
| [`App.jsx`](./App.jsx) | `Carnet` retient l'aventurier actif, affiche la liste déroulante et le compte, et pose le Provider. ⭐ BONUS : le message de repos et le panneau « Vu par Gandalf » |
| [`QuestsProvider.jsx`](./QuestsProvider.jsx) | Les quêtes ont un `assignee` ; une quatrième fonction, `assignQuest` ; une quête ajoutée est libre |
| [`QuestCard.jsx`](./QuestCard.jsx) | Affiche « 🛡️ Nom » ou « Libre », et donne `assignee` à `QuestActions` |
| [`QuestActions.jsx`](./QuestActions.jsx) | Lit l'aventurier actif avec `useAdventurer()` ; le bouton « Prendre » / « Rendre » |
| [`App.css`](./App.css) | ⭐ BONUS : un peu d'espace pour le panneau de Gandalf (rien à comprendre) |

```
App                       ← pose QuestsProvider
└── Carnet                ← lit useQuests() ; ÉTAT activeAdventurer ; pose AdventurerContext
    ├── <header>          ← la liste déroulante et « Aragorn : 1 quête à accomplir »
    ├── QuestForm
    ├── FilterBar
    ├── QuestBoard        ← un simple cadre (composition)
    │   └── QuestColumn
    │       └── QuestCard
    │           └── QuestActions   ← lit useAdventurer() et useQuests()
    └── ⭐ un second AdventurerContext (value="Gandalf")
        └── QuestColumn « Vu par Gandalf »
```

## Les choix, et pourquoi

**Contexte, composition ou prop ? Chaque donnée a son outil.**

- **L'aventurier actif : un contexte.** Il est choisi dans l'en-tête de `Carnet` et lu par `QuestActions`, trois niveaux plus bas. En prop, il traverserait `QuestColumn` et `QuestCard`, qui n'en font rien. La composition ne suffit pas sans tout déplacer : c'est `QuestColumn` qui fabrique les cartes dans son `.map()`. La justification est écrite juste au-dessus du `createContext`, comme le demande la consigne :

```jsx
// Pourquoi un contexte, et pas une prop ?
// Qui le lit ? QuestActions, pour le bouton « Prendre » / « Rendre ».
// À quelle distance ? Il est choisi dans l'en-tête de Carnet, trois niveaux plus haut.
// En prop, il traverserait QuestColumn et QuestCard, qui n'en font rien : du prop drilling.
// La composition ne suffit pas sans tout déplacer : QuestColumn fabrique les cartes dans
// son .map(), et chaque QuestCard fabrique ses QuestActions. Pour s'en passer, Carnet
// devrait fabriquer lui-même chaque carte et ses boutons.
// Valeur par défaut `null` : il n'y a pas d'aventurier actif « raisonnable » sans Provider,
// et `null` permet à useAdventurer() de signaler l'oubli.
export const AdventurerContext = createContext(null);
```

- **La fonction d'attribution : dans le contexte qui existe déjà.** `assignQuest` modifie les quêtes : elle rejoint `toggleQuest` et `removeQuest` dans `QuestsProvider`, et `QuestActions` la lit avec `useQuests()`. Pas besoin d'un troisième contexte.
- **Le nom sur la carte : une prop.** `assignee` fait partie de la quête de **cette** carte. `QuestCard` l'affiche, puis le donne à `QuestActions`, son enfant direct : un seul niveau, et `QuestCard` s'en sert lui-même. Ce n'est pas du prop drilling.
- **Les colonnes : toujours la composition.** `Carnet` écrit les `QuestColumn` dans `QuestBoard`, qui ne fait qu'afficher ses `children`.
- **Le compte de l'en-tête : une valeur dérivée.** `Carnet` a l'état sous la main : il calcule le compte directement, sans lire le contexte.

```jsx
  const myTodo = todo.filter((quest) => quest.assignee === activeAdventurer).length;
```

**Où vit l'état, où est le Provider ?** Le piège annoncé par la consigne. La liste déroulante est dans l'en-tête de `Carnet` : l'état `activeAdventurer` vit donc dans `Carnet`. `Carnet` pose `<AdventurerContext value={activeAdventurer}>` autour de tout son JSX. `QuestActions` est dedans : il lit. `Carnet`, lui, ne lit **pas** son propre Provider (il en serait incapable, il est au-dessus) : il n'en a pas besoin, il a l'état.

**La valeur par défaut est `null`, exprès.** Sans Provider, il n'y a pas d'aventurier actif raisonnable. Avec `"Aragorn"` par défaut, un Provider oublié passerait inaperçu, comme au Bug 4. Avec `null`, `useAdventurer()` le signale :

```jsx
export function useAdventurer() {
  const value = useContext(AdventurerContext);
  if (value === null) {
    throw new Error("useAdventurer() doit être utilisé à l'intérieur de <AdventurerContext>.");
  }
  return value;
}
```

**Aucune modification en place.** `assignQuest` suit la même recette que `toggleQuest` : `.map(...)`, un nouvel objet pour la quête visée, et la forme fonction.

```jsx
  function assignQuest(id, adventurer) {
    setQuests((current) =>
      current.map((quest) => (quest.id === id ? { ...quest, assignee: adventurer } : quest))
    );
  }
```

`QuestActions` décide du bouton selon que la quête est déjà à l'aventurier actif. « Rendre » donne `null` : la quête redevient libre.

```jsx
      <button type="button" onClick={() => assignQuest(questId, isMine ? null : activeAdventurer)}>
        {isMine ? "Rendre" : "Prendre"}
      </button>
```

## Bonus (marqué `⭐ BONUS` dans le code)

**1. « Vu par Gandalf ».** Sous le tableau, un bouton ouvre un panneau qui montre la colonne « À accomplir » telle que la verrait Gandalf. C'est un **second** Provider du même contexte, autour de ce panneau seulement. Le plus proche gagne : dans le panneau, `QuestActions` entend `"Gandalf"`, quel que soit l'aventurier actif. « Prendre » y attribue donc la quête à Gandalf. Et `QuestColumn` est réutilisé tel quel : il ne sait même pas qu'il est dans un autre Provider.

```jsx
          <AdventurerContext value="Gandalf">
            <div className="gandalf-view">
              <QuestColumn
                title="Vu par Gandalf"
                quests={todo}
                emptyMessage="Rien à accomplir, même pour Gandalf."
              />
            </div>
          </AdventurerContext>
```

Le bouton et le panneau fermé au départ sont une **liberté** : la consigne demande seulement un panneau. Sans eux, chaque quête à accomplir apparaîtrait deux fois dès le chargement, ce qui serait déroutant. Le panneau ouvert ou fermé est un état, `showGandalfView`, car rien ne permet de le calculer.

**2. Le repos à la taverne.** Quand l'aventurier actif n'a rien à faire, l'en-tête dit autre chose que « 0 quête » :

```jsx
            {myTodo === 0
              ? `${activeAdventurer} se repose à la taverne`
              : `${activeAdventurer} : ${myTodo} ${myTodo > 1 ? "quêtes" : "quête"} à accomplir`}
```

L'exigence 2 reste respectée : à partir d'une quête, la ligne « Aragorn : 1 quête à accomplir » s'affiche comme demandé. Le message de repos ne la remplace qu'à 0.

Au départ, Gandalf et Legolas se reposent : la seule quête de Gandalf est terminée, et Legolas n'en a aucune.

---

## Les 4 questions de relecture

### 1. Recharge la page (F5). L'aventurier actif et les attributions survivent-ils ?

### Réponse

**Non.** Après F5, l'aventurier actif revient à Aragorn, et les attributions reviennent aux données de départ. L'état vit **dans la mémoire de React**, pour la page ouverte. Recharger relance tout depuis zéro : `useState("Aragorn")` et `useState(initialQuests)` repartent de leur valeur de départ. Le contexte n'y change rien : il **transporte**, il ne retient rien (Chapitre 5, section 4, Règle 3).

Pour qu'ils survivent, il faudrait les **ranger dans le navigateur**, et les y écrire **à chaque changement** : à chaque nouveau choix dans la liste déroulante, à chaque « Prendre » ou « Rendre ». Puis les relire au démarrage. Écrire hors de React après un rendu, c'est un **effet de bord** : c'est le sujet du Chapitre 6 et de `useEffect`.

### 2. Combien de fichiers pour faire arriver l'aventurier actif jusqu'à `QuestActions` ?

### Réponse

**Trois** dans cette solution : `AdventurerContext.js` (créé), `App.jsx` (l'état, la liste déroulante et le Provider dans `Carnet`) et `QuestActions.jsx` (la lecture). `QuestBoard` et `QuestColumn` n'ont pas bougé. `QuestCard` a changé, mais pour afficher le nom de **sa** quête (exigence 3), pas pour transmettre l'aventurier actif.

Dans le Carnet de départ, il en aurait fallu **cinq** : `App`, `QuestBoard`, `QuestColumn`, `QuestCard` et `QuestActions`. Trois d'entre eux (`QuestBoard`, `QuestColumn`, `QuestCard`) auraient reçu l'aventurier actif **et** une fonction `onAssign` uniquement pour les passer plus bas, à côté des `onToggle` et `onRemove` qu'ils portaient déjà.

### 3. Où as-tu placé le Provider ? Pourquoi pas plus haut, ni plus bas ?

### Réponse

Dans **`Carnet`**, autour de tout son JSX.

- **Pas plus haut**, dans `App` : le Provider doit être là où se trouve la valeur. L'état vit dans `Carnet`, parce que c'est son en-tête qui affiche la liste déroulante. Pour poser le Provider dans `App`, il faudrait y remonter l'état, par exemple dans un composant `AdventurerProvider` sur le modèle de `QuestsProvider`. Puis `Carnet` devrait **lire** le contexte pour afficher la liste déroulante et le compte. C'est possible, mais rien ne l'exige ici.
- **Pas plus bas**, au-dessous de `QuestActions` : impossible, le lecteur doit être **à l'intérieur** de son Provider. Autour de `QuestBoard` seulement, ça marcherait aussi. Envelopper tout le JSX de `Carnet` est plus simple, et un futur lecteur dans l'en-tête ou le formulaire l'entendrait sans rien déplacer.

### 4. Quand tu changes d'aventurier actif, qui se redessine ?

### Réponse

**Tout le Carnet.** L'état `activeAdventurer` vit dans `Carnet` : le changer redessine `Carnet`, qui rappelle les composants qu'il écrit (`QuestForm`, `FilterBar`, `QuestBoard`, `QuestColumn`), et chacun rappelle les siens (`QuestCard`, `QuestActions`). `QuestActions` se serait donc redessiné même sans contexte. Ici, le contexte n'économise aucun rendu : il économise des **props**, celles que `QuestColumn` et `QuestCard` auraient dû porter.

Un seul composant lit `AdventurerContext` : `QuestActions`, à trois niveaux. Aucune lecture superflue. Le compte de l'en-tête, lui, est calculé par `Carnet` à partir de son état, sans contexte. Si tu avais créé un petit composant `AdventurerStatus` juste sous `Carnet` pour afficher ce compte, une **prop** aurait suffi : un seul niveau, comme pour le filtre et `FilterBar`.
