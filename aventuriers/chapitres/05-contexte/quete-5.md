# 🗡️ Quête 5 : Le Carnet sans messagers

## Objectif global

Débarrasser le Carnet de quêtes de ses messagers : ces composants qui portent des props sans jamais s'en servir. D'abord avec la composition, puis avec un contexte. Ensuite analyser les pièges du contexte, comparer props, composition et contexte sur des cas concrets, et ajouter seul au Carnet une donnée qui traverse tout l'arbre.

**Durée estimée :** 4-5 heures
**Difficulté :** Facile → Moyen → Moyen → Difficile
**Prérequis :** avoir lu le [Chapitre 5](./README.md) et terminé la [Quête 4](../04-etat/quete-4.md).

> 🎯 **Règle d'or :** tape le code toi-même. Tu as lu le chemin dans le README : en Phase 1, refais-le **sans regarder** [`projets-exemples/carnet-contexte/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/05-contexte/projets-exemples/carnet-contexte) ni les extraits du chapitre. Compare seulement une fois la Phase 1 finie.

---

## Phase 1 : CREATE (Créer) — 60-75 min

Ton point de départ est le Carnet de départ, [`projets-exemples/carnet-depart/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/05-contexte/projets-exemples/carnet-depart). Tu vas le refaire, étape par étape, jusqu'à ce qu'**aucun composant ne transmette une prop qu'il n'utilise pas**.

### Étape 1 : Installer le Carnet de départ et repérer les messagers

Crée un nouveau projet Vite (comme au Chapitre 2) et remplace son `src/index.css` par [celui du cours](../02-react-vania/code-demo/index.css). Copie ensuite les huit fichiers de `carnet-depart/` dans `src/` (son `App.jsx` et son `App.css` remplacent ceux du gabarit). Lance `npm run dev` : le Carnet doit fonctionner (ajouter, terminer, rouvrir, supprimer, filtrer).

Puis, **sur papier**, remplis ce tableau pour chaque composant :

| Composant | Props reçues | Props dont il se sert lui-même | Props qu'il ne fait que transmettre |
|-----------|--------------|--------------------------------|-------------------------------------|
| `QuestBoard` | | | |
| `QuestColumn` | | | |
| `QuestCard` | | | |
| `QuestActions` | | | |

Garde-le : tu le rempliras à nouveau à la fin de la phase.

### Étape 2 : La composition d'abord

`QuestBoard` reçoit `quests`, `filter`, `onToggle` et `onRemove` uniquement pour fabriquer ses colonnes. Fais-les fabriquer par `App` :

1. Dans `App`, calcule les deux listes `todo` et `done` (des valeurs **dérivées**, recalculées à chaque rendu).
2. Écris les deux `<QuestColumn>` dans `App`, **entre** les balises `<QuestBoard>` et `</QuestBoard>`, avec les mêmes conditions sur le filtre.
3. `QuestBoard` ne reçoit plus que `children` et les affiche dans sa `<div className="board">`.

**Comment tester :** le Carnet marche comme avant, filtres compris. `QuestBoard` tient en trois lignes et ne connaît plus ni les quêtes ni les fonctions.

### Étape 3 : Le canal et son Provider

1. Crée `src/QuestsContext.js` : il crée le canal avec `createContext(null)` et l'exporte sous le nom `QuestsContext`.
2. Crée `src/QuestsProvider.jsx` : un composant `QuestsProvider({ children })` qui récupère **tout** ce qui concerne les quêtes dans `App` (les données de départ, l'état `quests`, `addQuest`, `toggleQuest`, `removeQuest`) et renvoie `<QuestsContext value={...}>` autour de `children`. La valeur est un objet qui regroupe la liste et les trois fonctions.
3. Dans `App.jsx`, renomme l'ancien `App` en `Carnet`. Écris un nouveau `App` qui ne fait qu'une chose : envelopper `<Carnet />` dans `<QuestsProvider>`.
4. Dans `Carnet`, récupère `quests`, `addQuest`, `toggleQuest` et `removeQuest` avec `useContext(QuestsContext)` (les colonnes ont encore besoin des deux dernières : tu les retireras à l'étape 4). Le filtre, lui, reste un état local de `Carnet` : seul `FilterBar`, un niveau plus bas, s'en sert.

**Rappel :** le lecteur doit être **à l'intérieur** de son Provider. C'est pour ça que `App` et `Carnet` sont deux composants.

**Comment tester :** rien ne change à l'écran. Ajoute une quête, termine-la, supprime-la : tout marche.

### Étape 4 : `QuestActions` va chercher lui-même

1. Dans `QuestActions`, récupère `toggleQuest` et `removeQuest` avec `useContext(QuestsContext)` au lieu des props `onToggle` et `onRemove`.
2. Retire `onToggle` et `onRemove` partout où ils ne servent plus : dans `Carnet`, dans `QuestColumn`, dans `QuestCard`. Dans `Carnet`, retire aussi `toggleQuest` et `removeQuest` de ce que tu lis avec `useContext` : il ne garde que `quests` et `addQuest`.

**Comment tester :** les boutons « Terminer », « Rouvrir » et « Supprimer » marchent. Cherche `onToggle` dans tous tes fichiers (la recherche globale de ton éditeur) : il n'apparaît plus nulle part.

### Étape 5 : Le hook de lecture `useQuests()`

1. Dans `QuestsContext.js`, ajoute et exporte une fonction `useQuests()` : elle appelle `useContext(QuestsContext)`, lance une erreur claire avec `throw new Error(...)` si la valeur est `null`, et renvoie la valeur sinon. Le message doit nommer le Provider manquant.
2. Dans `Carnet` et `QuestActions`, remplace `useContext(QuestsContext)` par `useQuests()`.

**Comment tester :** provisoirement, remplace le `return (...)` de `App` par `return <Carnet />;`. La page devient blanche et la console affiche **ton** message. Remets le Provider.

### Étape 6 : Un second contexte, le mode d'affichage

1. Dans `Carnet`, ajoute un état `display` (`"normal"` ou `"compact"`) et, dans l'en-tête, un bouton qui bascule entre les deux. Son texte : « Affichage compact » en mode normal, « Affichage normal » en mode compact.
2. Crée `src/DisplayContext.jsx` avec `createContext("normal")`. Ici, la valeur par défaut est **utile** : sans Provider, on affiche normalement.
3. `Carnet` enveloppe tout son JSX dans `<DisplayContext value={display}>`.
4. `QuestCard` lit le mode avec `useContext(DisplayContext)` et cache la récompense en mode compact.

Sois honnête : ici, une prop ne traverserait qu'un seul composant (`QuestColumn`) et suffirait. On en fait un contexte pour s'entraîner à la valeur par défaut. **Écris-le en commentaire** au-dessus de l'état `display`.

**Comment tester :** le bouton masque puis réaffiche les récompenses. Puis, provisoirement, remplace `<DisplayContext value={display}>` par `<>` (et sa balise fermante par `</>`) : le texte du bouton change toujours, mais les cartes restent en mode normal. Explique pourquoi, puis remets le Provider.

### Critère de fin

Remplis à nouveau le tableau de l'étape 1. La dernière colonne doit être **vide** pour tous les composants : chacun se sert de chaque prop qu'il reçoit. La console n'affiche aucun avertissement, et `npm run lint` ne signale rien.

Une fois fini, et seulement alors, compare avec [`projets-exemples/carnet-contexte/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/05-contexte/projets-exemples/carnet-contexte). Les noms peuvent différer : ce qui compte, c'est que plus aucune prop ne fasse que passer.

