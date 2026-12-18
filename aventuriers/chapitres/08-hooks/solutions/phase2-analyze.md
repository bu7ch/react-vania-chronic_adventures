# Phase 2 Solutions : ANALYZE (Analyser)

> ✋ Ne lis ce fichier qu'**après** avoir fait tes prédictions et testé les huit extraits toi-même.

Chaque extrait a été exécuté **avec le `StrictMode`** du `main.jsx` par défaut, donc en développement. Quand la production se comporte autrement, c'est précisé. L'avis du linter est celui de `npx oxlint src/BugN.jsx`, lancé sur l'extrait seul.

Pour chaque extrait : la **prédiction** (ce qui se passe vraiment), la **raison**, la **correction** complète, et la section du chapitre qui en parle. Les six questions viennent ensuite. Ta correction est écrite autrement, mais le symptôme a disparu et le linter se tait ? Elle est sans doute juste aussi. Une exception : le Bug 8 réparé par une garde seule. Le symptôme disparaît, mais la faute reste ([Q5](#q5--la-garde-seule-pour-le-bug-8)).

Les autres corrigés de la quête : [Phase 1, les règles](./phase1-regles.md), [Phase 3](./phase3-evaluate.md), [Phase 4](./phase4-create/README.md).

---

## Bug 1 : la dépendance oubliée

### Réponse

**Prédiction :** tu attends deux secondes, la vie passe de 10 à 12. Tu allumes le feu de camp : l'écran promet « +10 par seconde ». Trois secondes plus tard, la vie vaut **15**. Elle monte toujours d'un point à la fois. La console est vide.

Le linter a tout vu : `React Hook useEffect has a missing dependency: 'amount'` (règle `exhaustive-deps`).

**Raison courte :** l'effet lit `amount`, mais ne le déclare pas. Il ne se relance donc pas quand `amount` change. Le minuteur du premier rendu continue, avec la fonction de ce rendu-là, où `amount` vaut 1 ([section 5, « Les dépendances exactes »](../README.md#les-dépendances-exactes)).

### Correction

Le paramètre lu par l'effet entre dans le tableau.

```jsx
import { useEffect, useState } from "react";

// 🔥 Chaque seconde, le héros récupère `amount` points de vie.
function useRest(amount, setHealth) {
  useEffect(() => {
    const timerId = setInterval(() => {
      setHealth((current) => Math.min(100, current + amount));
    }, 1000);
    return () => clearInterval(timerId);
  }, [amount, setHealth]);
}

export default function Bug1() {
  const [health, setHealth] = useState(10);
  const [amount, setAmount] = useState(1);
  useRest(amount, setHealth);

  return (
    <section>
      <p>Vie : {health} / 100</p>
      <p>Repos : +{amount} par seconde</p>
      <button type="button" onClick={() => setAmount(10)}>
        Allumer un feu de camp (+10)
      </button>
    </section>
  );
}
```

La même scène donne maintenant **42** : 12, puis trois fois 10. Le nettoyage était déjà là. Il arrête l'ancien minuteur, et un nouveau part avec le bon nombre.

---

## Bug 2 : l'état cru partagé

### Réponse

**Prédiction :** tu achètes trois lanternes. La bourse affiche toujours **100** pièces d'or. Le bouton, lui, finit par dire « Plus assez d'or ». Rien à la console, rien au linter.

**Raison courte :** il y a **deux** bourses. `Header` appelle `usePurse`, `Shop` aussi : deux appels, deux états. Seule la bourse de la boutique se vide ([section 4](../README.md#4-chacun-son-état)).

### Correction

Un seul appel, dans le parent, puis des props. `usePurse` ne bouge pas.

```jsx
import { useState } from "react";

function usePurse() {
  const [gold, setGold] = useState(100);

  function spend(price) {
    if (gold >= price) setGold(gold - price);
  }

  return { gold, spend };
}

function Header({ gold }) {
  return <p>Bourse : {gold} pièces d'or</p>;
}

function Shop({ gold, onSpend }) {
  return (
    <button type="button" onClick={() => onSpend(30)}>
      {gold >= 30 ? "Acheter une lanterne (30)" : "Plus assez d'or"}
    </button>
  );
}

export default function Bug2() {
  const { gold, spend } = usePurse();

  return (
    <section>
      <Header gold={gold} />
      <Shop gold={gold} onSpend={spend} />
    </section>
  );
}
```

Trois achats : 70, 40, 10. Le bouton et l'en-tête lisent le même nombre.

---

## Bug 3 : le hook dans une condition

### Réponse

**Prédiction :** tu avances deux fois, tu actives la sauvegarde, et la page devient **vide**. Le premier message rouge commence par `React has detected a change in the order of Hooks`. Son tableau montre deux hooks avant ton clic (`useState`, `useState`), et trois après (`useState`, `useState`, `useEffect`). Une erreur suit : `Rendered more hooks than during the previous render.`

Le linter refuse avant même le clic : `React Hook "useSave" is called conditionally` (règle `rules-of-hooks`).

**Raison courte :** React reconnaît les hooks à leur **ordre**, pas à leur nom. Un composant doit appeler les mêmes, dans le même ordre, à chaque rendu. Le `if` en ajoute un en cours de route ([section 5, « La condition est dans l'effet »](../README.md#la-condition-est-dans-leffet)).

### Correction

Le hook est appelé toujours. La condition passe **dans** l'effet, et devient un paramètre de plus.

```jsx
import { useEffect, useState } from "react";

function useSave(key, value, enabled) {
  useEffect(() => {
    if (!enabled) return;
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value, enabled]);
}

export default function Bug3() {
  const [steps, setSteps] = useState(0);
  const [autoSave, setAutoSave] = useState(false);

  useSave("bug-08:pas", steps, autoSave);

  return (
    <section>
      <p>Pas dans le donjon : {steps}</p>
      <button type="button" onClick={() => setSteps(steps + 1)}>
        Avancer
      </button>
      <button type="button" onClick={() => setAutoSave(!autoSave)}>
        Sauvegarde : {autoSave ? "oui" : "non"}
      </button>
    </section>
  );
}
```

La sauvegarde reste facultative. `enabled` est lu par l'effet, donc il entre dans les dépendances : l'activer écrit tout de suite le nombre de pas. La désactiver n'efface rien. Le registre garde le dernier nombre écrit.

---

## Bug 4 : le nettoyage oublié

### Réponse

**Prédiction :** la clé seule s'efface bien après 3 secondes. Avec la corde, prise deux secondes après la clé, le second message ne reste qu'**une** seconde. Rien à la console, rien au linter.

**Raison courte :** c'est le minuteur de la **clé** qui a effacé la corde. Personne ne l'a annulé quand le message a changé. Il sonne trois secondes après la clé, et vide le message, quel qu'il soit ([section 5, « Le nettoyage oublié »](../README.md#le-nettoyage-oublié)).

### Correction

On garde le numéro du minuteur, et le nettoyage l'annule.

```jsx
import { useEffect, useState } from "react";

// 📜 Efface le message au bout de 3 secondes.
function useFadingMessage(message, setMessage) {
  useEffect(() => {
    if (message === "") return;
    const timerId = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(timerId);
  }, [message, setMessage]);
}

export default function Bug4() {
  const [message, setMessage] = useState("");
  useFadingMessage(message, setMessage);

  return (
    <section>
      <button type="button" onClick={() => setMessage("Tu ramasses une clé.")}>
        Prendre la clé
      </button>
      <button type="button" onClick={() => setMessage("Tu ramasses une corde.")}>
        Prendre la corde
      </button>
      <p>{message}</p>
    </section>
  );
}
```

La corde reste maintenant 3 secondes entières.

---

## Bug 5 : la clé en double

### Réponse

**Prédiction :** tu prends l'arc, et tout semble juste : « Arme : arc », « Lieu : forêt ». Tu recharges : **« Lieu : arc »**. Le registre n'a qu'un tiroir, `bug-08:choix`. Dans l'autre sens, tu entres dans la grotte, tu recharges, et ton arme est une **grotte**. Rien à la console, rien au linter.

**Raison courte :** les deux appels ont deux états séparés, donc l'écran est juste. Mais ils écrivent sous la **même clé** : le dernier qui écrit gagne, et au rechargement les deux relisent la même valeur.

### Correction

Une clé par donnée. Le hook, lui, n'avait rien à se reprocher.

```jsx
import { useEffect, useState } from "react";

function readSave(key, start) {
  try {
    const text = localStorage.getItem(key);
    return text === null ? start : JSON.parse(text);
  } catch {
    return start;
  }
}

// 💾 Un état qui se relit et se sauvegarde tout seul.
function useSavedState(key, start) {
  const [value, setValue] = useState(() => readSave(key, start));

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

export default function Bug5() {
  const [weapon, setWeapon] = useSavedState("bug-08:arme", "épée");
  const [place, setPlace] = useSavedState("bug-08:lieu", "forêt");

  return (
    <section>
      <p>Arme : {weapon}</p>
      <p>Lieu : {place}</p>
      <button type="button" onClick={() => setWeapon("arc")}>
        Prendre l'arc
      </button>
      <button type="button" onClick={() => setPlace("grotte")}>
        Entrer dans la grotte
      </button>
    </section>
  );
}
```

**Avant de vérifier, supprime toutes les clés en `bug-08:`, puis recharge.** Supprimer seulement `bug-08:choix` ne suffit pas. Pendant que tu corrigeais, la page est restée ouverte, avec sa mauvaise valeur en mémoire. Vite y a appliqué ton changement, et elle a aussitôt écrit cette valeur sous tes **nouvelles** clés. Tu croirais ta correction fausse, alors qu'elle est juste.

Ensuite : épée et forêt au départ. Prends l'arc, recharge : arc et forêt.

---

## Bug 6 : la lecture dans un effet

### Réponse

**Prédiction :** tu ramasses deux gemmes, et le registre contient 2. Tu recharges : l'écran affiche **0**, et le registre aussi. Les gemmes sont perdues pour de bon. En production, c'est pareil.

Le linter avertit, sans parler de la perte : `Calling setState synchronously within an effect can trigger cascading renders` (règle `set-state-in-effect`). En clair : changer un état directement dans un effet provoque un rendu de plus. Son conseil est le bon, car il propose d'« initialiser l'état directement ».

**Raison courte :** au premier affichage, `count` vaut 0. Les effets passent ensuite, dans l'ordre où ils sont écrits. `useSave` **écrit** d'abord ce 0 sur la sauvegarde, puis le second effet **lit** : il ne trouve plus que 0.

### Correction

La lecture part dans `useState`, et le second effet disparaît.

```jsx
import { useEffect, useState } from "react";

function readSave(key, start) {
  try {
    const text = localStorage.getItem(key);
    return text === null ? start : JSON.parse(text);
  } catch {
    return start;
  }
}

function useSave(key, value) {
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
}

function useSavedCount(key) {
  const [count, setCount] = useState(() => readSave(key, 0));
  useSave(key, count);

  return [count, setCount];
}

export default function Bug6() {
  const [gems, setGems] = useSavedCount("bug-08:gemmes");

  return (
    <section>
      <p>Gemmes : {gems}</p>
      <button type="button" onClick={() => setGems(gems + 1)}>
        Ramasser une gemme
      </button>
    </section>
  );
}
```

Dès le premier rendu, `count` vaut 2. `useSave` écrit 2 par-dessus 2 : rien n'est perdu. Attention, supprimer l'effet **sans** déplacer la lecture ne répare rien : `count` repartirait toujours de 0.

---

## Bug 7 : le hook sans `use`

### Réponse

**Prédiction :** tu fouilles deux fois, et l'écran affiche 20. Le registre, lui, ne contient **aucune** clé `bug-08:or`. À chaque clic, la console affiche `Invalid hook call`.

Le linter désigne la fonction : `React Hook "useEffect" is called in function "saveGold" that is neither a React function component nor a custom React Hook function` (règle `rules-of-hooks`).

**Raison courte :** `saveGold` appelle `useEffect` : c'est un hook. Mais elle est appelée dans un **gestionnaire**, où les hooks sont interdits. Son auteur ne s'est pas méfié, car le nom ne dit rien. Avec `useSaveGold` dans `handleFind`, n'importe qui aurait levé un sourcil ([section 3](../README.md#3-un-hook-ou-une-simple-fonction-)).

### Correction

Le hook reçoit son vrai nom, et monte au niveau du composant.

```jsx
import { useEffect, useState } from "react";

// 💾 Range l'or dans le registre.
function useSaveGold(gold) {
  useEffect(() => {
    localStorage.setItem("bug-08:or", JSON.stringify(gold));
  }, [gold]);
}

export default function Bug7() {
  const [gold, setGold] = useState(0);
  useSaveGold(gold);

  function handleFind() {
    setGold(gold + 10);
  }

  return (
    <section>
      <p>Or : {gold}</p>
      <button type="button" onClick={handleFind}>
        Fouiller (+10)
      </button>
    </section>
  );
}
```

Le registre suit chaque fouille. L'autre bonne correction, sans hook, est dans la réponse à la Q4.

---

## Bug 8 : le minuteur lancé pendant le rendu

### Réponse

**Prédiction :** une seule attaque donne **2** ripostes, et la vie tombe à 90. Avec la lanterne allumée pendant l'attente, **4** ripostes, et la vie tombe à 80. En production, ce serait 1 et 2. Rien à la console, rien au linter.

**Raison courte :** `setTimeout` est appelé dans le corps du hook, donc **à chaque rendu** où la phase vaut `"riposte"`. `StrictMode` rend deux fois : deux minuteurs. La lanterne provoque un nouveau rendu, rendu deux fois lui aussi : deux de plus.

### Correction

Le minuteur va dans un effet. La condition est dedans, le nettoyage aussi.

```jsx
import { useEffect, useReducer, useState } from "react";

const initialState = { phase: "fight", health: 100, strikes: 0 };

function combatReducer(state, action) {
  switch (action.type) {
    case "attack":
      return { ...state, phase: "riposte" };
    case "riposte":
      return { phase: "fight", health: state.health - 5, strikes: state.strikes + 1 };
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

// 👹 Le monstre frappe 2 secondes après ton coup.
function useMonsterTurn(phase, dispatch) {
  useEffect(() => {
    if (phase !== "riposte") return;
    const timerId = setTimeout(() => dispatch({ type: "riposte" }), 2000);
    return () => clearTimeout(timerId);
  }, [phase, dispatch]);
}

export default function Bug8() {
  const [state, dispatch] = useReducer(combatReducer, initialState);
  const [lanternOn, setLanternOn] = useState(false);
  useMonsterTurn(state.phase, dispatch);

  return (
    <section>
      <p>
        Vie : {state.health} / 100 · Ripostes reçues : {state.strikes}
      </p>
      <button type="button" onClick={() => dispatch({ type: "attack" })}>
        Attaquer
      </button>
      <button type="button" onClick={() => setLanternOn(!lanternOn)}>
        {lanternOn ? "Éteindre la lanterne" : "Allumer la lanterne"}
      </button>
    </section>
  );
}
```

Avec ou sans lanterne : une attaque, une riposte, 95 points de vie. Allumer la lanterne provoque toujours un rendu, mais ni `phase` ni `dispatch` n'ont changé : l'effet ne se relance pas.

---

## Récapitulatif

| Bug | La faute | Le premier indice | Linter | Le remède |
|-----|----------|-------------------|--------|-----------|
| 1 | Une dépendance oubliée | Le linter, puis l'écran | `exhaustive-deps` | `[amount, setHealth]` |
| 2 | Un état cru partagé | L'écran : deux parties se contredisent | Rien | Un seul appel, puis des props |
| 3 | Un hook dans un `if` | Le linter, puis la page vide et la console | `rules-of-hooks` | La condition dans l'effet |
| 4 | Un nettoyage oublié | L'écran, si tu cliques vite | Rien | `clearTimeout` |
| 5 | Une clé en double | Le registre, puis l'écran après un rechargement | Rien | Une clé par donnée |
| 6 | Une lecture dans un effet | Le linter, puis l'écran et le registre après un rechargement | `set-state-in-effect` | Lire dans `useState` |
| 7 | Un hook sans `use` | Le linter, puis la console et le registre | `rules-of-hooks` | Le nommer, et l'appeler au bon endroit |
| 8 | Un minuteur pendant le rendu | L'écran | Rien | Un effet, sa condition, son nettoyage |

---

## Q1 : « J'écris l'or dans le registre, et les deux bourses seront d'accord »

### Réponse

**Raison courte :** non, l'en-tête ne change pas. Écrire dans le registre ne provoque **aucun rendu**. React ne surveille pas ce tiroir. Et même redessiné, `Header` lirait toujours son propre état, resté à 100.

Au mieux, les deux bourses seraient d'accord après un rechargement, si chacune relisait le registre au départ. Puis elles se sépareraient dès le premier achat.

**Le contexte plutôt que les props ?** Quand les composants qui ont besoin de l'or sont nombreux, ou loin les uns des autres. Ici, `Header` et `Shop` sont deux enfants directs de `Bug2` : les props sont plus simples.

---

## Q2 : La vieille valeur et le vieux minuteur

### Réponse

- **Le Bug 1 garde une vieille valeur.** Son minuteur est bien nettoyé, mais jamais relancé. Sa fonction utilise toujours `amount` à 1.
- **Le Bug 4 laisse tourner un vieux minuteur.** Ses dépendances sont justes. Il lui manque le nettoyage.

**Pourquoi le linter n'en voit-il qu'un ?** Pour le Bug 1, il compare deux listes : les valeurs lues par l'effet, et le tableau. C'est mécanique. Pour le Bug 4, il faudrait deviner ton **intention**. Un minuteur doit parfois aller au bout, même si le message a changé. Le linter ne sait pas ce que tu voulais. Toi, si.

---

## Q3 : Échanger les deux effets du Bug 6

### Réponse

**Raison courte :** au premier affichage, `StrictMode` lance les effets, les nettoie, puis les **relance**. Deux passages, avec le même rendu, donc avec `count` à 0 :

1. Premier passage : le premier effet lit 2 et demande un nouvel état. Il n'est pas encore appliqué. Le second effet écrit **0**.
2. Second passage : le premier effet lit... 0. Le second écrit 0.

Tout est perdu. En production, il n'y a qu'un passage. Le registre contient 0 un court instant, puis le rendu suivant y remet 2.

**Faut-il retirer `StrictMode` ?** Non. Il a révélé un code qui ne tient que par chance : il dépend de l'ordre des effets, et il écrit une valeur fausse avant la bonne.

**La lecture au départ** règle tout à la fois. `count` a la bonne valeur dès le premier rendu. L'effet n'écrit donc jamais une valeur fausse, et l'ordre ne compte plus. C'est ce que fait `loadCombat` pour ton combat.

---

## Q4 : Où appeler un hook, et deux façons de réparer le Bug 7

### Réponse

**La règle, en une phrase :** un hook s'appelle au niveau le plus haut d'un composant ou d'un autre hook, jamais dans un `if`, une boucle ou un gestionnaire.

**Avec un hook :** `useSaveGold(gold)`, sous l'état. C'est la correction montrée plus haut. Le registre suit l'or, **quelle que soit** la cause du changement.

**Sans hook :** `saveGold` écrit directement, sans `useEffect`. Ce n'est plus un hook, son nom redevient juste, et le gestionnaire a le droit de l'appeler :

```jsx
import { useState } from "react";

// 💾 Range l'or dans le registre. Plus aucun hook dedans : le nom est juste.
function saveGold(gold) {
  localStorage.setItem("bug-08:or", JSON.stringify(gold));
}

export default function Bug7() {
  const [gold, setGold] = useState(0);

  function handleFind() {
    setGold(gold + 10);
    saveGold(gold + 10);
  }

  return (
    <section>
      <p>Or : {gold}</p>
      <button type="button" onClick={handleFind}>
        Fouiller (+10)
      </button>
    </section>
  );
}
```

**Laquelle préférer ?** Les deux se défendent.

- La première résiste mieux aux ajouts. Le jour où un achat dépense de l'or, il n'y a rien à écrire de plus.
- La seconde est plus directe, mais il faut penser à `saveGold` à **chaque** endroit qui change l'or.

Une petite différence au rechargement : l'or de l'écran repart de 0 dans les deux cas. Le hook écrit aussitôt ce 0 dans le registre. La simple fonction laisse l'ancien nombre jusqu'à la prochaine fouille.

---

## Q5 : La garde seule, pour le Bug 8

### Réponse

**Raison courte :** non, ce n'est pas réparé. Le symptôme est caché, tant que tu ne rejoues pas aussitôt.

Suis les minuteurs, en secondes depuis la première attaque :

| Moment | Ce qui se passe |
|--------|-----------------|
| 0 | Première attaque. Des minuteurs partent, pour 2 secondes |
| 1 | La lanterne provoque un rendu. D'autres minuteurs partent, pour 2 secondes aussi |
| 2 | Les premiers sonnent : une riposte passe, la garde refuse les suivantes. Tu attaques de nouveau |
| 3 | Les minuteurs de la lanterne sonnent. La phase vaut `"riposte"` : la garde **accepte** |

La deuxième riposte arrive **1 seconde** après l'attaque, au lieu de 2.

**À quoi sert la garde ?** Elle protège les **règles** : pas de riposte hors de son tour, d'où qu'elle vienne. **Ce qu'elle ne peut pas faire :** annuler un minuteur, ni distinguer une vieille riposte d'une bonne. Les deux actions sont identiques. Garde les deux protections : le nettoyage, et la garde.

---

## Q6 : Le tri

### Réponse

| Où se voit le premier indice ? | Bugs |
|--------------------------------|------|
| Chez le linter | 1, 3, 6 et 7 |
| À l'écran | 2, 4 et 8 |
| Dans le registre | 5 : deux données, un seul tiroir |
| Dans la console | 3 et 7 la remplissent aussi, mais seulement au clic |

**Seulement après un rechargement**, à l'écran : les Bugs 5 et 6. Le registre du Bug 5 montre pourtant l'indice dès l'ouverture.

**Selon le moment où tu cliques :** le Bug 4 toujours, car il faut prendre la corde avant la fin des 3 secondes. Le Bug 8 en partie : il frappe trop dans tous les cas en développement, et encore plus si tu touches à la lanterne pendant l'attente.

**Une liste possible**, la tienne peut différer :

1. Lancer le linter, et lire ses messages en entier.
2. Recharger la page, et vérifier que tout est revenu.
3. Regarder le registre : une clé par donnée, la bonne valeur.
4. Cliquer vite, et pendant les attentes.
5. Compter les appels du hook. Deux appels, deux états : est-ce ce que je veux ?
