# Phase 2 Solutions — ANALYZE (Analyser)

> ✋ Ne lis ce fichier qu'**après** avoir fait tes prédictions et testé les huit bugs toi-même.

Chaque bug a été exécuté dans un projet Vite neuf, **avec le `StrictMode`** du `main.jsx` par défaut. En développement, le `StrictMode` appelle chaque composant deux fois de suite pour t'aider à repérer les erreurs. Ici, il ne change aucun des résultats ci-dessous : il ne double pas les clics.

Pour chaque bug : la **prédiction** (ce qui se passe vraiment), l'**explication**, puis la **correction** complète.

---

## Bug 1 : une variable ordinaire

### Réponse

**Prédiction :** l'écran affiche `Santé : 25` et **reste à 25**, quel que soit le nombre de clics. Aucune erreur. Pourtant, à l'intérieur de la fonction, `health` change bien : si tu ajoutes un `console.log(health)` dans le gestionnaire, tu lis `15`, puis `5`, puis `-5`.

**Raison courte :** `health` est une variable ordinaire. La modifier ne **prévient pas** React, donc il ne redessine rien. Et même s'il redessinait, il rappellerait `Bug1` depuis le début : `let health = 25` remettrait la valeur à 25 (Chapitre 4, section 1).

### Correction

```jsx
import { useState } from "react";

export default function Bug1() {
  const [health, setHealth] = useState(25);

  return (
    <div>
      <p>Santé : {health}</p>
      <button onClick={() => setHealth(health - 10)}>Blesser</button>
    </div>
  );
}
```

Trois clics : `15`, `5`, `-5`. (Pour bloquer à 0, tu sais faire : `Math.max(0, health - 10)`.)

> 💡 `npm run lint` t'avait prévenu : *« Cannot reassign variable after render completes »*.

---

## Bug 2 : un objet modifié en place

### Réponse

**Prédiction :** l'écran reste à `Aragorn : 25 PV`. Aucune erreur. Mais en coulisse, `hero.health` descend bien à 15, 5, -5. Dès qu'**autre chose** redessine le composant (par exemple son parent qui se redessine), l'écran « rattrape » d'un coup : il affiche `-5 PV`.

**Raison courte :** `hero.health = ...` **modifie** l'objet d'état existant, puis `setHero(hero)` redonne **le même objet**. React compare l'ancienne et la nouvelle valeur : c'est le même objet, il conclut « rien n'a changé » et ne redessine pas (Chapitre 4, section 5).

### Correction

```jsx
import { useState } from "react";

export default function Bug2() {
  const [hero, setHero] = useState({ name: "Aragorn", health: 25 });

  function hit() {
    // Un NOUVEL objet : toutes les propriétés de hero, sauf health qu'on remplace.
    setHero({ ...hero, health: hero.health - 10 });
  }

  return (
    <div>
      <p>{hero.name} : {hero.health} PV</p>
      <button onClick={hit}>Blesser</button>
    </div>
  );
}
```

> 💡 Le linter le signale aussi : *« Modifying a value returned from 'useState()', which should not be modified directly »*.

---

## Bug 3 : un tableau modifié avec `push`

### Réponse

**Prédiction :** l'écran reste à `1 objet(s)`. Aucune erreur. En coulisse, le tableau grossit à chaque clic : après trois clics, il contient 4 objets, et l'écran affiche `4 objet(s)` d'un coup au prochain rendu provoqué par autre chose.

**Raison courte :** c'est le Bug 2 avec un tableau. `push` **modifie** le tableau existant, puis `setItems(items)` redonne **le même tableau**. Pour React, rien n'a changé.

### Correction

```jsx
import { useState } from "react";

export default function Bug3() {
  const [items, setItems] = useState(["Potion"]);

  function add() {
    // Un NOUVEAU tableau : les anciens objets, plus l'épée.
    setItems([...items, "Épée"]);
  }

  return (
    <div>
      <p>{items.length} objet(s)</p>
      <button onClick={add}>Ajouter</button>
    </div>
  );
}
```