---

## Phase 2 : ANALYZE (Analyser) — 60-75 min

Voici huit extraits qui ne se comportent pas comme prévu, ou qui marchent mais cachent un piège. Chacun est **complet** et crée ses propres contextes : il n'a pas besoin de ton Carnet. Crée un fichier `src/Bug1.jsx`, `src/Bug2.jsx`... colle l'extrait, importe-le dans `App.jsx` et remplace provisoirement le `return (...)` de `App` par `return <Bug1 />;`.

**Teste un seul extrait à la fois et recharge la page entre deux.** L'un d'eux rend toute la page blanche, et une page restée en erreur fausserait le test suivant. Pour chacun, **avant** de le tester :

1. **Prédis** ce qui va s'afficher, au chargement puis quand tu cliques : texte, valeur, erreur, message dans la console ?
2. **Explique** pourquoi.
3. **Corrige** (sauf pour le Bug 8, que tu dois seulement expliquer).

### Bug 1

```jsx
import { createContext, useContext } from "react";

const HeroContext = createContext(null);

function Greeting() {
  const name = useContext(HeroContext);
  return <p>Bienvenue, {name} !</p>;
}

export default function Bug1() {
  return (
    <section>
      <h2>La taverne</h2>
      <Greeting name="Aragorn" />
    </section>
  );
}
```

