# Chapitre 5 : Le contexte, la voix du royaume

À la fin de la Quête 4, une question de relecture t'a demandé combien de composants la fonction « Terminer » traverse avant d'atteindre son bouton, et ce qui se passerait avec trois niveaux de plus. Ce chapitre répond à cette question. Tu vas apprendre à **reconnaître** le code qui fait passer une donnée de main en main, à le **simplifier** d'abord avec ce que tu sais déjà (la composition), puis, quand ça ne suffit plus, à faire parler un **héraut** : le **contexte**, qui porte un message à tout le royaume sans passer par chaque village.

**Durée :** 2 h de lecture et de pratique, puis la quête (4-5 h).
**Prérequis :** le [Chapitre 4](../04-etat/README.md) (état, remonter l'état, fonctions passées en props), la Quête 4 terminée, et le [Chapitre 4.5](../04-5-forge-reactomancien/README.md) (un parent qui se redessine rappelle ses enfants).

> ⚠️ **Finis la Quête 4 avant d'ouvrir `projets-exemples/`.** Le Carnet de quêtes de ce chapitre ressemble beaucoup à ce que tu as construit en Phase 4. Si tu le lis avant d'avoir écrit le tien, tu te prives de l'exercice. Ce chapitre cite ce code dès la section 1 : même règle, finis la quête avant de continuer.

---

## 1. Le constat : des props qui ne font que passer

Le dossier [`projets-exemples/carnet-depart/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/05-contexte/projets-exemples/carnet-depart) contient un Carnet de quêtes qui fonctionne : ajouter, terminer, rouvrir, supprimer, filtrer. Son état vit dans `App`, comme tu l'as appris au Chapitre 4. Voici son arbre de composants :

```
App                 ← possède l'état (quests) et les fonctions toggleQuest, removeQuest
 ├─ QuestForm
 ├─ FilterBar
 └─ QuestBoard      ← reçoit onToggle, onRemove... pour les donner plus bas
     └─ QuestColumn ← reçoit onToggle, onRemove... pour les donner plus bas
         └─ QuestCard  ← reçoit onToggle, onRemove... pour les donner plus bas
             └─ QuestActions ← le SEUL qui s'en sert
```

Suis `onToggle` à la trace. Il part d'`App` :

```jsx
// carnet-depart/App.jsx
      <QuestBoard quests={quests} filter={filter} onToggle={toggleQuest} onRemove={removeQuest} />
```

Il traverse `QuestBoard`, qui ne s'en sert pas :

```jsx
// carnet-depart/QuestBoard.jsx
function QuestBoard({ quests, filter, onToggle, onRemove }) {
  // ...
        <QuestColumn
          title="À accomplir"
          quests={todo}
          emptyMessage="Aucune quête à accomplir. Le royaume est en paix !"
          onToggle={onToggle} // 📦 Je ne fais que transmettre onToggle et onRemove
          onRemove={onRemove}
        />
```

Puis `QuestColumn`, qui ne s'en sert pas non plus :

```jsx
// carnet-depart/QuestColumn.jsx
function QuestColumn({ title, quests, emptyMessage, onToggle, onRemove }) {
  // ...
          <QuestCard
            key={quest.id}
            quest={quest}
            onToggle={onToggle} // 📦 Je ne fais que transmettre onToggle et onRemove
            onRemove={onRemove}
          />
```

Puis `QuestCard`, toujours pas :

```jsx
// carnet-depart/QuestCard.jsx
function QuestCard({ quest, onToggle, onRemove }) {
  // ...
      <QuestActions
        questId={quest.id}
        done={quest.done}
        onToggle={onToggle} // 📦 Je ne fais que transmettre onToggle et onRemove
        onRemove={onRemove}
      />
```

Et enfin, quatre étages plus bas, quelqu'un s'en sert :

```jsx
// carnet-depart/QuestActions.jsx
// Le seul composant qui APPELLE vraiment `onToggle` et `onRemove`.
function QuestActions({ questId, done, onToggle, onRemove }) {
  return (
    <div className="actions">
      <button type="button" onClick={() => onToggle(questId)}>
        {done ? "Rouvrir" : "Terminer"}
      </button>
      <button type="button" onClick={() => onRemove(questId)}>
        Supprimer
      </button>
    </div>
  );
}
```

Ce motif a un nom : le **prop drilling** (littéralement « forer avec des props »). C'est quand une prop traverse des composants qui ne s'en servent pas, uniquement pour atteindre un descendant lointain. Comme un message royal passé de main en main, de village en village : chaque messager doit le porter sans l'ouvrir.

Réponse à la question de la Quête 4, pour ce Carnet : `toggleQuest` traverse **trois** composants intermédiaires (`QuestBoard`, `QuestColumn`, `QuestCard`) avant d'arriver à `QuestActions`. Avec trois niveaux de plus, il en traverserait six.

### Ce que ça coûte

Le code marche. Le problème n'est pas un bug, c'est le prix de chaque changement :

- **Des composants encombrés.** `QuestColumn` annonce cinq props, dont deux qui ne la concernent pas. En lisant sa signature, tu ne sais plus ce dont elle a vraiment besoin.
- **Des renommages en cascade.** Renomme `onRemove` en `onAbandon` : tu modifies cinq fichiers, alors qu'un seul bouton est concerné.
- **Une nouvelle action, cinq fichiers.** Ajoute un bouton « Doubler la récompense » dans `QuestActions` : il faut créer la fonction dans `App`, puis l'ajouter à la liste des props de chaque intermédiaire.
- **Des composants difficiles à déplacer.** Veux-tu un bouton « Supprimer » ailleurs, dans l'en-tête par exemple ? Il faut retracer un nouveau chemin de props jusqu'à lui.

Attention à ne pas en tirer une mauvaise leçon : **passer une prop sur un ou deux niveaux est normal et sain.** C'est le fonctionnement de base de React. Le prop drilling devient un problème quand la chaîne s'allonge et que les intermédiaires n'ont rien à voir avec ce qu'ils transportent.

---

## 2. Premier remède : la composition

Avant de chercher un outil nouveau, regarde ce que tu sais déjà faire. Au Chapitre 3, tu as vu la prop `children` : tout ce que tu écris entre les balises d'un composant. Elle permet la **composition** : au lieu de donner des **données** à un composant pour qu'il fabrique ses enfants, tu fabriques les enfants toi-même et tu les lui donnes **tout faits**.

### Étape 1 : `QuestBoard` reçoit ses colonnes toutes faites

Pourquoi `QuestBoard` reçoit-il `onToggle` et `onRemove` ? Parce que c'est lui qui fabrique les colonnes. Si `App` les fabrique à sa place, `QuestBoard` n'a plus rien à transmettre. `App` calcule les deux listes (des valeurs dérivées, comme au Chapitre 4) et glisse les colonnes entre les balises de `QuestBoard` :

```jsx
const todo = quests.filter((quest) => !quest.done);
const done = quests.filter((quest) => quest.done);
// ...
  <QuestBoard>
    {filter !== "done" && (
      <QuestColumn
        title="À accomplir"
        quests={todo}
        emptyMessage="Aucune quête à accomplir. Le royaume est en paix !"
        onToggle={toggleQuest}
        onRemove={removeQuest}
      />
    )}
    {filter !== "todo" && (
      <QuestColumn
        title="Terminées"
        quests={done}
        emptyMessage="Aucune quête terminée pour l'instant."
        onToggle={toggleQuest}
        onRemove={removeQuest}
      />
    )}
  </QuestBoard>
```

`QuestBoard` devient un simple cadre. C'est d'ailleurs sa version finale, dans le projet d'arrivée :

```jsx
// carnet-contexte/QuestBoard.jsx
// 🧩 Un simple cadre : il affiche ce qu'on glisse dedans (`children`).
// Plus de quests, plus de fonctions : rien à transmettre, donc rien à traverser.
function QuestBoard({ children }) {
  return <div className="board">{children}</div>;
}
```

### Étape 2 : `QuestCard` reçoit ses boutons tout faits

`children` n'est pas la seule possibilité : **n'importe quelle prop peut contenir un élément JSX**. `QuestCard` peut recevoir ses boutons dans une prop `actions`, et les afficher sans savoir ce qu'ils font :

```jsx
function QuestCard({ quest, actions }) {
  return (
    <article className="card quest-card">
      <h3>{quest.title}</h3>
      <p className="subtitle">
        {"⭐".repeat(quest.difficulty)} · {quest.reward} pièces d'or
      </p>
      {actions}
    </article>
  );
}
```

C'est `QuestColumn` qui fabrique les boutons et les glisse dans la carte :

```jsx
quests.map((quest) => (
  <QuestCard
    key={quest.id}
    quest={quest}
    actions={
      <QuestActions questId={quest.id} done={quest.done} onToggle={onToggle} onRemove={onRemove} />
    }
  />
))
```

### Le bilan, et la limite

En deux étapes, sans rien apprendre de nouveau, `QuestBoard` et `QuestCard` sont sortis de la chaîne. Mais il reste `QuestColumn` : c'est elle qui fabrique les cartes dans son `.map()`, donc c'est elle qui doit tenir `onToggle` et `onRemove` pour construire les boutons. Pourrait-on aller plus loin ? Oui : `App` connaît déjà `todo` et `done`, il pourrait faire le `.map()` lui-même et glisser les cartes toutes faites dans `QuestColumn`, comme `children`. Ça marche, mais regarde le prix : `App` fabriquerait alors tout l'arbre, jusqu'aux boutons ; `QuestColumn` ne serait plus qu'un titre, et même le message « liste vide » devrait être réglé depuis `App`. Et plus l'arbre est profond, plus le composant du haut grossit.

C'est la limite de la composition : **ce n'est pas une impossibilité, c'est un coût.** Poussée trop loin, elle oblige le parent à fabriquer tout l'arbre, et les intermédiaires perdent leur raison d'être. Quand une donnée sert loin dans l'arbre, ou à plusieurs endroits, il faut un autre outil. Retiens quand même l'ordre des réflexes : la composition d'abord. Utilisée avec mesure (un ou deux niveaux), elle suffit souvent, sans rien apprendre de nouveau.

---

## 3. Le contexte : le héraut du royaume

Plutôt que de faire passer le message de main en main, le roi peut le confier à un **héraut**, qui le proclame sur la place. Tous ceux qui sont dans le royaume et qui **tendent l'oreille** l'entendent, sans que les villages intermédiaires aient à le porter.

En React, ce héraut s'appelle le **contexte** (*context*) : un moyen de rendre une valeur disponible à **tout un sous-arbre de composants** (un composant et tous ses descendants, enfants, petits-enfants, etc.), quelle que soit la profondeur, sans la passer en props. Il se met en place en trois temps : **créer** le canal, le **fournir**, le **lire**.

### Créer le canal : `createContext`

```jsx
// carnet-contexte/QuestsContext.js
import { createContext, useContext } from "react";

// Le CONTEXTE : un « canal » que n'importe quel descendant peut écouter.
// `null` est la valeur par défaut : elle veut dire « personne n'a fourni le canal ».
export const QuestsContext = createContext(null);
```

`createContext(valeurParDéfaut)` crée le canal et renvoie un objet, ici `QuestsContext`. On l'exporte, car les composants qui fournissent et ceux qui lisent en auront besoin. La valeur par défaut sert quand quelqu'un écoute sans que personne n'ait rien fourni (section 4).

### Fournir la valeur : le Provider

Le composant qui **fournit** la valeur s'appelle le **Provider** (le « fournisseur »). Dans le Carnet, c'est un composant à part, `QuestsProvider`, qui détient l'état et les trois fonctions, exactement comme `App` le faisait dans le Carnet de départ :

```jsx
// carnet-contexte/QuestsProvider.jsx
export function QuestsProvider({ children }) {
  const [quests, setQuests] = useState(initialQuests);
  // ...
  // React 19 : on écrit directement <QuestsContext value={...}>.
  // (Avant, il fallait écrire <QuestsContext.Provider value={...}>.)
  return (
    <QuestsContext value={{ quests, addQuest, toggleQuest, removeQuest }}>
      {children}
    </QuestsContext>
  );
}
```

Trois points à remarquer :

- **On utilise le contexte comme une balise** : `<QuestsContext value={...}>`. La prop `value` est le message proclamé. Tout ce qui est **entre les balises**, à n'importe quelle profondeur, peut l'entendre.
- **Les doubles accolades** `value={{ ... }}` ne sont pas une syntaxe spéciale : les accolades extérieures ouvrent du JavaScript dans le JSX (Chapitre 2), les intérieures créent un objet. Ici, un objet qui regroupe la liste et les trois fonctions.
- **La forme `<QuestsContext.Provider>`** du commentaire est l'ancienne écriture, d'avant React 19. Tu la croiseras dans beaucoup de code et de tutoriels : elle fait exactement la même chose.

`QuestsProvider` reçoit `children` : c'est encore de la composition. Il fournit le canal, et tu choisis ce que tu mets dedans.

### Lire la valeur : `useContext`

Un composant qui veut entendre le message appelle le hook `useContext` avec le canal voulu. Il reçoit la valeur du Provider. Pour `QuestActions`, ça donnerait :

```jsx
function QuestActions({ questId, done }) {
  const { toggleQuest, removeQuest } = useContext(QuestsContext);
  // ...
```

`QuestActions` n'a plus besoin de `onToggle` ni de `onRemove` en props : il va chercher les fonctions lui-même. Du coup, `QuestCard` et `QuestColumn` n'ont plus rien à transmettre. (Dans le Carnet d'arrivée, cette ligne s'écrit un peu différemment, pour une bonne raison que tu verras en section 6.)

### Placer le Provider : `App` et `Carnet`

Reste à installer le Provider **au-dessus** de tous ceux qui veulent lire. Dans le Carnet d'arrivée, `App` ne fait plus que ça :

```jsx
// carnet-contexte/App.jsx
// 🌐 App ne fait plus qu'une chose : installer le Provider autour du carnet.
// Tout ce qui est DANS le Provider peut lire les quêtes avec useQuests().
function App() {
  return (
    <QuestsProvider>
      <Carnet />
    </QuestsProvider>
  );
}

function Carnet() {
  const { quests, addQuest } = useQuests();
```

Pourquoi deux composants, `App` et `Carnet`, au lieu d'un seul ? Parce que **le Provider n'est entendu que par ce qu'il enveloppe** : si `App` lisait lui-même le contexte, il serait *au-dessus* de son propre Provider, donc hors de portée. Le composant qui lit (`Carnet`) doit être placé **à l'intérieur** du Provider.

### Pourquoi deux fichiers, `QuestsContext.js` et `QuestsProvider.jsx` ?

Tu pourrais tout mettre dans un seul fichier. Le projet sépare le **canal** (`QuestsContext.js` : le contexte et le hook de lecture, aucun composant) du **composant** (`QuestsProvider.jsx` : le Provider seul). Raison pratique : si ton projet Vite a été créé avec un ancien gabarit qui utilise ESLint, le linter affiche un avertissement `react-refresh/only-export-components` sur un fichier qui exporte à la fois un composant et autre chose. Il protège le **rechargement à chaud** (la mise à jour de la page sans perdre l'état quand tu enregistres un fichier), qui ne fonctionne bien que si un fichier n'exporte que des composants. Avec deux fichiers, pas d'avertissement, quel que soit ton linter.

---

## 4. Ce que le contexte fait, et ce qu'il ne fait pas

Le contexte n'est **pas une variable globale** que tout le monde partage. Il obéit à trois règles précises.

### Règle 1 : le Provider le plus proche gagne, et sans Provider, c'est la valeur par défaut

Un même contexte peut être fourni plusieurs fois, avec des valeurs différentes. Chaque lecteur entend le Provider **le plus proche au-dessus de lui**. Et un lecteur qu'aucun Provider n'enveloppe reçoit la **valeur par défaut**, celle donnée à `createContext` :

```jsx
const BannerContext = createContext("blanche");

function Banner() {
  const color = useContext(BannerContext);
  return <p>Bannière {color}</p>;
}

function Kingdom() {
  return (
    <>
      <Banner />
      <BannerContext value="rouge">
        <Banner />
        <BannerContext value="bleue">
          <Banner />
        </BannerContext>
      </BannerContext>
    </>
  );
}
```

L'écran affiche « Bannière blanche » (aucun Provider : valeur par défaut), « Bannière rouge », puis « Bannière bleue » (le Provider le plus proche l'emporte sur celui du dessus). Trois lecteurs, trois valeurs : on est loin d'une variable unique pour tout le monde.

La valeur par défaut peut être **utile**. Le Carnet d'arrivée a un second contexte, plus petit, pour le mode d'affichage :

```jsx
// carnet-contexte/DisplayContext.jsx
// Ici la valeur par défaut est UTILE : sans Provider, on affiche en mode "normal".
// (Pour QuestsContext, `null` servait à détecter un oubli. Ici, rien à détecter.)
export const DisplayContext = createContext("normal");
```

Et `QuestCard` le lit directement avec `useContext` :

```jsx
// carnet-contexte/QuestCard.jsx
function QuestCard({ quest }) {
  const display = useContext(DisplayContext); // "normal" sans Provider
```

### Règle 2 : quand la valeur change, tous les lecteurs se redessinent

Le contexte ne se contente pas de donner une valeur au premier rendu. Quand la `value` du Provider change, **chaque composant qui lit ce contexte se redessine** avec la nouvelle valeur, où qu'il soit :

```jsx
function Wall() {
  return <Banner />; // Wall ne lit rien et ne transmet rien
}

function Castle() {
  const [color, setColor] = useState("rouge");
  return (
    <BannerContext value={color}>
      <button type="button" onClick={() => setColor("bleue")}>
        Changer de bannière
      </button>
      <Wall />
      <Banner />
    </BannerContext>
  );
}
```

Clique : les deux bannières passent au bleu, y compris celle cachée sous `Wall`, qui ne reçoit aucune prop. C'est ce qui rend le contexte puissant, et c'est aussi son coût : un contexte lu par beaucoup de composants, dont la valeur change souvent, fait redessiner beaucoup de monde.

Une précision sur la règle du Chapitre 4.5 (« un parent qui se redessine rappelle ses enfants ») : un parent rappelle les enfants qu'il **écrit lui-même** dans son JSX. Ici, `Castle` écrit `<Wall />`, donc `Wall` est rappelé à chaque clic. Mais un élément reçu en `children` a été écrit par **un autre** composant : si seul l'état du Provider change, cet élément n'est pas refabriqué, et son composant n'est pas rappelé. Seuls les lecteurs du contexte se redessinent. C'est le cas dans le Carnet d'arrivée : `<Carnet />` est écrit par `App` et arrive dans `QuestsProvider` en `children`. Quand les quêtes changent, `App` n'est pas rappelé : c'est la lecture de `useQuests()` qui redessine `Carnet`.

### Règle 3 : le contexte transporte, il ne retient rien

Le contexte n'est pas un endroit où l'on **range** des données. Regarde `QuestsProvider` : l'état vit dans un `useState`, comme au Chapitre 4. Le contexte ne fait que **diffuser** ce que le Provider lui donne. Pour modifier les quêtes, `QuestActions` appelle `toggleQuest`, qui appelle `setQuests` dans le Provider. Tout ce que tu sais sur l'état (immutabilité, forme fonction `(current) => ...`, valeurs dérivées) reste vrai.

> 🔭 **Pour aller plus loin : un nouvel objet à chaque rendu.** Dans `value={{ quests, addQuest, toggleQuest, removeQuest }}`, les accolades intérieures créent **un nouvel objet à chaque rendu** de `QuestsProvider`. Pour React, nouvel objet veut dire « la valeur a changé » : à chaque rendu du Provider, tous les lecteurs se redessinent. Ici, c'est sans conséquence (le Provider ne se redessine que quand les quêtes changent, et quelques cartes se redessinent très vite). Il existe des techniques pour l'éviter quand un contexte est lu par des centaines de composants : ce sont des optimisations, que tu verras plus tard. N'optimise pas avant d'avoir mesuré un problème.

---

## 5. Quand **ne pas** utiliser le contexte

Le contexte est séduisant : une fois qu'on l'a, on a envie de tout y mettre. Résiste. Il a un prix :

- **Une dépendance cachée.** En lisant les props de `QuestActions`, tu ne vois plus qu'il a besoin des fonctions des quêtes. Il faut lire son code pour découvrir qu'il dépend d'un Provider.
- **Un composant moins réutilisable.** Le `QuestCard` de l'étape 2 (section 2) marche partout, du moment qu'on lui donne des props. Le `QuestActions` d'arrivée ne marche **que** sous un `QuestsProvider`.
- **Des rendus en plus.** Tous les lecteurs se redessinent quand la valeur change (section 4).

Le Carnet d'arrivée montre l'exemple. Le **filtre** reste un état local, passé en props :

```jsx
// carnet-contexte/App.jsx
  // 🧠 Le filtre reste un ÉTAT local avec de simples props, et c'est voulu :
  // seul FilterBar (un niveau plus bas) en a besoin, le contexte serait du luxe.
  const [filter, setFilter] = useState("all"); // "all" | "todo" | "done"
```

Et le **mode d'affichage** est honnête sur son cas :

```jsx
// carnet-contexte/App.jsx
  // 🎛️ Le mode d'affichage est lu par QuestCard. Ici, une simple prop ne traverserait
  // qu'UN composant (QuestColumn) : une prop suffirait, comme pour le filtre.
  // On en fait un contexte pour avoir un DEUXIÈME exemple, volontairement petit :
  // une donnée qui n'est pas l'état principal, avec une valeur par défaut utile ("normal").
  // Il deviendrait vraiment rentable pour un réglage lu par beaucoup de composants éloignés.
  const [display, setDisplay] = useState("normal"); // "normal" | "compact"
```

### Le tableau de choix

| Outil | Quand le choisir | Ce que ça coûte | Dans le Carnet |
|-------|------------------|-----------------|----------------|
| **Props** | Par défaut. Un ou deux niveaux, ou un composant qu'on veut réutiliser ailleurs | Rien, tant que la chaîne reste courte | `quest` vers `QuestCard`, le filtre vers `FilterBar` |
| **Composition** (`children`, élément en prop) | Un intermédiaire transporte des props juste pour fabriquer ses enfants | Le parent fabrique plus de JSX ; poussée trop loin, le parent finit par tout fabriquer | Les colonnes glissées dans `QuestBoard` |
| **Contexte** | Une donnée utilisée par **beaucoup** de composants, **loin** les uns des autres, que la composition ne peut pas atteindre | Dépendance cachée, composant lié à son Provider, tous les lecteurs redessinés | Les quêtes et leurs fonctions, lues par `Carnet` et `QuestActions` |

L'ordre des réflexes, à retenir : **props d'abord, composition ensuite, contexte en dernier.** Le contexte n'est pas une meilleure façon de passer des props. C'est une solution à un problème précis, quand les deux autres ne suffisent plus.

---

## 6. Un hook de lecture : `useQuests()`

### Le problème : l'oubli du Provider

Reprends la version de `QuestActions` de la section 3 :

```jsx
function QuestActions({ questId, done }) {
  const { toggleQuest, removeQuest } = useContext(QuestsContext);
  // ...
```

Si quelqu'un utilise ce composant **hors** du `QuestsProvider` (un oubli très courant, par exemple après un déplacement), `useContext` renvoie la valeur par défaut, `null`. Et le destructuring de `null` plante, avec un message qui ne t'aide pas (le texte exact varie un peu selon le navigateur ; dans Chrome, il ressemble à ceci) :

```
TypeError: Cannot destructure property 'toggleQuest' of 'useContext(...)' as it is null.
```

Rien ne dit que le vrai problème est un **Provider manquant**.

### La solution : un petit hook qui vérifie

Le Carnet d'arrivée enveloppe `useContext` dans une fonction à lui, `useQuests()` :

```jsx
// carnet-contexte/QuestsContext.js
// 🪝 Un petit hook maison : les composants écrivent `useQuests()` au lieu de `useContext(...)`.
// Et si on oublie le Provider, tu as un message clair au lieu d'un obscur TypeError sur `null`.
export function useQuests() {
  const value = useContext(QuestsContext);
  if (value === null) {
    throw new Error("useQuests() doit être utilisé à l'intérieur de <QuestsProvider>.");
  }
  return value;
}
```

`throw new Error("message")` **lance une erreur** : l'exécution s'arrête net à cette ligne, et l'erreur remonte avec ton message. (Tu l'as croisé dans l'atelier `useReducer` du Chapitre 4.5.) Pendant un rendu, React arrête d'afficher le composant : la page devient blanche, et la console affiche ton message. Une page blanche, c'est brutal, mais c'est voulu : l'oubli du Provider est une erreur de programmation, et un message qui nomme le coupable (`<QuestsProvider>`) te fait gagner beaucoup de temps.

Pourquoi `null` comme valeur par défaut de `QuestsContext` ? Justement pour **détecter l'oubli** : les quêtes n'ont pas de valeur par défaut raisonnable, alors `null` veut dire « personne n'a fourni le canal ». Compare avec `DisplayContext`, dont la valeur par défaut `"normal"` est utile.

Voici `QuestActions`, dans sa version finale :

```jsx
// carnet-contexte/QuestActions.jsx
import { useQuests } from "./QuestsContext.js";

// 🌐 Le seul composant qui AGIT sur les quêtes : il va chercher les fonctions
// lui-même dans le contexte. Personne au-dessus n'a eu à les lui transmettre.
function QuestActions({ questId, done }) {
  const { toggleQuest, removeQuest } = useQuests();

  return (
    <div className="actions">
      <button type="button" onClick={() => toggleQuest(questId)}>
        {done ? "Rouvrir" : "Terminer"}
      </button>
      <button type="button" onClick={() => removeQuest(questId)}>
        Supprimer
      </button>
    </div>
  );
}
```

`useQuests` commence par `use` parce qu'il appelle un hook (`useContext`) : c'est donc lui-même un hook, et les règles du Chapitre 4 (section 9) s'appliquent. On l'appelle au niveau le plus haut d'un composant, jamais dans un `if`. Le linter vérifie ça pour toi grâce au nom en `use...`.

C'est le seul hook « maison » de ce chapitre. Écrire tes propres hooks est un sujet à part entière, que tu retrouveras plus tard.

---

## 7. Assembler : le Carnet sans prop drilling

Le dossier [`projets-exemples/carnet-contexte/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/05-contexte/projets-exemples/carnet-contexte) est le Carnet de départ, refait avec tout ce chapitre. Même comportement, même apparence, mais plus aucun composant ne transmet une prop qu'il n'utilise pas :

```
App              ← installe QuestsProvider (l'état et les fonctions vivent dedans)
 └─ Carnet       ← lit useQuests(), garde le filtre et le mode d'affichage, fournit DisplayContext
     ├─ QuestForm     (onAdd en prop : un seul niveau)
     ├─ FilterBar     (filter en prop : un seul niveau)
     └─ QuestBoard    ← un cadre, reçoit ses colonnes en children
         └─ QuestColumn  ← reçoit SES quêtes, ne transmet plus rien
             └─ QuestCard   ← lit DisplayContext
                 └─ QuestActions ← lit useQuests()
```

| Fichier | Rôle |
|---------|------|
| [`QuestsContext.js`](./projets-exemples/carnet-contexte/QuestsContext.js) | Le canal (`createContext(null)`) et le hook `useQuests()` |
| [`QuestsProvider.jsx`](./projets-exemples/carnet-contexte/QuestsProvider.jsx) | Le Provider : l'état des quêtes et les trois fonctions |
| [`DisplayContext.jsx`](./projets-exemples/carnet-contexte/DisplayContext.jsx) | Le petit second contexte, avec une valeur par défaut utile |
| [`App.jsx`](./projets-exemples/carnet-contexte/App.jsx) | `App` (installe le Provider) et `Carnet` (en-tête, filtre, affichage, colonnes) |
| [`QuestBoard.jsx`](./projets-exemples/carnet-contexte/QuestBoard.jsx) | Un cadre qui affiche ses `children` |
| [`QuestColumn.jsx`](./projets-exemples/carnet-contexte/QuestColumn.jsx) | Une colonne, sa liste de cartes ou son message « vide » |
| [`QuestCard.jsx`](./projets-exemples/carnet-contexte/QuestCard.jsx) | Une carte ; lit le mode d'affichage |
| [`QuestActions.jsx`](./projets-exemples/carnet-contexte/QuestActions.jsx) | Les boutons « Terminer / Rouvrir » et « Supprimer » ; lit `useQuests()` |
| [`QuestForm.jsx`](./projets-exemples/carnet-contexte/QuestForm.jsx) | Le formulaire, avec son propre état local |
| [`FilterBar.jsx`](./projets-exemples/carnet-contexte/FilterBar.jsx) | Les trois boutons de filtre |
| [`App.css`](./projets-exemples/carnet-contexte/App.css) | Le style du Carnet (rien à comprendre ici) |

Pour l'essayer, garde le `src/index.css` du Chapitre 2 et copie les onze fichiers dans `src/` (cet `App.css` remplace l'ancien). Petit détail que tu remarqueras : le formulaire ignore sans rien dire une quête sans titre ou sans récompense. C'est voulu, pour garder le code court ; afficher un message serait une bonne amélioration.

> 🎯 Ce dossier est aussi la réponse de la Phase 1 de la [Quête 5](./quete-5.md), qui te fait refaire ce travail sur le Carnet de départ. Tu viens de lire le chemin : en Phase 1, refais-le **sans regarder**.

Puis expérimente. **Prédis avant de lancer.**

1. **Retire le Provider.** Dans `App`, remplace tout le `return (...)` par `return <Carnet />;`. Que se passe-t-il ? (Réponse : la page devient blanche, et la console affiche `useQuests() doit être utilisé à l'intérieur de <QuestsProvider>.` Le message nomme le coupable.)
2. **Retire le Provider d'affichage.** Dans `Carnet`, remplace `<DisplayContext value={display}>` par `<>` et sa balise fermante `</DisplayContext>` par `</>`. Clique sur « Affichage compact ». Que se passe-t-il, et pourquoi ? (Réponse : le texte du bouton change, car l'état `display` change bien, mais les cartes gardent leur récompense : sans Provider, `QuestCard` lit la valeur par défaut, `"normal"`.)
3. **Compte les fichiers.** Dans `carnet-contexte/`, renomme `removeQuest` en `abandonQuest` partout où il le faut : combien de fichiers touches-tu ? Puis, dans `carnet-depart/`, renomme la prop `onRemove` en `onAbandon` : combien de fichiers ? (Réponse : deux, `QuestsProvider.jsx` et `QuestActions.jsx`, contre cinq.)

> 🔭 **Pour aller plus loin : contexte + `useReducer`.** Dans l'[atelier `useState` contre `useReducer`](../04-5-forge-reactomancien/ateliers-comparatifs/usestate-vs-usereducer.md) du Chapitre 4.5, tu as vu un hook qui range toutes les règles de modification dans une seule fonction, le réducteur, et qui renvoie une seule fonction, `dispatch`. Les deux se combinent bien : le Provider appelle `useReducer` au lieu de `useState`, et met dans `value` l'état et `dispatch`. Les lecteurs n'ont alors qu'une seule fonction à aller chercher, quel que soit le nombre d'actions. Ce n'est pas nécessaire pour le Carnet : garde-le en tête pour le jour où ton Provider aura beaucoup de fonctions.

---

## 🧠 Encadré « Sans métaphore »

- **Prop drilling** = faire traverser à une prop des composants qui ne s'en servent pas, uniquement pour atteindre un descendant éloigné.
- **Composition** = passer à un composant des éléments JSX tout faits (par `children` ou par une autre prop), au lieu des données nécessaires pour les fabriquer.
- **Contexte** (*context*) = un canal, créé par `createContext`, qui rend une valeur disponible à tout un sous-arbre de composants sans passer par les props.
- **Provider** = le composant qui fournit la valeur d'un contexte à tout ce qu'il enveloppe : `<MonContexte value={...}>` (anciennement `<MonContexte.Provider value={...}>`).
- **Consommateur** (ou lecteur) = un composant qui lit un contexte avec `useContext` (ou avec un hook qui l'enveloppe, comme `useQuests`). Il se redessine quand la valeur change.
- **Valeur par défaut** = la valeur donnée à `createContext`, reçue par un lecteur qu'aucun Provider n'enveloppe.

Une confusion à lever : **le contexte n'est pas un état, ni une variable globale.** L'état vit toujours dans un composant (ici, `QuestsProvider`). Le contexte ne fait que **transporter** sa valeur vers les descendants, et chaque Provider fournit sa propre valeur.

---

## Résumé du chapitre

- Le **prop drilling** : une prop traverse des composants qui ne s'en servent pas. Sur un ou deux niveaux, c'est normal. Sur une longue chaîne, chaque changement coûte cher.
- Premier remède, la **composition** : le parent fabrique les enfants et les passe tout faits (`children` ou une prop qui contient un élément). Limite : poussée trop loin, le parent finit par fabriquer tout l'arbre.
- Le **contexte**, en trois temps : `createContext(défaut)`, le Provider `<MonContexte value={...}>`, la lecture `useContext(MonContexte)`.
- Le Provider doit être **au-dessus** du composant qui lit : d'où `App` (le Provider) et `Carnet` (le lecteur).
- Le **Provider le plus proche** gagne ; sans Provider, c'est la **valeur par défaut**.
- Quand la valeur change, **tous les lecteurs se redessinent**. Un `value={{ ... }}` est un nouvel objet à chaque rendu.
- Le contexte **transporte**, il ne retient rien : l'état vit dans un `useState` du Provider.
- L'ordre des réflexes : **props, puis composition, puis contexte.** Pas de contexte pour un ou deux niveaux, ni pour un composant qu'on veut réutiliser ailleurs.
- Un hook de lecture comme `useQuests()` enveloppe `useContext` et lance une erreur claire (`throw new Error(...)`) si le Provider manque.

---

## Ton plan d'attaque

1. **Lis ce chapitre** en testant chaque exemple dans ton projet (1 h 15).
2. **Fais tourner la démo** [`carnet-contexte`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/05-contexte/projets-exemples/carnet-contexte) et fais les trois expériences de la section 7 (30 min).
3. **Fais la Quête 5** dans [`quete-5.md`](./quete-5.md) (4-5 h, 4 phases).
4. **Passe le [test rapide](./test-rapide.md)** (20 min).

## Prochaines étapes

Ton Carnet ne fait plus passer ses messages de main en main. Mais recharge la page : toutes tes quêtes ajoutées disparaissent. C'était la question 1 de relecture de la Quête 4, et elle attend toujours sa réponse. Pour que tes données survivent à un rechargement, ton composant devra agir **en dehors** de React (sauvegarder dans le navigateur, par exemple) : ce sont les **effets de bord**, et le hook `useEffect`.

👉 [Chapitre 6 : Les effets, la mémoire du royaume](../06-effets/README.md)
