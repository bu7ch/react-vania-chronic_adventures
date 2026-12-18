# Chapitre 8 : Les hooks personnalisés, les techniques de l'aventurier

Au Chapitre 7, tu as commencé **ton jeu**. Il a des règles claires, mais il lui manque trois choses. Recharger la page efface le combat. Le monstre riposte dans l'instant, sans te laisser le temps de trembler. Et il n'y a qu'un seul adversaire. Ce chapitre et sa quête règlent les trois.

En chemin, ton composant va grossir, puis se répéter. Tu apprendras alors à ranger une logique dans une fonction à toi : un **hook personnalisé**. Un aventurier qui refait souvent le même geste finit par lui donner un nom, et c'est une **technique**. Un hook personnalisé, c'est pareil : un geste de React que tu nommes pour t'en resservir, ou pour ne plus avoir à y penser.

Il n'y a aucune magie là-dedans : du code va changer de place, et le jeu fera exactement la même chose. Tu apprendras aussi **quand ne pas** écrire de hook, et c'est aussi important.

**Durée :** 2 h de lecture et de pratique, puis la quête (6-7 h).
**Prérequis :** le [Chapitre 7](../07-combat/README.md) et la Quête 7. Trois idées du [Chapitre 6](../06-effets/README.md) reviennent sans cesse : les dépendances d'un effet, son nettoyage, et l'initialisation paresseuse.

> ⚠️ **N'ouvre pas `projets-exemples/combat-hooks/` avant d'avoir fini la Phase 1 de la [Quête 8](./quete-8.md).** Ce dossier en est la réponse. Ce chapitre en cite quelques extraits, et te laisse écrire le reste. Tu peux ouvrir `combat-encombre/` tout de suite : c'est notre point de départ.

---

## 1. Le constat : un composant encombré

