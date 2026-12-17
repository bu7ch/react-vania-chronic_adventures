# Phase 2 Solutions : ANALYZE (Analyser)

> ✋ Ne lis ce fichier qu'**après** avoir fait tes prédictions et testé les huit extraits toi-même.

Chaque extrait a été exécuté dans un projet Vite neuf, **avec le `StrictMode`** du `main.jsx` par défaut. Le `StrictMode` ne change les résultats que pour le Bug 8 : en développement, il fait chaque rendu deux fois, donc chaque message de la console peut s'afficher en double.

Pour chaque extrait : la **prédiction** (ce qui se passe vraiment), l'**explication**, puis la **correction** complète. Pour le Bug 8, on explique seulement.

---

## Bug 1 : un canal que personne ne remplit

### Réponse

**Prédiction :** l'écran affiche `Bienvenue, !`, sans nom (le texte contient deux espaces, le navigateur n'en montre qu'une). Aucune erreur, aucun avertissement dans la console.

**Raison courte :** `Greeting` ne lit pas ses props : il lit `HeroContext`. Or aucun Provider ne l'enveloppe, donc il reçoit la **valeur par défaut**, `null` (Chapitre 5, section 4, Règle 1), et React n'affiche rien pour `null`. La prop `name="Aragorn"`, elle, arrive bien dans `Greeting`, mais personne ne la lit : elle est perdue. Le contexte et les props sont deux chemins **séparés**.

### Correction

`Greeting` est **un** niveau sous `Bug1` : une prop suffit, pas besoin de contexte.

```jsx
// Correction : Greeting est à UN niveau de Bug1. Une prop suffit, pas de contexte.
function Greeting({ name }) {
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

Autre correction possible, moins bonne ici : garder le contexte et le **fournir**. Elle marche, mais elle sort l'artillerie lourde pour un seul niveau.

```jsx
// Autre correction possible (moins bonne ici) : garder le contexte et le FOURNIR.
import { createContext, useContext } from "react";

const HeroContext = createContext(null);

function Greeting() {
  const name = useContext(HeroContext);
  return <p>Bienvenue, {name} !</p>;
}

export default function Bug1() {
  return (
    <HeroContext value="Aragorn">
      <section>
        <h2>La taverne</h2>
        <Greeting />
      </section>
    </HeroContext>
  );
}
```

Les deux affichent `Bienvenue, Aragorn !`.

---

## Bug 2 : lire le contexte qu'on fournit soi-même

### Réponse

**Prédiction :** dès le chargement, **la page devient blanche**. La console affiche l'erreur *« useGold() doit être utilisé à l'intérieur de <GoldContext>. »*, parfois entourée d'autres lignes de React.

**Raison courte :** `Bug2` appelle `useGold()`, puis écrit lui-même `<GoldContext value={...}>` dans son `return`. Mais un composant ne lit que les Providers placés **au-dessus** de lui, et ce Provider-là est **en dessous** : il enveloppe ce que `Bug2` renvoie, pas `Bug2` lui-même. `useGold()` reçoit donc `null`, la valeur par défaut, et lance son erreur. Bonne nouvelle : le message dit exactement ce qui ne va pas. C'est tout l'intérêt du hook de lecture (Chapitre 5, section 6).

### Correction

Le lecteur devient un composant à part, `Purse`, placé **dans** le Provider. C'est exactement la raison pour laquelle le Carnet sépare `App` (qui pose le Provider) et `Carnet` (qui lit).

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

// Correction : le lecteur est un composant à part, placé DANS le Provider
// (comme Carnet sous QuestsProvider).
function Purse() {
  const purse = useGold();
  return (
    <>
      <p>Bourse : {purse.gold} pièces d'or</p>
      <button onClick={purse.earn}>Gagner 10 pièces</button>
    </>
  );
}

export default function Bug2() {
  const [gold, setGold] = useState(0);

  return (
    <GoldContext value={{ gold, earn: () => setGold((current) => current + 10) }}>
      <Purse />
    </GoldContext>
  );
}
```

Au chargement : `Bourse : 0 pièces d'or`. Deux clics : `Bourse : 20 pièces d'or`.

---

## Bug 3 : un Provider de trop

### Réponse

**Prédiction :** au chargement, `Héros actif : Aragorn` puis `Héros actif : Inconnu`. Après le clic : `Héros actif : Gandalf` puis `Héros actif : Inconnu`. La seconde ligne ne bouge jamais.