> ⚠️ Celui-ci, le linter ne le voit **pas** : `npm run lint` passe sans rien dire. Seule ta vigilance (pas de `push`, de `splice`, ni de `items[0] = ...` sur un état) te protège.

---

## Bug 4 : un appel au lieu d'une fonction

### Réponse

**Prédiction :** dès le chargement, **la page devient blanche** (tout `App` disparaît, pas seulement le bouton) et la console affiche l'erreur : *« Too many re-renders. React limits the number of renders to prevent an infinite loop. »* Tu n'as même pas le temps de cliquer.

**Raison courte :** `onClick={setCount(count + 1)}` **appelle** `setCount` pendant le rendu, au lieu de donner une fonction à `onClick`. Cet appel change l'état, donc React redessine, donc il rappelle `setCount`, donc il redessine... C'est une boucle infinie, que React coupe avec une erreur (Chapitre 4, section 2).

### Correction

```jsx
import { useState } from "react";

export default function Bug4() {
  const [count, setCount] = useState(0);

  // On donne une FONCTION à onClick : React l'appellera au clic, pas pendant le rendu.
  return <button onClick={() => setCount(count + 1)}>Compteur : {count}</button>;
}
```

> 💡 Le linter le signale : *« Cannot call setState during render »*.

---

## Bug 5 : trois `setCount` d'affilée

### Réponse

**Prédiction :** après un clic, le bouton affiche `Compteur : 1` (et non 3). Après deux clics, `Compteur : 2`.

**Raison courte :** l'état est un **instantané**. Pendant tout le gestionnaire, `count` vaut 0. Les trois lignes demandent donc trois fois « mets 0 + 1 », c'est-à-dire 1 (Chapitre 4, section 3).

### Correction

Pour obtenir 3, donne une **fonction** au setter. React la rappelle avec la valeur la plus à jour, en enchaînant les trois appels : 0 → 1 → 2 → 3.

```jsx
import { useState } from "react";

export default function Bug5() {
  const [count, setCount] = useState(0);

  function addThree() {
    // La forme fonction : React passe à chaque appel la valeur la plus à jour.
    setCount((current) => current + 1);
    setCount((current) => current + 1);
    setCount((current) => current + 1);
  }

  return <button onClick={addThree}>Compteur : {count}</button>;
}
```

Un clic : `3`. Deux clics : `6`. (Si le but est seulement « +3 », `setCount(count + 3)` suffit aussi.)

---

## Bug 6 : un hook dans un `if`

### Réponse

**Prédiction :** au chargement, tout va bien : le bouton « Ouvrir » s'affiche. Au clic, **la page devient blanche**. La console affiche d'abord un avertissement *« React has detected a change in the order of Hooks called by Bug6 »*, puis l'erreur *« Rendered more hooks than during the previous render. »*

**Raison courte :** React retrouve chaque état grâce à l'**ordre** des appels de hooks. Au premier rendu, `open` vaut `false` : un seul `useState` est appelé. Après le clic, `open` vaut `true` : deux `useState` sont appelés. L'ordre a changé d'un rendu à l'autre, React s'y perd (Chapitre 4, section 9).

C'est le seul bug que le linter classe en **erreur** (les autres sont des avertissements) : `npm run lint` affiche *« React Hook "useState" is called conditionally »*, avant même que tu lances la page.

### Correction

Les hooks remontent **tout en haut**, sans condition. C'est l'**affichage** qui dépend de `open`, pas l'appel du hook.

```jsx
import { useState } from "react";

export default function Bug6() {
  // Les deux hooks sont appelés à CHAQUE rendu, tout en haut, dans le même ordre.
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");

  // C'est l'AFFICHAGE qui dépend de `open`, pas l'appel du hook.
  if (open) {
    return (
      <div>
        <label htmlFor="note">Ta note</label>
        <input id="note" value={note} onChange={(event) => setNote(event.target.value)} />
      </div>
    );
  }

  return <button onClick={() => setOpen(true)}>Ouvrir</button>;
}
```