Le dossier [`projets-exemples/combat-encombre/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/08-hooks/projets-exemples/combat-encombre) contient le combat d'Odalie, avec deux nouveautés : une sauvegarde, et un monstre qui prend son temps. Crée un projet Vite, remplace son `src/index.css` par [celui du Chapitre 2](../02-react-vania/code-demo/index.css), copie les six fichiers du dossier dans `src/`, et joue.

Attaque : ton coup porte tout de suite, mais Gratte-Pierre « prépare sa riposte », et frappe une seconde plus tard. Change le « Rythme de la riposte ». Puis **recharge la page** (F5) au milieu du combat : les vies, le tour, le journal et le rythme sont encore là. Laisse `mon-rpg` de côté pour l'instant : tu le feras évoluer dans la quête.

### Un tour en deux temps

Au Chapitre 7, une seule action contenait ton coup **et** la riposte. Impossible de faire attendre le monstre : quand l'écran se redessinait, tout était déjà joué. Entre les deux coups, il existe maintenant un **moment**, qui dure. On peut y cliquer, et même recharger la page. Ce moment doit donc figurer dans l'état. `phase` gagne une valeur :

| `phase` | Ce qui se passe | Ce qui en fait sortir |
|---------|-----------------|-----------------------|
| `"fight"` | À toi de jouer | Ton choix : `"riposte"`, ou `"won"` si le monstre tombe |
| `"riposte"` | Le monstre va frapper | Son coup : `"fight"` au tour suivant, ou `"lost"` |
| `"won"`, `"lost"` | Le combat est fini | « Rejouer » |

Le réducteur a donc changé. Ce que le joueur choisit met le combat **en attente** :

```js
// combat-encombre/combatReducer.js
// ⏳ Temps 1 : le joueur a joué, le combat attend le monstre. Le tour n'avance pas encore.
// `state` contient déjà l'effet du choix du joueur.
function waitForMonster(state, story) {
  return { ...state, phase: "riposte", log: addEntry(state.log, `Tour ${state.turn} : ${story}`) };
}
```

Le coup du monstre est une **nouvelle action**, `{ type: "riposte", monsterRoll }`, qui arrive plus tard avec son propre dé. Les actions du joueur ne portent donc plus ce dé :

```js
// combat-encombre/combatReducer.js
    case "riposte": {
      const damage = monsterDamage(state.turn, action.monsterRoll);
      // Math.ceil arrondit à l'entier du dessus : un coup de 9 devient 5.
      return strikeBack(state, state.guarding ? Math.ceil(damage / 2) : damage);
    }
```

`guarding` est un nouveau champ, vrai ou faux. Tu te protèges maintenant, le coup arrive dans une seconde : l'état doit s'en souvenir. Il repasse à `false` après la riposte. Quant à `strikeBack`, tu la connais : au Chapitre 7, elle racontait tout le tour. Elle ne garde que la seconde moitié, frapper et faire avancer le tour. `waitForMonster` a pris la première.

La garde, à l'entrée du réducteur, suit le même découpage. Chacun son temps :

```js
// combat-encombre/combatReducer.js
  const expectedPhase = action.type === "riposte" ? "riposte" : "fight";
  if (state.phase !== expectedPhase && action.type !== "restart") return state;
```

Clique dix fois sur « Attaquer » pendant l'attente : un seul coup compte. Les nombres, eux, n'ont pas changé : mêmes dés, même coup puissant, mêmes potions.

### Ce que l'écran doit réapprendre

Au Chapitre 7, l'écran calculait `const isOver = phase !== "fight";`. C'était juste : hors de `"fight"`, le combat était fini. Avec `"riposte"`, **cette ligne devient fausse**. À chaque coup, le titre du tour disparaîtrait, comme si le combat était terminé. Il faut dire ce qu'on pense vraiment :

```jsx
// combat-encombre/App.jsx
  const isOver = phase === "won" || phase === "lost";
  const canPlay = phase === "fight";
```

Ces deux valeurs dérivées ne sont plus le contraire l'une de l'autre : pendant `"riposte"`, les deux sont fausses.

« Rejouer » change aussi. Au Chapitre 7, il n'apparaissait qu'à la fin. Ici, il est **toujours visible**, puisque recharger la page ne suffit plus pour recommencer. Quand `isOver` est vrai, il passe simplement en jaune.

Deuxième changement : sur les trois boutons d'action, `disabled` est devenu `aria-disabled`. « Attaquer », par exemple, a maintenant `aria-disabled={!canPlay}`.

**`aria-disabled`** annonce aux lecteurs d'écran (les logiciels qui lisent la page à voix haute) que le bouton est indisponible. Mais contrairement à `disabled`, il ne bloque rien : le bouton reste atteignable au clavier, et un clic appelle toujours `attack`. C'est la garde du réducteur qui refuse. Pourquoi ce détour ? Avec `disabled`, le bouton perdrait le **focus** (la place du clavier dans la page) à chaque coup, et un joueur au clavier devrait revenir dessus à chaque tour. L'aspect grisé, lui, vient d'`App.css`.

Enfin, les gestionnaires s'appellent `attack` ou `defend`, et non plus `handleAttack` ou `handleDefend`. Ce n'est qu'un nom, et tu verras en section 7 pourquoi il tombe bien.

### La sauvegarde

`App.jsx` relit la partie au départ, avec une écriture nouvelle :

```jsx
// combat-encombre/App.jsx
  const [state, dispatch] = useReducer(combatReducer, initialState, loadCombat);
  const [speed, setSpeed] = useState(loadSpeed);
```

La seconde ligne est l'initialisation paresseuse du Chapitre 6. La première est la même idée pour `useReducer`, qui accepte un **troisième argument** : une fonction. Au premier rendu seulement, React appelle `loadCombat(initialState)`, et son résultat devient l'état de départ. On écrit `loadCombat` sans parenthèses, comme toujours quand c'est React qui appelle.

Une conséquence va te surprendre un jour. Change le nom d'Odalie dans `combatReducer.js`, puis recharge : **l'ancien nom est toujours là**. La partie sauvegardée contient déjà un héros, et c'est elle que `loadCombat` rend. Clique sur « Rejouer » : le combat repart de `initialState`, avec le nouveau nom. Retiens-le pour ton jeu : **après avoir modifié une valeur de départ, clique sur « Rejouer ».**

> 📌 **Les clés.** Toutes les pages d'une même adresse partagent le même registre. Seul le **début** de l'adresse compte (`localhost:5173`, ou `ton-pseudo.github.io`), quel que soit le dossier qui suit. Les démos de ce chapitre rangent leurs données sous `demo-08:combat` et `demo-08:rythme`. Ton jeu utilisera `mon-rpg:combat` et `mon-rpg:rythme`. Ainsi, aucune démo n'écrasera ta partie, même si elle tourne à la même adresse que ton jeu.

### Trois questions, avant de continuer

Ouvre `App.jsx` et cherche les réponses **avant** de lire la suite.

1. Combien d'endroits lisent ou écrivent le registre ?
2. Combien de lignes séparent `function App() {` de son `return (` ?
3. Tu veux sauvegarder un troisième réglage, par exemple « journal visible ou masqué ». Que vas-tu recopier ?

Réponses :

1. **Quatre** : `loadCombat`, `loadSpeed` et deux effets.
2. **Cinquante-huit**, commentaires compris. On y trouve, pêle-mêle, des états, des écritures, un minuteur et des clics. Il faut tout traverser pour savoir ce que le composant **affiche**.
3. Une fonction de lecture avec son `try` / `catch`, et un effet. C'est la troisième copie du même geste.

Regarde les deux écritures côte à côte, des **jumelles** :

```jsx
// combat-encombre/App.jsx
  // ✍️ Écrire la partie à chaque changement.
  useEffect(() => {
    localStorage.setItem(COMBAT_KEY, JSON.stringify(state));
  }, [state]);

  // ✍️ Écrire le rythme à chaque changement : le même effet, une deuxième fois.
  useEffect(() => {
    localStorage.setItem(SPEED_KEY, JSON.stringify(speed));
  }, [speed]);
```

Ce composant n'est pas faux, et son réducteur est propre. Mais il a deux défauts : une logique qui **se répète** (la sauvegarde), et une logique qui **encombre** (le minuteur du monstre). Ce sont les deux bonnes raisons d'écrire un hook.

---

## 2. Extraire son premier hook : `useSave`

On s'entraîne sur plus petit. Comme au Chapitre 7, les exemples vont dans un **projet d'essai** séparé : reprends celui du mannequin, ou crée un second projet Vite. Voici le comptoir d'une taverne, qui sauvegarde son or et ses clients. Remplace tout `App.jsx` :

```jsx
// src/App.jsx
import { useEffect, useState } from "react";

function App() {
  const [gold, setGold] = useState(0);
  const [guests, setGuests] = useState(0);

  useEffect(() => {
    localStorage.setItem("essai-08:or", JSON.stringify(gold));
  }, [gold]);

  useEffect(() => {
    localStorage.setItem("essai-08:clients", JSON.stringify(guests));
  }, [guests]);

  return (
    <>
      <h1>Le comptoir</h1>
      <button type="button" onClick={() => setGold(gold + 10)}>
        Or : {gold}
      </button>
      <button type="button" onClick={() => setGuests(guests + 1)}>
        Clients : {guests}
      </button>
    </>
  );
}

export default App;
```

Clique, et regarde les deux clés dans les outils du navigateur (F12, onglet **Application** ou **Stockage**) : elles suivent l'écran. Au rechargement, tout revient à 0, car ce composant écrit sans jamais relire. La section 3 s'en occupe.

### Le geste, en trois temps

**1. Compare les deux copies.** Ce qui est **identique** deviendra le corps de la fonction. Ce qui **change** deviendra ses paramètres. Ici, deux choses changent : la clé et la valeur.

**2. Déplace.** Crée un fichier, et colles-y l'effet, avec les paramètres à la place de ce qui changeait :

```js
// src/save.js
import { useEffect } from "react";

export function useSave(key, value) {
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
}
```

**3. Remplace** chaque copie par un appel. Dans `App.jsx`, supprime les deux effets, et retire `useEffect` de l'import. Ajoute ensuite, **en haut du fichier** :

```jsx
import { useSave } from "./save.js";
```

Puis, **dans `App`**, à la place des effets :

```jsx
  useSave("essai-08:or", gold);
  useSave("essai-08:clients", guests);
```

**Prédis** : que va-t-il changer à l'écran et dans le registre ? Réponse : **rien**, et c'est le but. Tu viens d'écrire un hook personnalisé.

### Ce qu'est un hook personnalisé

Un **hook personnalisé** (*custom hook*) est **une fonction qui appelle des hooks**. C'est toute la définition. Il n'y a rien à déclarer à React. Quand `App` est appelé, il appelle `useSave`, qui appelle `useEffect`. Pour React, tout se passe comme si l'effet était encore écrit dans `App` : il s'exécute après l'affichage d'`App`, et disparaît avec lui.

Le nom commence par **`use`**, suivi d'une majuscule. C'est une convention, mais le linter s'appuie dessus : la section 3 le montre.

Regarde aussi le tableau de dépendances. Dans `App`, il contenait `[gold]`, car la clé était un texte fixe. Dans le hook, l'effet lit **deux** paramètres, qui peuvent changer d'un rendu à l'autre. La règle du Chapitre 6 n'a pas bougé : toute valeur lue va dans le tableau, donc `[key, value]`.

### Il ne renvoie rien, et c'est normal

`useState` renvoie deux choses. `useSave` n'en renvoie aucune. Un hook renvoie **ce qui manque à celui qui l'appelle**. Ici, `App` a déjà la valeur, puisqu'il la donne. Il demande un service, pas une réponse. `useEffect` ne renvoie rien non plus.

> 📌 **Extraire, ce n'est pas améliorer.** Pendant une extraction, déplace le code et rien d'autre. Vérifie que tout marche comme avant, et seulement ensuite, change le comportement si tu en as besoin. Si tu fais les deux à la fois et que ça casse, tu ne sauras pas lequel accuser.

---

## 3. Un hook ou une simple fonction ?

Le comptoir oublie tout au rechargement. Dans `combat-encombre`, la lecture est écrite deux fois aussi, dans `loadCombat` et `loadSpeed`. Même geste : on extrait ce qui est identique. Dans `save.js`, ajoute cette fonction au-dessus de `useSave` :

```js
export function readSave(key, start) {
  try {
    const text = localStorage.getItem(key);
    return text === null ? start : JSON.parse(text);
  } catch {
    return start;
  }
}
```

`readSave` rend ce qu'elle a lu. Si la clé manque, ou si le texte est illisible, elle rend `start`, la valeur de départ. Voici `App.jsx` au complet, avec la lecture **et** l'écriture :

```jsx
// src/App.jsx
import { useState } from "react";
import { readSave, useSave } from "./save.js";

function App() {
  const [gold, setGold] = useState(() => readSave("essai-08:or", 0));
  const [guests, setGuests] = useState(() => readSave("essai-08:clients", 0));

  useSave("essai-08:or", gold);
  useSave("essai-08:clients", guests);

  return (
    <>
      <h1>Le comptoir</h1>
      <button type="button" onClick={() => setGold(gold + 10)}>
        Or : {gold}
      </button>
      <button type="button" onClick={() => setGuests(guests + 1)}>
        Clients : {guests}
      </button>
    </>
  );
}

export default App;
```

Clique, recharge : l'or et les clients sont restés.

### Pourquoi pas `useReadSave` ?

Les deux fonctions sont dans le même fichier et parlent du même registre. Une seule est un hook. Pour les distinguer, regarde **à l'intérieur** : y a-t-il un appel à un hook ?

- `useSave` appelle `useEffect` : c'est un **hook**.
- `readSave` appelle `getItem` et `JSON.parse`, aucun hook : c'est une **simple fonction**, et son nom n'a pas de `use`.

Ce n'est pas une affaire de goût. Un hook obéit aux règles du [Chapitre 4](../04-etat/README.md) : on l'appelle au niveau le plus haut d'un composant ou d'un autre hook, jamais dans un `if`, une boucle ou un gestionnaire. Une simple fonction s'appelle **où tu veux**. Or `readSave` sert justement dans une fonction ordinaire, celle que React appelle pour préparer l'état de départ.

Renommée `useReadSave`, elle ferait exactement le même travail. Mais le linter se fie au nom. Dans `loadSpeed`, il refuserait l'appel :

```
react-hooks(rules-of-hooks): React Hook "useReadSave" is called in function "loadSpeed" that is neither a React function component nor a custom React Hook function.
```

(« Ce hook est appelé dans une fonction qui n'est ni un composant, ni un hook personnalisé. ») Tu te serais privé de la fonction à l'endroit où tu en as besoin, pour rien.

L'erreur inverse est plus grave. Si `useSave` s'appelait `saveValue`, le linter te le dirait au moment où tu l'écris : même message, pour le `useEffect` qu'elle contient. Mais surtout, en lisant `saveValue(...)` dans un composant, personne ne devinerait qu'il faut respecter les règles des hooks.

### Lire n'est pas vérifier

`readSave` ne sait pas **ce que** tu ranges. Si le registre contient `"tortue"` à la place du rythme, c'est un texte lisible : elle te le rend. Seul celui qui l'appelle sait ce qu'il attend, donc c'est lui qui vérifie :

```js
// combat-hooks/useCombat.js
function loadSpeed() {
  const saved = readSave(SPEED_KEY, "normal");
  // On n'accepte qu'une valeur connue : un autre texte n'a pas de délai dans DELAYS.
  return saved === "fast" || saved === "slow" ? saved : "normal";
}
```

Compare avec la version de `combat-encombre/App.jsx` : le `try`, le `catch` et le test de `null` sont partis dans `readSave`. Il ne reste que ce qui est propre au rythme.

Pour la partie, `loadCombat` vérifie qu'elle a lu un **objet**, puis elle fusionne :

```js
// combat-encombre/App.jsx
    const isObject = typeof saved === "object" && saved !== null && !Array.isArray(saved);
    // Fusion : un champ absent d'une vieille sauvegarde garde sa valeur de départ.
    return isObject ? { ...start, ...saved } : start;
```

**`typeof valeur`** donne le genre d'une valeur, sous forme de texte : `"number"`, `"string"`, `"object"`... Il répond aussi `"object"` pour `null` et pour un tableau : d'où les deux autres tests.

La **fusion** prépare l'avenir. Demain, tu ajoutes un champ `armor` à ton jeu. La sauvegarde d'hier ne le connaît pas. `{ ...start, ...saved }` pose d'abord toutes les valeurs de départ, puis les recouvre par celles de la sauvegarde. `armor`, absent de la sauvegarde, garde sa valeur de départ.

Attention, cette fusion ne regarde que le **premier niveau**. Si tu changes l'**intérieur** de `hero`, l'ancien `hero` remplace le nouveau en entier. Dans ce cas, change de clé, par exemple `mon-rpg:combat-2` : le jeu repart d'une partie neuve.

---

## 4. Chacun son état

Voici la question la plus importante du chapitre. Deux composants appellent le même hook. Que partagent-ils ?

Pour le savoir, un petit hook jetable, qui contient **un** état : une lanterne. Dans ton projet d'essai, crée ce fichier :

```js
// src/useLantern.js
import { useState } from "react";

export function useLantern() {
  const [lit, setLit] = useState(false);

  function toggle() {
    setLit(!lit);
  }

  return { lit, toggle };
}
```

Celui-ci renvoie quelque chose : l'état, et la fonction qui le change. Celui qui l'appelle n'a ni l'un ni l'autre. Remplace `App.jsx` par deux salles qui s'en servent :

```jsx
// src/App.jsx
import { useLantern } from "./useLantern.js";

function Room({ name }) {
  const { lit, toggle } = useLantern();

  return (
    <button type="button" onClick={toggle}>
      {name} : {lit ? "éclairée" : "dans le noir"}
    </button>
  );
}

function App() {
  return (
    <>
      <Room name="La crypte" />
      <Room name="La tour" />
    </>
  );
}

export default App;
```

**Prédis avant de cliquer** : tu cliques sur la crypte. Que devient la tour ?

Réponse : **elle reste dans le noir**. Les deux salles ont la même technique, mais chacune a sa lanterne.

L'état n'est pas rangé « dans le hook ». Un hook est une fonction : elle s'exécute, puis elle se termine. Le `useState` qu'elle exécute crée un état qui appartient au **composant qui est en train de l'appeler**. Aux rendus suivants, le même appel, dans le même composant, **retrouve son état** : il n'en crée pas un nouveau. Deux salles, deux appels, deux états. C'est exactement ce que tu aurais en recopiant les lignes du hook dans chaque salle.

La même chose arrive dans un seul composant : deux appels à `useLantern()` y créent deux lanternes.

> 📌 **La règle :** un hook partage une **façon de faire**. Il ne partage **pas** l'état.

### Et si je veux partager l'état ?

Alors ce n'est pas le travail du hook. Tu connais déjà la réponse : **remonter l'état** dans un parent commun (Chapitre 4). Le parent appelle le hook **une seule fois**, et passe le résultat en props :

```jsx
// src/App.jsx
import { useLantern } from "./useLantern.js";

function Room({ name, lit, onToggle }) {
  return (
    <button type="button" onClick={onToggle}>
      {name} : {lit ? "éclairée" : "dans le noir"}
    </button>
  );
}

function App() {
  const { lit, toggle } = useLantern(); // un seul appel, une seule lanterne

  return (
    <>
      <Room name="La crypte" lit={lit} onToggle={toggle} />
      <Room name="La tour" lit={lit} onToggle={toggle} />
    </>
  );
}

export default App;
```

Cette fois, les deux salles s'allument ensemble. Le hook n'a pas changé d'une ligne : c'est **l'endroit où on l'appelle** qui a changé.

Si les composants sont loin les uns des autres, il reste le contexte ([Chapitre 5](../05-contexte/README.md)). Tu te dis peut-être : « `useQuests()` est un hook, et pourtant tous mes composants voyaient les mêmes quêtes ! » C'est vrai, mais `useQuests` ne contient aucun état. Il **lit** un contexte, et l'état vit dans le Provider, une seule fois. C'est le contexte qui partage, pas le hook.

---

## 5. Le tour du monstre : un effet dans un hook

Passons à la logique qui **encombre**. Dans `combat-encombre`, voici comment le monstre frappe :

```jsx
// combat-encombre/App.jsx
  useEffect(() => {
    if (phase !== "riposte") return;

    // setTimeout demande au navigateur : « appelle cette fonction UNE fois, dans `delay` millisecondes ».
    // Le dé est lancé DANS le minuteur : le réducteur reste pur.
    const timerId = setTimeout(() => {
      dispatch({ type: "riposte", monsterRoll: rollMonster() });
    }, delay);
    // ...
    return () => clearTimeout(timerId);
```

- **`setTimeout(fonction, délai)`** est le cousin de `setInterval` (Chapitre 6). Il n'appelle la fonction qu'**une** fois, et renvoie un numéro.
- **`clearTimeout(numéro)`** annule ce rendez-vous, s'il n'a pas encore eu lieu.

Pourquoi un effet, et pas une ligne dans `attack` ? Parce que la cause n'est pas le clic, c'est la **phase**. Recharge la page pendant l'attente : personne n'a cliqué, le minuteur a disparu avec la page, et pourtant la riposte doit arriver. L'effet voit `"riposte"` dans la partie relue, et relance le minuteur. La règle est « tant que l'état dit que le monstre va frapper, un minuteur tourne » : c'est une **synchronisation**. Et le dé ? Au Chapitre 7, il devait rester hors du réducteur. Il y reste. Il est lancé au moment où le monstre frappe, ni pendant le rendu, ni dans un calcul pur.

### L'extraire

Ce morceau a besoin de trois choses : la phase, le délai, et `dispatch` pour envoyer l'action. Ce sont ses paramètres :

```js
// combat-hooks/useMonsterTurn.js
export function useMonsterTurn(phase, delay, dispatch) {
```

Le corps de l'effet ne change pas d'un caractère. `rollMonster` déménage avec lui, puisque lui seul s'en sert. À toi de l'écrire en Phase 1. Comme `useSave`, ce hook ne renvoie rien : il agit par `dispatch`.

### Les dépendances exactes

La dernière ligne de l'effet est `}, [phase, delay, dispatch]);`. Chacune a sa raison :

| Dépendance | Pourquoi elle est là |
|------------|----------------------|
| `phase` | C'est elle qui fait partir le minuteur, et qui l'annule quand on quitte `"riposte"` |
| `delay` | Change le rythme pendant l'attente : le minuteur repart de zéro avec le nouveau délai. Sans `delay` dans le tableau, la riposte en cours garderait l'ancien |
| `dispatch` | L'effet s'en sert, et il arrive **en paramètre** |

`dispatch` mérite un mot. React garantit que celui de `useReducer` ne change jamais, comme un `setState`. Dans `App.jsx`, là où `useReducer` est écrit, le linter le sait : tu pourrais l'oublier sans avertissement. Dans `useMonsterTurn.js`, ce n'est plus qu'un paramètre nommé `dispatch`. Rien n'y prouve d'où il vient, et le linter le réclame :

```
react-hooks(exhaustive-deps): React Hook useEffect has a missing dependency: 'dispatch'
```

Ajoute-le. Comme il ne change jamais, il ne relancera jamais l'effet. C'est un piège classique de l'extraction : une valeur qui devient un paramètre **entre dans le tableau**.

### La condition est dans l'effet

Puisque le minuteur ne sert que pendant `"riposte"`, on pourrait vouloir écrire `if (phase === "riposte") { useMonsterTurn(...); }`. Interdit : ce serait un hook appelé parfois, et parfois pas. Un hook à toi obéit aux mêmes règles que ceux de React, puisqu'il les appelle. Le linter proteste (« React Hook "useMonsterTurn" is called conditionally »). On appelle donc le hook **toujours**, et c'est l'effet, à l'intérieur, qui décide de ne rien faire : `if (phase !== "riposte") return;`.

### Le nettoyage oublié

Suppose que `return () => clearTimeout(timerId);` ait disparu. Tu attaques, tu attends, la riposte arrive. Tout semble marcher. Mets maintenant le rythme sur « Lent » (deux secondes) :

1. Tu cliques sur « Attaquer ». Le minuteur A part pour deux secondes.
2. Une seconde plus tard, tu cliques sur « Rejouer ». Nouveau combat, mais A tourne toujours.
3. Tu cliques aussitôt sur « Attaquer ». Un minuteur B part pour deux secondes.
4. Une seconde plus tard, A sonne. Le combat est en phase `"riposte"` : l'action est acceptée. Le monstre frappe **une seconde trop tôt**.

La riposte n'arrive pas deux fois. Si tu ne touches à rien, la phase est revenue à `"fight"` quand B sonne, et la garde du réducteur le refuse. (Si tu as déjà attaqué de nouveau, c'est B qui frappe trop tôt à son tour.) Le symptôme est donc discret : un monstre parfois trop pressé. Avec le nettoyage, « Rejouer » fait quitter `"riposte"`, React appelle `clearTimeout`, et A ne sonne jamais.

### Un hook qui ne sert qu'une fois

Soyons francs : `useMonsterTurn` **n'est réutilisé nulle part**. Un seul jeu, un seul appel. Le code ne raccourcit même pas. Il mérite pourtant son fichier :

- **L'effet est délicat.** Un minuteur, un nettoyage, trois dépendances. On le relit mieux seul qu'au milieu des boutons.
- **Ses besoins se voient.** Trois paramètres, écrits en toutes lettres. Dans `App`, il fallait les chercher.
- **Son nom raconte.** `useMonsterTurn(...)` se lit en une seconde. Celui qui veut savoir **comment** ouvre le fichier.

Se répéter est la première raison d'écrire un hook. Encombrer est la seconde, et elle demande plus de prudence. C'est le sujet suivant.

---

## 6. Quand **ne pas** écrire de hook

Tu as un nouvel outil, et l'envie de tout ranger avec. Résiste. Chaque hook a un prix : un fichier de plus, un nom à retenir, et un lecteur qui doit changer de page pour comprendre. **Laisser le code dans le composant est le choix normal.** On en sort quand on a une raison.

### Trois hooks de trop

**Le hook qui n'en est pas un.**

```js
export function useCanDrink(state) { // 🐛 aucun hook à l'intérieur
  return state.potions > 0 && state.hero.health < state.hero.maxHealth;
}
```

C'est un calcul. Appelle-le `canDrink`, et tu pourras t'en servir partout, même dans le réducteur. Ou laisse-le dans le composant, comme une valeur dérivée, s'il ne sert qu'à un endroit.

**Le hook qui ne fait que changer le nom.** Un `useSpeed()` qui appelle `useState("normal")` et renvoie `[speed, setSpeed]`, c'est `useState`, avec un fichier de plus à ouvrir. `useLantern`, en section 4, n'est guère mieux : il était là pour l'expérience. Dans un vrai projet, une ligne de `useState` dans chaque salle serait plus claire.

**Le hook « au cas où ».** Le minuteur du monstre pourrait devenir un `useTimer(actif, délai, fonction, options)`, utile à tous les jeux du monde. Mais tu n'as qu'un usage. Tu inventerais des options sans savoir lesquelles serviront. Écris le hook **précis** dont tu as besoin aujourd'hui. Tu l'élargiras le jour où un deuxième usage, réel, te dira comment.

### Les questions, dans l'ordre

1. **Est-ce que ce morceau de code dessine quelque chose ?** S'il renvoie du JSX, c'est un **composant**.
2. **Y a-t-il un hook dedans ?** Non : c'est une **simple fonction** s'il sert à plusieurs endroits. Sinon, laisse le calcul sur place.
3. **Est-ce que je cherche à partager un état ?** Remonte l'état, ou utilise un contexte. Un hook seul ne partage que du code (section 4).
4. **Est-ce qu'il se répète, ou qu'il cache ce que fait le composant ?** Deux « non » : laisse-le où il est.
5. **Est-ce que je sais le nommer en quelques mots ?** « Sauvegarder une valeur », « le tour du monstre » : oui. « Les trucs du haut d'`App` » : non, ce n'est pas encore une technique.

### Le tableau de choix

| Situation | Choix | Pourquoi |
|-----------|-------|----------|
| Sauvegarder la partie et le rythme | **Hook** `useSave` | Le même effet, deux fois |
| Le minuteur de la riposte | **Hook** `useMonsterTurn` | Un effet délicat qui encombre le composant |
| Écouter le clavier dans deux écrans | **Hook** | Un écouteur et son nettoyage, deux usages |
| Lire une clé du registre | **Simple fonction** | Aucun hook dedans |
| Lancer un dé, calculer des dégâts | **Simple fonction** | Un calcul, ou un tirage : rien de React |
| `isOver`, `canDrink` | **Rien** | Aucun hook, un seul endroit : des valeurs dérivées, sur place |
| Retenir si un panneau est ouvert | **Rien** : `useState` sur place | Une ligne, déjà claire |
| La carte d'un combattant, utilisée deux fois | **Composant** | Ce qui se répète, c'est de l'affichage |
| L'aventurier actif, lu partout dans l'application | **Contexte** | Il faut partager l'état, pas le code |

Ton Carnet de quêtes et ton horloge peuvent rester comme ils sont. **Ne les réécris pas.**

---

## 7. Assembler avec `useCombat`

Sortons `useSave` et `useMonsterTurn` d'`App.jsx`. Il y reste le réducteur, le rythme, la lecture du registre, les trois appels et quatre fonctions. Rien de tout cela ne parle d'affichage. C'est **un** sujet, avec un nom évident : le combat. Un hook peut appeler d'autres hooks, y compris les tiens. Voici comment `App` s'en servira :

```jsx
// combat-hooks/App.jsx
  const { state, speed, setSpeed, attack, defend, drink, restart } = useCombat();
```

`useCombat` ne reçoit rien et renvoie un **objet**. `useState` renvoie un tableau, parce qu'il n'a que deux choses à donner. Pour sept, un objet est plus sûr : on prend ce qu'on veut, par son nom, dans n'importe quel ordre. Remarque ce qu'il ne renvoie **pas** : `dispatch`. L'écran reçoit `attack`, `defend`, `drink` et `restart`, des gestes tout prêts. Il ne connaît plus ni les types d'actions, ni les dés. Voilà pourquoi ces fonctions ne s'appellent plus `handleAttack` : vues de l'écran, ce ne sont pas des réactions à un clic, ce sont les choses que le combat sait faire.

**Fais ici une pause dans ta lecture : c'est le moment de la Phase 1 de la [Quête 8](./quete-8.md).** Tu y sépares le tour en deux temps dans `mon-rpg`, puis tu écris les trois hooks. Reviens ensuite comparer avec [`combat-hooks/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/08-hooks/projets-exemples/combat-hooks) et faire les expériences.

### Qui fait quoi

| Fichier | Son sujet |
|---------|-----------|
| `combatReducer.js` | Les règles. Ni React, ni dé, ni registre |
| `save.js` | Lire et écrire un tiroir du registre, quel qu'il soit |
| `useMonsterTurn.js` | Faire frapper le monstre après un délai |
| `useCombat.js` | Réunir tout cela, et proposer des gestes à l'écran |
| `App.jsx` | Afficher |

Les cinq autres fichiers de `combat-encombre`, réducteur compris, sont **identiques** dans `combat-hooks`. Le JSX d'`App.jsx` aussi. Entre `function App() {` et `return (`, il y avait 58 lignes : il en reste 9. Le total, lui, n'a pas fondu. Il a même un peu grandi, de 169 à 189 lignes pour les fichiers concernés : le code a surtout déménagé. Le gain est ailleurs. Pour changer l'affichage, tu ouvres `App.jsx`. Pour changer le minuteur, `useMonsterTurn.js`. Chaque question a son fichier.

Ta version a tes textes, ta règle personnelle et des clés en `mon-rpg:`, et c'est normal. D'autres commentaires, d'autres noms ou un autre ordre des lignes ne sont pas des fautes non plus. Ce qui compte : le même comportement, et le même partage entre les fichiers.

### Trois expériences

Reprends le projet de la section 1 (pas `mon-rpg`) : copies-y les neuf fichiers de `combat-hooks`, qui remplacent les anciens. **Prédis avant de lancer.**

1. **Recharger pendant l'attente.** Mets le rythme sur « Lent ». Clique sur « Se défendre », puis recharge la page aussitôt. La riposte est-elle perdue ? Odalie est-elle encore protégée ? (Réponse : « Gratte-Pierre prépare sa riposte... » est toujours affiché. Le coup arrive, **une seule fois**, et il est bien réduit de moitié : `phase` et `guarding` étaient dans la sauvegarde. L'attente, elle, repart de zéro, car le registre ne sait pas depuis quand le minuteur tournait.)

2. **Le monstre trop pressé.** Dans `useMonsterTurn.js`, supprime la ligne `return () => clearTimeout(timerId);`. Garde le rythme « Lent », puis refais la scène de la section 5 : « Attaquer », une seconde, « Rejouer », et aussitôt « Attaquer ». Lance aussi `npm run lint`. (Réponse : la riposte arrive au bout d'une seconde environ, au lieu de deux. Le linter ne parle pas du nettoyage. Il remarque seulement que `timerId` ne sert plus. Remets la ligne.)

3. **Deux `useCombat()`.** Tu veux un bouton « Se protéger » juste sous la carte d'Odalie. Plutôt que de passer des props, tu te dis : « j'ai un hook, je n'ai qu'à l'appeler ». Crée ce fichier :

   ```jsx
   // src/HeroCard.jsx
   import { useCombat } from "./useCombat.js";
   import FighterCard from "./FighterCard.jsx";

   function HeroCard() {
     const { state, defend } = useCombat(); // 🐛 un deuxième appel
     const { hero } = state;

     return (
       <div>
         <FighterCard emoji={hero.emoji} name={hero.name} health={hero.health} maxHealth={hero.maxHealth} />
         <button type="button" onClick={defend}>
           Se protéger
         </button>
       </div>
     );
   }

   export default HeroCard;
   ```

   Dans `App.jsx`, ajoute `import HeroCard from "./HeroCard.jsx";`, et remplace la première `<FighterCard ... />`, celle du héros, par `<HeroCard />`. Prépare la scène **dans cet ordre** : remets le rythme sur « Normal », clique sur « Rejouer », puis recharge la page. (Le rythme est en double, lui aussi : la carte a sa propre copie, et ne relit le registre qu'au chargement.) Puis joue, en prédisant chaque étape :

   - **« Attaquer » deux fois**, en attendant chaque riposte. Que devient la vie d'Odalie ?
   - **« Se protéger »**, puis une seconde d'attente. Que disent la carte et le journal ?
   - **Recharge la page.** Quel combat revient ?

   (Réponse. Après deux attaques, Gratte-Pierre a perdu de la vie et le journal raconte deux ripostes, mais **la carte affiche toujours 40 / 40**. Après « Se protéger », la carte perd quelques points de vie, et le journal n'en dit pas un mot. Au rechargement, **tes deux attaques ont disparu** : l'écran est au tour 2, Gratte-Pierre est revenu à 45 / 45, et le journal ne connaît que la protection.)

C'est la section 4, en vrai. Deux appels à `useCombat()`, donc **deux combats** : celui d'`App` et celui de la carte. Chacun a son état, son minuteur et son dé. À l'écran, ils divergent.

Mais le registre, lui, n'a qu'**un** tiroir `demo-08:combat`. Les deux combats y écrivent, et **le dernier qui écrit gagne**. La protection a été jouée dans le combat de la carte, resté au tour 1 : en se sauvegardant, il a écrasé celui d'`App`.

Aucun message dans la console, aucun avertissement du linter : appeler un hook deux fois est permis. Le remède est celui des lanternes : **un seul appel, puis des props**. Dans `HeroCard.jsx`, supprime l'import de `useCombat` et les deux premières lignes de la fonction. Elle reçoit maintenant `function HeroCard({ hero, onDefend }) {`, et son bouton utilise `onClick={onDefend}`. Dans `App`, écris `<HeroCard hero={hero} onDefend={defend} />`. La carte suit de nouveau le combat, et son bouton joue dans le même combat que les autres.

---

## 🧠 Encadré « Sans métaphore »

- **Hook personnalisé** (*custom hook*) = une fonction dont le nom commence par `use` et qui appelle au moins un autre hook. React n'a pas de traitement spécial pour elle.
- **État local à l'appel** = chaque appel d'un hook écrit dans un composant a ses propres états et ses propres effets, rattachés à ce composant. Aux rendus suivants, il les retrouve.
- **Initialisation paresseuse de `useReducer`** = le troisième argument, une fonction. React appelle `fonction(étatDeDépart)` au premier rendu et utilise le résultat comme état initial.
- **`setTimeout(fonction, délai)`** = demande au navigateur d'appeler `fonction` une fois, après `délai` millisecondes. Renvoie un numéro, que `clearTimeout(numéro)` utilise pour annuler l'appel.
- **`aria-disabled`** = un attribut HTML qui signale un élément comme indisponible aux technologies d'assistance, sans bloquer ni le focus ni le clic. C'est au code de refuser l'action.
- **`typeof valeur`** = un opérateur qui donne le type d'une valeur sous forme de texte. Il répond `"object"` pour un objet, un tableau et `null`.

Une confusion à lever : **un hook n'est pas un endroit où l'on range un état commun.** C'est une fonction, rappelée à chaque rendu par chaque composant qui s'en sert. Pour partager un état, on le place dans un parent commun ou dans un contexte.

---

## Résumé du chapitre

- Un **hook personnalisé** est une fonction qui appelle des hooks. L'écrire, c'est **déplacer** du code : le comportement ne doit pas changer.
- Deux raisons d'extraire : la logique **se répète** (`useSave`), ou elle **encombre** (`useMonsterTurn`).
- Ce qui change d'une copie à l'autre devient un **paramètre**. Un hook renvoie ce qui manque à celui qui l'appelle, et parfois **rien**.
- **Pas de hook à l'intérieur, pas de `use` dans le nom.** `readSave` est une simple fonction : on peut l'appeler partout.
- Deux composants qui appellent le même hook partagent le **code**, pas l'**état**. Pour partager l'état : un seul appel dans un parent, puis des props, ou un contexte.
- Un hook à toi suit les **règles des hooks** : jamais dans un `if`. Les paramètres lus par son effet vont dans les **dépendances**, `dispatch` compris.
- Faire attendre la riposte a coupé le tour en deux. L'attente est une `phase` de l'état, et « pas en train de jouer » ne veut plus dire « combat fini ».
- Un minuteur sans `clearTimeout` ne frappe pas deux fois ici, grâce à la garde : il frappe **trop tôt**.
- Une sauvegarde se **lit** avec méfiance, se **vérifie** là où on sait ce qu'on attend, et se **fusionne** avec l'état de départ. Elle cache aussi les changements d'`initialState` jusqu'au prochain « Rejouer ».
- **Laisser le code dans le composant reste le choix normal.**

---

## Ton plan d'attaque

1. **Lis les sections 1 à 6** en testant chaque exemple dans ton projet d'essai (1 h 30).
2. **Lis le début de la section 7**, puis **fais la Phase 1 de la [Quête 8](./quete-8.md)** sans ouvrir `combat-hooks/`. La quête entière dure 6-7 h, en 4 phases. La première et la dernière sont longues : prévois deux séances pour chacune.
3. **Reviens à la section 7**, compare tes hooks avec la démo et fais les trois expériences (30 min).
4. **Termine la quête** : des hooks fautifs à réparer, des choix à justifier, puis plusieurs adversaires et un hook à toi.
5. **Passe le [test rapide](./test-rapide.md)** (20 min).

## Prochaines étapes

Ton combat survit au rechargement, ton monstre sait se faire attendre, et ton composant principal se lit d'un coup d'œil. Garde précieusement ce projet : il lui reste une étape. Au Chapitre 9, le combat deviendra un jeu complet, avec de l'expérience, des objets, des quêtes et une taverne où se reposer.

👉 Chapitre 9 : le jeu complet *(à venir)*