*(Que lit `Greeting` ? Que devient la prop `name` ? La console signale-t-elle quelque chose ?)*

### Bug 2

```jsx
import { createContext, useContext, useState } from "react";

const GoldContext = createContext(null);

function useGold() {
  const value = useContext(GoldContext);
  if (value === null) {
    throw new Error("useGold() doit être utilisé à l'intérieur de <GoldContext>.");
  }
  return value;
}

export default function Bug2() {
  const [gold, setGold] = useState(0);
  const purse = useGold();

  return (
    <GoldContext value={{ gold, earn: () => setGold((current) => current + 10) }}>
      <p>Bourse : {purse.gold} pièces d'or</p>
      <button onClick={purse.earn}>Gagner 10 pièces</button>
    </GoldContext>
  );
}
```

*(Que se passe-t-il au chargement ? Lis bien la console : le message de `useGold()` y est, parfois entouré d'autres lignes de React.)*

### Bug 3

```jsx
import { createContext, useContext, useState } from "react";

const HeroContext = createContext(null);

function ActiveHero() {
  const hero = useContext(HeroContext);
  return <p>Héros actif : {hero}</p>;
}

function Sidebar({ children }) {
  return (
    <HeroContext value="Inconnu">
      <aside>{children}</aside>
    </HeroContext>
  );
}

export default function Bug3() {
  const [hero, setHero] = useState("Aragorn");

  return (
    <HeroContext value={hero}>
      <button onClick={() => setHero("Gandalf")}>Choisir Gandalf</button>
      <ActiveHero />
      <Sidebar>
        <ActiveHero />
      </Sidebar>
    </HeroContext>
  );
}
```

*(Qu'affichent les deux lignes « Héros actif » au chargement ? Et après le clic ?)*

### Bug 4

```jsx
import { createContext, useContext, useState } from "react";

const PurseContext = createContext({ gold: 0, earn: () => {} });

function Purse() {
  const { gold, earn } = useContext(PurseContext);
  return (
    <div>
      <p>Bourse : {gold} pièces d'or</p>
      <button onClick={earn}>Gagner 10 pièces</button>
    </div>
  );
}

export default function Bug4() {
  const [gold, setGold] = useState(0);

  function earn() {
    setGold((current) => current + 10);
  }

  return <Purse />;
}
```

*(Clique trois fois. Que montre l'écran ? La console dit-elle quelque chose ? Compare avec le Bug 2 : lequel des deux préfères-tu rencontrer un soir de fatigue ?)*

### Bug 5

```jsx
import { createContext, useContext, useState } from "react";

const LanguageContext = createContext("fr");

function Greeting() {
  const language = useContext(LanguageContext);
  return <p>{language === "fr" ? "Bonjour, aventurier !" : "Hello, adventurer!"}</p>;
}

export default function Bug5() {
  const [language, setLanguage] = useState("fr");

  return (
    <div>
      <Greeting />
      <LanguageContext value={language}>
        <button onClick={() => setLanguage(language === "fr" ? "en" : "fr")}>
          Changer de langue
        </button>
        <Greeting />
      </LanguageContext>
    </div>
  );
}
```

*(Qu'affichent les deux messages après un clic ?)*

### Bug 6

```jsx
import { createContext, useContext } from "react";

const RewardContext = createContext(0);

const quests = [
  { id: 1, title: "Escorter la caravane", reward: 120 },
  { id: 2, title: "Chasser le dragon", reward: 900 },
];

function Reward() {
  const reward = useContext(RewardContext);
  return <strong>{reward} pièces d'or</strong>;
}

export default function Bug6() {
  return (
    <ul>
      {quests.map((quest) => (
        <RewardContext key={quest.id} value={quest.reward}>
          <li>
            {quest.title} : <Reward />
          </li>
        </RewardContext>
      ))}
    </ul>
  );
}
```

*(Celui-ci fonctionne, sans erreur ni avertissement. Alors, qu'est-ce qui cloche ? Que se passerait-il si tu affichais `<Reward />` ailleurs, hors de la liste ? « Corriger » veut dire ici : écrire une version plus simple.)*

### Bug 7

```jsx
import { createContext, useContext, useState } from "react";

const TorchContext = createContext("éteinte");

function Torch() {
  const state = useContext(TorchContext);
  return <p>La torche est {state}.</p>;
}

export default function Bug7() {
  const TorchContext = createContext("éteinte");
  const [lit, setLit] = useState(false);

  return (
    <TorchContext value={lit ? "allumée" : "éteinte"}>
      <button onClick={() => setLit(!lit)}>{lit ? "Éteindre" : "Allumer"}</button>
      <Torch />
    </TorchContext>
  );
}
```

*(Le texte du bouton change-t-il ? Et la torche ? Combien de canaux `TorchContext` existe-t-il dans ce fichier ? Selon ton linter, `npm run lint` t'avertit peut-être déjà. Le même piège existe sur plusieurs fichiers : deux fichiers qui font chacun leur `createContext`, le Provider qui importe le premier et le lecteur qui importe le second.)*

### Bug 8

```jsx
import { createContext, useContext, useState } from "react";

const GoldContext = createContext(null);

function GoldProvider({ children }) {
  const [gold, setGold] = useState(0);
  const [lanternOn, setLanternOn] = useState(false);

  function earn() {
    setGold((current) => current + 10);
  }

  return (
    <GoldContext value={{ gold, earn }}>
      <button onClick={() => setLanternOn(!lanternOn)}>
        {lanternOn ? "Éteindre la lanterne" : "Allumer la lanterne"}
      </button>
      {children}
    </GoldContext>
  );
}

function Purse() {
  const { gold, earn } = useContext(GoldContext);
  console.log("Purse se redessine");
  return <button onClick={earn}>Bourse : {gold} pièces d'or (+10)</button>;
}

function Wall() {
  console.log("Wall se redessine");
  return <p>Un mur de pierre.</p>;
}

export default function Bug8() {
  return (
    <GoldProvider>
      <Wall />
      <Purse />
    </GoldProvider>
  );
}
```

Ouvre la console, puis clique sur « Allumer la lanterne ». Quels messages apparaissent ? (En développement, `StrictMode` fait chaque rendu deux fois : chaque message peut s'afficher en double, comme au Chapitre 4.5. Ce doublon disparaît en production, mais pas la différence entre `Purse` et `Wall`.)

**Ici, ne corrige pas : explique.** Pourquoi `Purse` se redessine-t-il, alors que la lanterne n'a rien à voir avec l'or ? Pourquoi `Wall`, lui, ne se redessine-t-il pas ? Indice : qui écrit `<Wall />`, `GoldProvider` ou `Bug8` ? Lequel des deux est rappelé quand la lanterne change ? (Chapitre, section 4, juste après l'exemple de la Règle 2.) Est-ce grave dans ce petit exemple ? (Relis l'encadré « Un nouvel objet à chaque rendu » de la section 4 du chapitre.)

### Questions de compréhension

**Q1.** Un composant lit un contexte avec `useContext`. Que reçoit-il s'il n'y a aucun Provider au-dessus de lui ? Et s'il y en a deux ? Appuie-toi sur les Bugs 1, 3 et 5.

**Q2.** Pourquoi le composant qui écrit `<MonContexte value={...}>` ne peut-il pas lire lui-même cette valeur ? Comment le Carnet contourne-t-il le problème ?

**Q3.** `createContext(null)` ou `createContext("normal")` : comment choisis-tu la valeur par défaut d'un contexte ? Pourquoi une valeur par défaut « trop crédible », comme au Bug 4, est-elle dangereuse ?

**Q4.** Pourquoi écrit-on `createContext` en dehors de tout composant, en haut d'un fichier ? Que se passe-t-il si deux fichiers créent chacun « leur » `QuestsContext` ?

**Q5.** Quand la `value` d'un Provider change, qui se redessine ? Pourquoi `value={{ gold, earn }}` est-elle une nouvelle valeur à **chaque** rendu du Provider, même quand l'or ne bouge pas ?

**Q6.** Un camarade propose de tout ranger dans un seul grand contexte `AppContext` : les quêtes, le filtre, le texte du formulaire et le titre de chaque colonne. « Comme ça, plus jamais de props. » Que lui réponds-tu ? Donne au moins deux arguments tirés du chapitre ou du Bug 6.

> ✍️ Réponds par écrit. Les solutions sont sur la branche `solutions-ch5-phase2` (à consulter **après** avoir essayé).

**Avant la Phase 4 :** supprime tes fichiers `Bug1.jsx`, `Bug2.jsx`... et remets le `return` d'origine dans `App`. La Phase 4 repart du même projet et demande un `npm run lint` sans message.

---

## Phase 3 : EVALUATE (Évaluer) — 45-60 min

### Partie A : trois façons d'amener une donnée loin

Le Carnet doit maintenant afficher le nom de la guilde (« Les Lames d'Argent ») en bas de **chaque** carte. Le nom est connu de `Carnet`. Voici trois façons de l'amener jusqu'à `QuestCard`.

**Approche 1 : les props, de niveau en niveau**

```jsx
// Carnet
<QuestColumn title="À accomplir" quests={todo} guildName="Les Lames d'Argent" />

// QuestColumn
function QuestColumn({ title, quests, guildName }) {
  // ...
  <QuestCard key={quest.id} quest={quest} guildName={guildName} />
}

// QuestCard
function QuestCard({ quest, guildName }) {
  // ...
  <p>Guilde : {guildName}</p>
}
```

**Approche 2 : la composition, les cartes fabriquées par `Carnet`**

```jsx
// Carnet
<QuestColumn title="À accomplir">
  {todo.map((quest) => (
    <QuestCard key={quest.id} quest={quest} footer={<p>Guilde : Les Lames d'Argent</p>} />
  ))}
</QuestColumn>

// QuestColumn affiche ses `children` ; QuestCard affiche sa prop `footer`.
```

**Approche 3 : un contexte**

```jsx
// GuildContext.js
export const GuildContext = createContext("Sans guilde");

// Carnet
<GuildContext value="Les Lames d'Argent">
  {/* ... les colonnes, comme avant ... */}
</GuildContext>

// QuestCard
const guildName = useContext(GuildContext);
// ...
<p>Guilde : {guildName}</p>
```

Note chaque approche de **1 à 5**, puis justifie en une phrase.

| Critère | 1 | 2 | 3 |
|---------|---|---|---|
| En lisant `QuestCard` seul, on voit d'où vient la donnée | | | |
| Peu de fichiers à modifier pour ajouter la guilde | | | |
| `QuestCard` réutilisable ailleurs, dans une page sans guilde | | | |
| `Carnet` reste court et lisible | | | |
| Facile de renommer `guildName` en `guild` | | | |
| **Total** | | | |

### Partie B : quel outil pour quelle situation ?

Pour chaque situation, choisis **props**, **composition**, **contexte**, ou **rien de tout ça** (la donnée reste dans le composant qui s'en sert). Justifie en une phrase.

| Situation | Ton choix | Pourquoi ? |
|-----------|-----------|------------|
| Le titre de chaque colonne, que `Carnet` donne à `QuestColumn` | | |
| La langue de l'interface (français ou anglais), lue par une trentaine de composants dans toute l'application | | |
| Une boîte de dialogue `Modal` réutilisable, qui affiche tantôt un formulaire, tantôt un message de confirmation | | |
| Le texte en cours de saisie dans le champ « Titre » du formulaire | | |
| L'aventurier connecté, affiché dans l'en-tête, sur chaque carte et dans un panneau de messages, entre 1 et 5 niveaux sous `App` | | |
| Une mise en page `Layout` qui place une barre latérale à gauche et le contenu à droite, sans rien savoir de ce qu'ils contiennent | | |
| La fonction `onAdd`, que `Carnet` donne à `QuestForm`, un niveau plus bas | | |

### Partie C : garder ou retirer ce contexte ?

Un camarade a écrit un Carnet avec cinq contextes. Pour chacun, décide : **garder** ou **remplacer**, et par quoi. Justifie.

| Contexte | Qui le lit ? | À quelle profondeur sous le Provider ? | Garder ou remplacer ? | Pourquoi ? |
|----------|--------------|----------------------------------------|-----------------------|------------|
| `ThemeContext` (thème clair ou sombre) | 25 composants, partout | de 1 à 6 niveaux | | |
| `ColumnTitleContext` (le titre d'une colonne) | `QuestColumn` seulement | 1 niveau | | |
| `QuestsContext` (les quêtes et leurs fonctions) | `Carnet`, `QuestActions`, un futur tableau de bord | de 1 à 4 niveaux | | |
| `FormTextContext` (le texte tapé dans le formulaire) | `QuestForm` seulement | 1 niveau | | |
| `SelectedQuestContext` (la quête sélectionnée) | `QuestCard` (pour la surligner) et un panneau de détail | 4 niveaux et 1 niveau | | |

### Débat

1. Dans la Partie A, à partir de combien de niveaux, ou de combien de composants lecteurs, le contexte devient-il rentable selon toi ?
2. Le contexte rend `QuestActions` dépendant de son Provider. Est-ce gênant pour ce composant-là ? Et pour un composant `Button` générique, utilisé dans toute l'application ?
3. Composition et contexte s'opposent-ils ? Trouve dans `carnet-contexte/` un endroit où les deux travaillent ensemble.

**Il n'y a pas de réponse unique** pour la Partie A. Les Parties B et C ont, en revanche, des réponses nettement meilleures que d'autres : sauras-tu les défendre ?

---

## Phase 4 : CREATE libre (Défi) — 75-90 min

### L'aventurier actif

Plusieurs aventuriers se partagent maintenant le Carnet. À toi d'ajouter, entièrement seul, un **aventurier actif** : il est choisi dans l'en-tête, tout en haut, et utilisé tout en bas de l'arbre, sur les boutons de chaque carte.

Pars de **ton** Carnet de la Phase 1.

**Les données de départ** : chaque quête gagne une propriété `assignee`, le nom de l'aventurier à qui elle est attribuée, ou `null` si elle est libre (`null` veut dire ici « personne »).

```jsx
const adventurers = ["Aragorn", "Gandalf", "Legolas"];

const initialQuests = [
  { id: 1, title: "Escorter la caravane", difficulty: 2, reward: 120, done: false, assignee: "Aragorn" },
  { id: 2, title: "Chasser le dragon de la montagne", difficulty: 5, reward: 900, done: false, assignee: null },
  { id: 3, title: "Livrer le message au roi", difficulty: 1, reward: 40, done: true, assignee: "Gandalf" },
];
```

**Ce que doit permettre la page :**

1. Dans l'en-tête, une liste déroulante **« Aventurier actif »** propose Aragorn, Gandalf et Legolas. Au départ, c'est Aragorn.
2. Dans l'en-tête, une ligne du type **« Aragorn : 1 quête à accomplir »** : le nombre de quêtes **non terminées** attribuées à l'aventurier actif (« quêtes » au pluriel à partir de 2). Elle suit le choix de la liste déroulante.
3. Chaque carte affiche à qui la quête est attribuée (« 🛡️ Aragorn ») ou **« Libre »**.
4. Sur chaque carte, à côté de « Terminer » et « Supprimer », un bouton **« Prendre »** attribue la quête à l'aventurier actif. Si la quête est déjà à lui, ce bouton s'appelle **« Rendre »** et la rend libre.
5. Une quête ajoutée avec le formulaire est libre.
6. Tout ce que faisait ton Carnet marche encore : ajouter, terminer, rouvrir, supprimer, filtrer, mode compact.

**Contraintes :**

- **pas de prop drilling** : ni `QuestBoard`, ni `QuestColumn`, ni `QuestCard` ne reçoivent l'aventurier actif ou une fonction d'attribution juste pour les transmettre ;
- le choix du contexte est **justifié en commentaire**, juste au-dessus de son `createContext` : qui le lit, à quelle distance, et pourquoi une prop ou la composition ne suffisaient pas ;
- la **valeur par défaut** de ton contexte est choisie exprès. Si c'est `null`, lis-le avec un hook de lecture (par exemple `useAdventurer()`) qui lance une erreur claire nommant le Provider manquant ;
- **aucun état dérivé** : ne stocke pas le nombre de quêtes de l'aventurier actif, calcule-le ;
- **aucune modification en place** de l'état (pas de `push`, `splice`, ni `quest.assignee = ...`) ;
- une `key` correcte partout, **zéro avertissement** dans la console, et `npm run lint` sans message.

**Piège à anticiper :** où vit l'état de l'aventurier actif, et où se trouve son Provider ? Le composant qui affiche la liste déroulante doit pouvoir le **modifier**, et `QuestActions` doit pouvoir le **lire**. Relis la règle « le lecteur doit être à l'intérieur de son Provider ».

### Idées de libertés

- Un filtre « Mes quêtes », qui ne montre que les quêtes de l'aventurier actif (calculé, pas stocké).
- Une couleur ou une icône différente par aventurier sur les cartes.
- Le bouton « Prendre » caché sur les quêtes terminées.

### Et maintenant, le vrai travail

Quand ça marche, réponds par écrit :

1. **Recharge la page** (F5). L'aventurier actif et les attributions survivent-ils ? Pourquoi ? Où faudrait-il les ranger pour qu'ils survivent, et à quel moment faudrait-il les y écrire ?
2. Combien de fichiers as-tu modifiés pour faire arriver l'aventurier actif jusqu'à `QuestActions` ? Combien en aurait-il fallu dans le Carnet de départ, avec ses props qui traversent tout ?
3. Où as-tu placé le Provider de l'aventurier actif ? Pourquoi pas plus haut, ni plus bas ?
4. Quand tu changes d'aventurier actif, quels composants se redessinent ? L'un d'eux lit-il ton contexte alors qu'une simple prop aurait suffi ?

**Ces questions annoncent la suite du cours.** La 1 reprend celle de la Quête 4, en allant plus loin, et elle attend toujours sa réponse : ranger des données **en dehors** de React (dans le navigateur) pour les retrouver au rechargement, c'est un **effet de bord**, le sujet du [Chapitre 6](../06-effets/README.md) et de `useEffect`. Les 2 à 4 vérifient que tu as choisi le contexte pour de bonnes raisons. Garde tes réponses.

### Bonus (optionnel)

- **« Vu par Gandalf »** : sous le tableau, ajoute un panneau qui affiche la colonne « À accomplir » telle que la verrait Gandalf, quel que soit l'aventurier actif. Indice : un second Provider, placé autour de ce panneau seulement. Le plus proche gagne.
- Affiche un message différent quand l'aventurier actif n'a aucune quête à accomplir (« Aragorn se repose à la taverne »).

---

## Validation finale

Tu as fini la Quête 5 quand :

- ✅ Phase 1 : le Carnet fonctionne comme au départ, avec `QuestBoard` en simple cadre, `QuestsProvider`, `useQuests()` et `DisplayContext`, et plus aucun composant ne transmet une prop qu'il n'utilise pas
- ✅ Phase 2 : les 8 extraits prédits et expliqués, les 7 premiers corrigés, les 6 questions répondues par écrit
- ✅ Phase 3 : les trois grilles remplies et justifiées
- ✅ Phase 4 : l'aventurier actif respecte toutes les contraintes, et les 4 questions de relecture sont répondues

**Bravo, aventurier : tes messages traversent le royaume sans passer de main en main.** Et tu sais quand garder tes messagers : props d'abord, composition ensuite, contexte en dernier.