**Raison courte :** le second `ActiveHero` est dans `Sidebar`, qui pose son **propre** Provider avec la valeur fixe `"Inconnu"`. Chaque lecteur entend le Provider **le plus proche** au-dessus de lui : pour celui-là, c'est celui de `Sidebar`, pas celui de `Bug3` (Chapitre 5, section 4, Règle 1).

### Correction

`Sidebar` n'a aucune raison de fournir une valeur : elle n'est qu'un cadre. On retire son Provider.

```jsx
import { createContext, useContext, useState } from "react";

const HeroContext = createContext(null);

function ActiveHero() {
  const hero = useContext(HeroContext);
  return <p>Héros actif : {hero}</p>;
}

// Correction : Sidebar ne fournit plus sa propre valeur. Son contenu entend
// le Provider de Bug3, le plus proche au-dessus de lui.
function Sidebar({ children }) {
  return <aside>{children}</aside>;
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

Les deux lignes affichent `Aragorn`, puis `Gandalf` après le clic.

---

## Bug 4 : une valeur par défaut trop crédible

### Réponse

**Prédiction :** l'écran affiche `Bourse : 0 pièces d'or`. Trois clics : toujours `0`. Aucune erreur, aucun avertissement dans la console. Seul ton linter t'aide un peu : oxlint signale que `gold` et `earn` sont déclarés mais jamais utilisés (*« Variable 'gold' is declared but never used »*).

**Raison courte :** le Provider a été **oublié** : `Bug4` renvoie `<Purse />` tout seul. `Purse` reçoit donc la valeur par défaut, `{ gold: 0, earn: () => {} }`. Elle ressemble tellement à une vraie valeur que rien ne plante : on affiche 0, et `earn` est une fonction qui ne fait rien. L'état de `Bug4` existe, mais personne ne le diffuse.

**Comparaison avec le Bug 2 :** le Bug 2 casse tout de suite, avec un message qui nomme le problème. Le Bug 4 ne dit rien : tu peux chercher longtemps pourquoi le bouton « ne marche pas ». Un soir de fatigue, préfère le Bug 2.

### Correction

Deux changements : `null` par défaut avec un hook qui crie si le Provider manque, **et** le Provider qui manquait.

```jsx
import { createContext, useContext, useState } from "react";

// Correction 1 : `null` par défaut, et un hook qui crie si le Provider manque.
const PurseContext = createContext(null);

function usePurse() {
  const value = useContext(PurseContext);
  if (value === null) {
    throw new Error("usePurse() doit être utilisé à l'intérieur de <PurseContext>.");
  }
  return value;
}

function Purse() {
  const { gold, earn } = usePurse();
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

  // Correction 2 : le Provider, qui manquait.
  return (
    <PurseContext value={{ gold, earn }}>
      <Purse />
    </PurseContext>
  );
}
```

Trois clics : `Bourse : 30 pièces d'or`. Et si tu oublies encore le Provider, `usePurse()` te le dit.

---

## Bug 5 : un lecteur hors du sous-arbre

### Réponse

**Prédiction :** au chargement, deux fois `Bonjour, aventurier !`. Après un clic : `Bonjour, aventurier !` puis `Hello, adventurer!`. Seul le second message change.

**Raison courte :** le premier `Greeting` est écrit **avant** `<LanguageContext value={language}>`, donc hors de lui. Aucun Provider ne l'enveloppe : il lit la valeur par défaut, `"fr"`, pour toujours. Un Provider ne vaut que pour ce qu'il **enveloppe**.

### Correction

Le Provider remonte et enveloppe **tous** les lecteurs.

```jsx
import { createContext, useContext, useState } from "react";

const LanguageContext = createContext("fr");

function Greeting() {
  const language = useContext(LanguageContext);
  return <p>{language === "fr" ? "Bonjour, aventurier !" : "Hello, adventurer!"}</p>;
}

export default function Bug5() {
  const [language, setLanguage] = useState("fr");

  // Correction : le Provider enveloppe TOUS les lecteurs.
  return (
    <LanguageContext value={language}>
      <div>
        <Greeting />
        <button onClick={() => setLanguage(language === "fr" ? "en" : "fr")}>
          Changer de langue
        </button>
        <Greeting />
      </div>
    </LanguageContext>
  );
}
```

Après un clic, les deux messages passent à `Hello, adventurer!`.