(Dans l'énoncé, `note` et `setNote` n'étaient jamais utilisés : le linter le signalait aussi. Ici, ils servent à une petite zone de note qui s'ouvre au clic. Le `if` est autorisé, car il ne contient plus de hook et il est placé avant le `return`.)

---

## Bug 7 : une `value` sans `onChange`

### Réponse

**Prédiction :** le champ affiche « Aragorn », mais **tu ne peux pas taper** dedans : chaque frappe est aussitôt annulée. La console affiche l'avertissement : *« You provided a `value` prop to a form field without an `onChange` handler. This will render a read-only field. If the field should be mutable use `defaultValue`. Otherwise, set either `onChange` or `readOnly`. »*

**Raison courte :** avec `value`, le champ devient **contrôlé** : il affiche exactement ce que dit React, ici le texte fixe `"Aragorn"`. Sans `onChange`, rien ne met jamais cette valeur à jour (Chapitre 4, section 4).

### Correction

La valeur vient de l'état, et `onChange` met l'état à jour à chaque frappe :

```jsx
import { useState } from "react";

export default function Bug7() {
  const [name, setName] = useState("Aragorn");

  return <input value={name} onChange={(event) => setName(event.target.value)} />;
}
```

(Si le champ devait vraiment être en lecture seule, l'avertissement te donne l'autre sortie : ajouter l'attribut `readOnly`. Quant à `defaultValue`, il sert aux champs « non contrôlés », que ce cours n'utilise pas.)

---

## Bug 8 : une prop copiée dans l'état

### Réponse

**Prédiction :** au départ, `Carte : 10 PV (le parent envoie 10)`. Après un clic : `Carte : 10 PV (le parent envoie 15)`. Après deux : `Carte : 10 PV (le parent envoie 20)`. La carte reste bloquée à 10. Aucune erreur, aucun avertissement.

**Raison courte :** `useState(health)` n'utilise `health` que comme valeur de **départ**, au premier rendu. Ensuite, `h` garde sa propre valeur, et rien ne la change. La prop, elle, suit bien le parent (Chapitre 4, section 7).

### Correction

La carte n'a besoin d'aucun état : elle affiche la prop directement.

```jsx
import { useState } from "react";

// La carte n'a pas besoin d'état : elle affiche la prop telle qu'elle arrive.
function Card({ health }) {
  return <p>Carte : {health} PV (le parent envoie {health})</p>;
}

export default function Bug8() {
  const [health, setHealth] = useState(10);

  return (
    <div>
      <button onClick={() => setHealth(health + 5)}>Soigner</button>
      <Card health={health} />
    </div>
  );
}
```

Deux clics : `Carte : 20 PV (le parent envoie 20)`. (Copier une prop dans l'état n'est correct que si c'est voulu, et alors on l'appelle `initialHealth`.)

---

## Récapitulatif

| Bug | Ce qu'on voit | Cause | Le linter le voit ? |
|-----|---------------|-------|---------------------|
| 1 | Écran figé à 25 | Variable ordinaire au lieu d'un état | Oui (avertissement) |
| 2 | Écran figé, puis rattrapage | Objet d'état modifié en place | Oui (avertissement) |
| 3 | Écran figé, puis rattrapage | Tableau d'état modifié avec `push` | **Non** |
| 4 | Page blanche dès le chargement | `onClick={appel()}` au lieu d'une fonction | Oui (avertissement) |
| 5 | +1 au lieu de +3 | L'état est un instantané | Non (ce n'est pas une faute de règle) |
| 6 | Page blanche au clic | Hook dans un `if` | Oui (**erreur**) |
| 7 | Impossible de taper | `value` sans `onChange` | Non, mais la console avertit |
| 8 | Carte bloquée à 10 | Prop copiée dans l'état | Non |

Morale : **lance `npm run lint` souvent**, mais ne compte pas que sur lui. Trois de ces bugs passent sans un mot.

---

## Q1 : Qu'est-ce qui déclenche un nouveau rendu ?

### Réponse

**Raison courte :** un composant est redessiné (React rappelle sa fonction) dans deux situations :

1. **Son état change** : tu appelles un setter (`setHealth(15)`) avec une valeur **différente** de l'actuelle.
2. **Son parent se redessine** : quand un composant est redessiné, ses enfants le sont aussi, et reçoivent leurs props à jour.

(Il y a bien sûr le tout premier rendu, quand le composant apparaît à l'écran.)

Ce qui **ne** déclenche **pas** de rendu : modifier une variable ordinaire (Bug 1), modifier un objet d'état en place (Bugs 2 et 3), écrire dans la console.

### Démonstration

```jsx
import { useState } from "react";

function Child({ value }) {
  console.log("Child redessiné avec", value);
  return <p>{value}</p>;
}

export default function Parent() {
  const [count, setCount] = useState(0);
  console.log("Parent redessiné");

  return (
    <div>
      {/* Situation 1 : l'état de Parent change → Parent est redessiné */}
      <button onClick={() => setCount(count + 1)}>+1</button>
      {/* Situation 2 : Parent est redessiné → Child aussi */}
      <Child value={count} />
    </div>
  );
}
```

(En développement, le `StrictMode` affiche chaque message deux fois : c'est normal, il appelle les composants deux fois exprès.)

---

## Q2 : Pourquoi `hero.health = ...; setHero(hero)` ne redessine-t-il rien ?

### Réponse

**Raison courte :** React compare **l'ancienne valeur et la nouvelle** pour savoir s'il doit redessiner. Pour un objet ou un tableau, il ne regarde pas le contenu : il vérifie si c'est **le même objet** (la même « boîte » en mémoire). Avec `hero.health = ...; setHero(hero)`, c'est la même boîte, juste modifiée : React conclut « rien n'a changé ».

La copie `{ ...hero, health: ... }` fabrique une **nouvelle** boîte. Ce n'est plus le même objet : React redessine.

### Démonstration

```javascript
const hero = { name: "Aragorn", health: 25 };

const same = hero;
same.health = 15;
console.log(same === hero);   // true  : même objet (et hero.health vaut 15 aussi !)

const copy = { ...hero, health: 5 };
console.log(copy === hero);   // false : nouvel objet
console.log(hero.health);     // 15    : l'original n'a pas bougé
```

C'est pour ça qu'on dit « ne modifie jamais l'état en place » : la modification passe **inaperçue**, puis ressort au moment où tu ne t'y attends pas (le « rattrapage » du Bug 2).

---

## Q3 : Que vaut `count` juste après `setCount(count + 1)` ?

### Réponse

**Raison courte :** il vaut **toujours l'ancienne valeur**. Si `count` valait 0, `console.log(count)` affiche `0`. L'état est un **instantané** : pendant un rendu (et dans les gestionnaires créés par ce rendu), `count` ne change jamais. `setCount` ne modifie pas la variable : il demande à React un **prochain** rendu, dans lequel `count` vaudra 1.

### Démonstration

```jsx
function handleClick() {
  setCount(count + 1);
  console.log(count);   // 0 : la photo de ce rendu
}
// Au rendu suivant, le composant est rappelé et `count` vaut 1.
```

---

## Q4 : Quand utiliser `setX((current) => ...)` plutôt que `setX(valeur)` ?

### Réponse

**Raison courte :** quand le **nouvel état se calcule à partir de l'ancien** et que :

- tu fais **plusieurs appels** du setter dans le même gestionnaire (Bug 5) ;
- ou l'appel est **retardé** (un minuteur `setTimeout`) : entre le clic et l'appel, l'état a pu changer, et la valeur que tu avais en main est périmée.

Dans ces cas, `current` est toujours la valeur la plus à jour.

`setX(valeur)` reste sûr quand la nouvelle valeur **ne dépend pas** de l'ancienne (`setOpen(true)`, `setName("")`), ou quand c'est l'**unique** appel d'un gestionnaire qui s'exécute tout de suite (`setHeroes(heroes.filter(...))` dans un clic).

### Démonstration

```jsx
// ❌ Trois fois « 0 + 1 » → 1
setCount(count + 1);
setCount(count + 1);
setCount(count + 1);

// ✅ 0 → 1 → 2 → 3
setCount((current) => current + 1);
setCount((current) => current + 1);
setCount((current) => current + 1);

// ✅ Pas besoin de la forme fonction : la valeur ne dépend pas de l'ancienne
setOpen(true);
```

Beaucoup de développeurs prennent l'habitude d'utiliser la forme fonction **dès** que l'ancien état compte : c'est ce que fait la démo `tavern-vivante`. Le Chapitre 4.5 explique le mécanisme (le regroupement des mises à jour).

---

## Q5 : Deux composants frères ont besoin de la même donnée modifiable

### Réponse

**Raison courte :** on **remonte l'état** dans leur **plus proche parent commun**. Le parent :

- passe la **valeur** aux deux frères, par les props ;
- passe au frère qui doit la modifier une **fonction** (par convention, une prop qui commence par `on`, comme `onSelect`).

Le frère qui modifie **appelle** cette fonction. C'est le parent qui change son état, puis il se redessine, et les deux frères reçoivent la nouvelle valeur. Un enfant ne modifie jamais directement les données de son parent (Chapitre 4, section 8).

### Démonstration

```jsx
import { useState } from "react";

function HeroPicker({ selectedId, onSelect }) {
  return (
    <div>
      <button onClick={() => onSelect(1)} disabled={selectedId === 1}>Aragorn</button>
      <button onClick={() => onSelect(2)} disabled={selectedId === 2}>Gandalf</button>
    </div>
  );
}

function HeroDetails({ selectedId }) {
  return <p>Héros choisi : n° {selectedId}</p>;
}

export default function App() {
  // L'état vit dans le parent commun des deux frères.
  const [selectedId, setSelectedId] = useState(1);

  return (
    <>
      <HeroPicker selectedId={selectedId} onSelect={setSelectedId} />
      <HeroDetails selectedId={selectedId} />
    </>
  );
}
```

Les données **descendent** par les props, les événements **remontent** par des fonctions.

---

## Q6 : Pourquoi ne pas stocker `aliveCount` dans un état ?

### Réponse

**Raison courte :** parce qu'il se **calcule** à partir de `heroes`. Le stocker, c'est créer une deuxième source de vérité qu'il faut garder synchronisée à la main : à chaque blessure, soin, ajout ou renvoi, il faudrait penser à mettre `aliveCount` à jour. Le jour où tu oublies un cas, l'affichage ment.

Calculé à chaque rendu, il est **toujours juste**, et ce calcul ne coûte presque rien.

### Démonstration

```jsx
// ❌ Deux états à synchroniser : ici, on a oublié aliveCount dans removeHero
const [heroes, setHeroes] = useState(initialHeroes);
const [aliveCount, setAliveCount] = useState(3);

function removeHero(id) {
  setHeroes(heroes.filter((hero) => hero.id !== id));
  // ...et aliveCount affiche toujours 3 !
}

// ✅ Une seule source de vérité, le reste se calcule
const [heroes, setHeroes] = useState(initialHeroes);
const aliveCount = heroes.filter((hero) => hero.health > 0).length;
```

**Règle :** l'état est réservé à ce que tu ne peux **pas** déduire d'autre chose. Ce qui se calcule se calcule.