---

## Bug 6 : un contexte pour un seul niveau

### Réponse

**Prédiction :** ça **marche**. La liste affiche `Escorter la caravane : 120 pièces d'or` et `Chasser le dragon : 900 pièces d'or`, sans erreur ni avertissement.

**Raison courte :** ce qui cloche, c'est le choix de l'outil. `Reward` est **un** niveau sous le `<li>` qui connaît la récompense : une prop suffisait. Le contexte ajoute un Provider par ligne, une dépendance cachée (en lisant `<Reward />`, on ne voit pas d'où vient le nombre), et rend `Reward` inutilisable ailleurs : affiché hors de la liste, sans Provider, il montrerait `0 pièces d'or`, la valeur par défaut, sans rien signaler. Props d'abord (Chapitre 5, section 5).

### Correction

Une version plus simple, avec une prop :

```jsx
const quests = [
  { id: 1, title: "Escorter la caravane", reward: 120 },
  { id: 2, title: "Chasser le dragon", reward: 900 },
];

// Correction : Reward est à UN niveau. Une prop dit clairement ce qu'il affiche,
// et il marche partout, sans Provider.
function Reward({ reward }) {
  return <strong>{reward} pièces d'or</strong>;
}

export default function Bug6() {
  return (
    <ul>
      {quests.map((quest) => (
        <li key={quest.id}>
          {quest.title} : <Reward reward={quest.reward} />
        </li>
      ))}
    </ul>
  );
}
```

Même affichage, et `Reward` marche partout.

---

## Bug 7 : un canal recréé dans le composant

### Réponse

**Prédiction :** le bouton passe bien de « Allumer » à « Éteindre », mais la torche affiche **toujours** `La torche est éteinte.` Pas d'erreur dans la console. oxlint peut t'avertir : *« Cannot create components during render »*.

**Raison courte :** il y a **deux** canaux `TorchContext` dans ce fichier. Le premier est créé en haut du fichier : c'est celui que lit `Torch`. Le second est créé **dans** `Bug7`, avec le même nom, et c'est lui que `Bug7` fournit. Le nom est le même, mais ce sont deux objets différents : `Torch` écoute un canal où personne ne parle, et reçoit sa valeur par défaut. En plus, `Bug7` recrée un canal neuf à **chaque** rendu.

### Correction

Un seul canal, créé **une fois**, en dehors de tout composant.

```jsx
import { createContext, useContext, useState } from "react";

// Un seul canal, créé UNE fois, en dehors de tout composant.
const TorchContext = createContext("éteinte");

function Torch() {
  const state = useContext(TorchContext);
  return <p>La torche est {state}.</p>;
}

export default function Bug7() {
  const [lit, setLit] = useState(false);

  return (
    <TorchContext value={lit ? "allumée" : "éteinte"}>
      <button onClick={() => setLit(!lit)}>{lit ? "Éteindre" : "Allumer"}</button>
      <Torch />
    </TorchContext>
  );
}
```

Un clic : `La torche est allumée.`

---

## Bug 8 : un nouvel objet à chaque rendu

### Réponse

**Ce qui s'affiche :** au chargement, la console montre `Wall se redessine` et `Purse se redessine` (chacun deux fois, à cause du `StrictMode`). Quand tu cliques sur « Allumer la lanterne », le bouton devient « Éteindre la lanterne » et la console montre `Purse se redessine` (en double en développement), mais **jamais** `Wall se redessine`.

**Pourquoi `Purse` se redessine :** l'état `lanternOn` vit dans `GoldProvider`. Changer la lanterne redessine donc `GoldProvider`, et ce nouveau rendu recrée `{ gold, earn }` : un **nouvel objet**, même si `gold` n'a pas bougé (et `earn` est aussi une nouvelle fonction). Pour React, nouvel objet veut dire « la valeur a changé » : tous les lecteurs de `GoldContext` se redessinent, donc `Purse` (Chapitre 5, section 4, Règle 2 et encadré « Un nouvel objet à chaque rendu »).

**Pourquoi `Wall` ne se redessine pas :** c'est `Bug8` qui écrit `<Wall />`, pas `GoldProvider`. `Wall` arrive dans `GoldProvider` en `children`. Quand la lanterne change, seul `GoldProvider` est rappelé, pas `Bug8` : l'élément `<Wall />` n'est pas refabriqué, et `Wall` ne lit pas le contexte. Personne ne le rappelle.

**Est-ce grave ?** Non, pas ici : `Purse` se redessine en un instant. Ça le deviendrait avec un contexte lu par des centaines de composants, dans un Provider qui se redessine souvent. Comme le dit le chapitre : n'optimise pas avant d'avoir mesuré un problème.

### Pour aller plus loin (pas demandé)

Si un jour ça devient gênant, la piste la plus simple ne demande aucun outil nouveau : **sortir du Provider l'état qui n'a rien à voir avec lui**. La lanterne devient un composant à part, avec son propre état. Changer la lanterne ne redessine plus `GoldProvider`, qui ne crée donc plus d'objet neuf.

```jsx
import { createContext, useContext, useState } from "react";

const GoldContext = createContext(null);

// Pas demandé dans la quête (on explique seulement). Piste sans outil nouveau :
// sortir du Provider l'état qui n'a rien à voir avec l'or. Le Provider ne se
// redessine plus quand on touche à la lanterne, donc il ne crée plus d'objet neuf.
function GoldProvider({ children }) {
  const [gold, setGold] = useState(0);

  function earn() {
    setGold((current) => current + 10);
  }

  return <GoldContext value={{ gold, earn }}>{children}</GoldContext>;
}

function Lantern() {
  const [lanternOn, setLanternOn] = useState(false);
  return (
    <button onClick={() => setLanternOn(!lanternOn)}>
      {lanternOn ? "Éteindre la lanterne" : "Allumer la lanterne"}
    </button>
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
      <Lantern />
      <Wall />
      <Purse />
    </GoldProvider>
  );
}
```

Avec cette version, allumer la lanterne n'affiche **plus rien** dans la console. Cliquer sur la bourse redessine `Purse`, comme il se doit.

---

## Récapitulatif

| Bug | Ce qu'on voit | Cause | Le linter le voit ? |
|-----|---------------|-------|---------------------|
| 1 | `Bienvenue, !` sans nom | Pas de Provider, et la prop n'est pas lue | Non |
| 2 | Page blanche, message de `useGold()` | Le composant lit le Provider qu'il pose lui-même | Non (mais le hook le dit) |
| 3 | Seconde ligne bloquée sur `Inconnu` | Un Provider plus proche l'emporte | Non |
| 4 | Bourse bloquée à 0, sans un mot | Provider oublié, valeur par défaut trop crédible | Indirectement (variables inutilisées) |
| 5 | Un seul message traduit | Un lecteur hors du Provider | Non |
| 6 | Rien : ça marche | Contexte pour un seul niveau | Non |
| 7 | Torche toujours éteinte | Deux canaux du même nom | Peut-être (selon ton linter) |
| 8 | `Purse` redessiné pour rien | Nouvel objet `value` à chaque rendu du Provider | Non |

Morale : la plupart des pièges du contexte sont **silencieux**. Un hook de lecture avec `null` par défaut transforme le pire d'entre eux (le Provider oublié) en message clair.

---

## Q1 : Que reçoit un lecteur sans Provider ? Et avec deux ?

### Réponse

**Raison courte :** sans aucun Provider au-dessus de lui, le lecteur reçoit la **valeur par défaut**, celle donnée à `createContext` : `null` au Bug 1, `"fr"` pour le premier message du Bug 5. Pas d'erreur. Avec deux Providers du même contexte au-dessus de lui, il entend le **plus proche** : `"Inconnu"` au Bug 3, celui de `Sidebar`, plus proche que celui de `Bug3`.

Ce qui compte, c'est la position du lecteur dans l'arbre, pas l'ordre des lignes dans le fichier : un Provider ne vaut que pour ce qu'il **enveloppe** (le premier message du Bug 5 est à côté du Provider, pas dedans).

---

## Q2 : Pourquoi celui qui pose le Provider ne peut-il pas le lire ?

### Réponse

**Raison courte :** `useContext` cherche un Provider **au-dessus** du composant qui l'appelle. Le `<MonContexte value={...}>` qu'un composant écrit dans son `return` est **en dessous** de lui : il enveloppe ses enfants, pas lui-même. Le composant lit donc la valeur par défaut (Bug 2).

Le Carnet contourne le problème en coupant en **deux** composants : `App` pose le Provider (`<QuestsProvider><Carnet /></QuestsProvider>`), et `Carnet`, placé dedans, lit avec `useQuests()`. D'ailleurs, `QuestsProvider` n'a pas besoin de lire son propre contexte : il a déjà les quêtes dans son état.

---

## Q3 : Comment choisir la valeur par défaut ?

### Réponse

**Raison courte :** demande-toi « que doit voir un lecteur sans Provider ? ».

- S'il existe une réponse **raisonnable**, donne-la : `createContext("normal")` pour le mode d'affichage, car sans Provider, afficher normalement est le bon comportement.
- S'il n'en existe pas (les quêtes du Carnet, la bourse du Bug 4), un lecteur sans Provider est **un oubli**. Choisis `null`, et lis avec un hook (`useQuests()`) qui lance une erreur claire quand il reçoit `null`.

Une valeur « trop crédible », comme `{ gold: 0, earn: () => {} }` au Bug 4, **cache** l'oubli : tout s'affiche, rien ne plante, mais rien ne marche. Tu cherches le problème au mauvais endroit, parfois longtemps.

---

## Q4 : Pourquoi créer le contexte en haut d'un fichier ?

### Réponse

**Raison courte :** chaque appel à `createContext` fabrique un **nouveau** canal. Le Provider et ses lecteurs doivent utiliser **le même** objet. En haut d'un fichier, hors de tout composant, `createContext` n'est appelé qu'**une fois**, et tous ceux qui importent ce fichier reçoivent le même canal.

Dans un composant (Bug 7), il est recréé à chaque rendu, et le lecteur écoute un autre canal. Avec deux fichiers qui créent chacun « leur » `QuestsContext`, c'est pareil : si le Provider importe l'un et le lecteur l'autre, le lecteur reçoit la valeur par défaut. Avec `null` et `useQuests()`, tu as au moins une erreur claire. D'où la règle du Carnet : un seul fichier, `QuestsContext.js`, que tout le monde importe.

---

## Q5 : Quand la `value` change, qui se redessine ?

### Réponse

**Raison courte :** **tous les composants qui lisent ce contexte**, où qu'ils soient sous le Provider, même si personne entre les deux n'est rappelé (Règle 2). Les composants qui ne le lisent pas et que personne ne rappelle ne bougent pas (`Wall` au Bug 8).

`value={{ gold, earn }}` est une nouvelle valeur à **chaque** rendu du Provider, parce que les accolades intérieures **fabriquent** un objet neuf à chaque fois. React compare l'ancienne valeur et la nouvelle comme au Chapitre 4 : pour un objet, il vérifie si c'est **le même objet**, pas s'il a le même contenu. Deux objets fabriqués séparément ne sont jamais le même :

```javascript
const gold = 0;
const before = { gold };
const after = { gold };
console.log(before === after); // false : deux objets différents, même contenu
console.log(before.gold === after.gold); // true : le contenu, lui, est identique
```

Donc dès que le Provider se redessine, pour n'importe quelle raison (la lanterne du Bug 8), tous ses lecteurs se redessinent.

---

## Q6 : Un seul grand `AppContext` ?

### Réponse

**Raison courte :** non. Le contexte n'est pas une meilleure façon de passer des props : c'est une solution à un problème précis. Arguments :

1. **Des rendus pour rien.** Avec tout dans une seule `value`, chaque frappe dans le formulaire crée un nouvel objet et redessine **tous** les lecteurs : les colonnes, les cartes, les boutons. Le texte du formulaire n'intéresse pourtant que `QuestForm` (Bug 8, Q5).
2. **Des dépendances cachées.** En lisant les props de `QuestColumn`, on ne saurait plus de quoi il a besoin. Il faudrait lire tout son code (Chapitre 5, section 5).
3. **Des composants moins réutilisables.** Un `QuestColumn` qui lit son titre dans `AppContext` ne marche que sous ce Provider. Avec une prop `title`, il marche partout, et on peut en afficher deux avec deux titres différents. Le Bug 6 montre la même chose : un contexte pour une donnée à un seul niveau ajoute de la complexité sans rien gagner.
4. **Chaque donnée a son bon outil.** Le texte du formulaire reste un état local de `QuestForm` (personne d'autre n'en a besoin). Le titre d'une colonne est une prop. Le filtre est un état de `Carnet` passé à `FilterBar` un niveau plus bas. Seules les quêtes et leurs fonctions, lues loin et à plusieurs endroits, méritent le contexte.

L'ordre des réflexes : **props d'abord, composition ensuite, contexte en dernier.**
