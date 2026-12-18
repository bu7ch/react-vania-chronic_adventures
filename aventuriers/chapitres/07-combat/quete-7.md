# 🗡️ Quête 7 : L'arbitre du combat

## Objectif global

Commencer **ton** jeu. Tu vas créer le projet `mon-rpg` et réunir les règles du combat dans un réducteur. Ensuite, traquer huit réducteurs fautifs, décider quand `useState` suffit, puis donner au jeu ton univers et une règle à toi, et le mettre en ligne.

**Durée estimée :** 5-6 heures
**Difficulté :** Moyen → Moyen → Moyen → Difficile
**Prérequis :** avoir lu les sections 1 à 6 du [Chapitre 7](./README.md) et terminé la [Quête 6](../06-effets/quete-6.md).

| Phase | Ce que tu fais | Durée |
|-------|----------------|-------|
| 1. Créer | Créer ton projet et passer au réducteur | 75-90 min |
| 2. Analyser | Corriger huit réducteurs fautifs | 60-75 min |
| 3. Évaluer | Choisir entre `useState` et `useReducer` | 45-60 min |
| 4. Défi | Ton univers, ta règle, ton jeu en ligne | 120-135 min |

> ⏱️ Fais **une phase par séance**, pas tout d'un coup. Et avant la séance de la Phase 4, prépare Git et ton compte GitHub : c'est l'[étape 4](#étape-4--git-et-github) de cette phase.

> 🎯 **Règle d'or :** tape le code toi-même. Fais la Phase 1 **sans ouvrir** `projets-exemples/combat-reducteur/` et sans relire d'avance les extraits de la section 5. Tu compareras à la fin. Bloqué plus de 15 minutes ? Chaque étape finit par « Si tu bloques » : relis **seulement** le passage indiqué, même s'il est dans la section 5, puis referme-le et écris de mémoire. `combat-reducteur/`, lui, reste fermé jusqu'au bout.

---

## Phase 1 : CREATE (Créer) — 75-90 min

Le projet que tu crées maintenant n'est pas un exercice à jeter. C'est **ton jeu**, celui de ton portfolio. Tu le garderas aux Chapitres 8 et 9, où il gagnera une sauvegarde, d'autres monstres et un vrai début d'aventure.

Pour l'instant, garde Odalie et Gratte-Pierre. Tu choisiras tes personnages en Phase 4, quand les règles marcheront.

### Étape 1 : Créer `mon-rpg`

En lisant le chapitre, tu as déjà créé deux projets : le combat de la section 1 et ton projet d'essai. Laisse-les tranquilles. `mon-rpg` est un **troisième** projet, tout neuf. Le combat de la section 1 reste intact : il te servira de modèle pour vérifier que ton jeu se comporte pareil.

1. Dans le terminal, place-toi **en dehors** du dossier du cours, là où tu ranges tes projets. Ton jeu aura son propre dépôt Git en Phase 4 : il ne doit pas vivre dans celui du cours.
2. Crée le projet :

   ```bash
   npm create vite@latest mon-rpg -- --template react
   cd mon-rpg
   npm install
   ```

   Si l'outil te propose d'installer et de démarrer tout de suite, réponds non : tu le fais toi-même avec ces commandes.
3. Remplace `src/index.css` par [celui du Chapitre 2](../02-react-vania/code-demo/index.css).
4. Copie dans `src/` les cinq fichiers de [`projets-exemples/combat-eparpille/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/07-combat/projets-exemples/combat-eparpille) : `App.jsx`, `App.css`, `CombatLog.jsx`, `FighterCard.jsx` et `dice.js`. Les deux premiers remplacent ceux du gabarit.
5. Lance `npm run dev` et ouvre l'adresse affichée.

**Comment tester :** la page montre Odalie (40 / 40) et Gratte-Pierre (45 / 45). Joue un combat entier. Dans un second terminal, toujours dans `mon-rpg`, `npm run lint` ne signale rien.

**Si tu bloques :** section 1 du chapitre, qui installe le même combat.

### Étape 2 : Le squelette du réducteur

Crée `src/combatReducer.js`. Aucun import de React dans ce fichier : il n'en aura jamais besoin.

1. Déclare et exporte `initialState`. C'est un seul objet, avec six champs : `phase`, `turn`, `hero`, `monster`, `potions` et `log`.
   - `hero` et `monster` sont eux-mêmes des objets, avec `emoji`, `name`, `health` et `maxHealth`.
   - Les valeurs sont celles d'`App.jsx` : 40 points de vie pour Odalie, 45 pour Gratte-Pierre, deux potions, et la première ligne du journal. Les émojis, eux, sont écrits dans le JSX, sur les deux `FighterCard`.
2. Déclare et exporte la fonction `combatReducer(state, action)`. Écris un `switch` sur `action.type`, avec seulement deux branches :
   - `"restart"` renvoie `initialState` ;
   - `default` lance l'erreur `"Action inconnue : "`, suivie du type reçu.

Ces trois noms (`combatReducer`, `initialState`, et `isHeavyTurn` à l'étape suivante) serviront dans tout le cours. Écris-les exactement ainsi.

**Comment tester, sans React :** comme dans la section 2, on appelle le réducteur avec **Node**, dans le terminal. Crée ce fichier :

```js
// src/essai.js
import { combatReducer, initialState } from "./combatReducer.js";

const later = { ...initialState, turn: 5, potions: 0 };

console.log(combatReducer(later, { type: "restart" }) === initialState);
console.log(combatReducer(later, { type: "atack" }));
```

À la racine de `mon-rpg`, tape :

```bash
node src/essai.js
```

La première ligne est `true`. Ensuite, Node affiche un bloc d'erreur, avec au milieu `Error: Action inconnue : atack`. C'est ce qu'on voulait : la faute de frappe est dénoncée.

Si tu lis plutôt `Cannot find module`, vérifie que tu es bien dans `mon-rpg`, et que l'import se termine par `.js`. Node, lui, exige l'extension.

**Si tu bloques :** section 2 pour le `switch` et l'erreur, et la fin de la section 3 (« Et dans le combat ? ») pour `initialState`.

### Étape 3 : L'attaque et la riposte

Relis d'abord `handleAttack` dans `App.jsx` : toutes les règles y sont. À toi de les déplacer dans `combatReducer.js`.

1. Écris et exporte `isHeavyTurn(turn)` : elle renvoie `true` un tour sur trois. Ce doit être le **seul** endroit de `combatReducer.js` où `% 3` apparaît. (Ceux d'`App.jsx` partiront à l'étape 6.)
2. Écris le `case "attack"`, avec des accolades autour de son contenu, pour qu'il ait ses propres `const` (section 4). L'action apporte les deux dés, `heroRoll` et `monsterRoll`. Dans l'ordre :
   - le monstre perd `heroRoll` points de vie, sans passer sous 0 ;
   - s'il est à 0 : `phase` devient `"won"`, une ligne s'ajoute au journal, et c'est fini. Pas de riposte, et le tour n'avance pas ;
   - sinon, il riposte : dégâts doublés si le tour est puissant, et la vie du héros ne passe pas sous 0 ;
   - si le héros est à 0 : `phase` devient `"lost"`, avec une ligne au journal. Sinon, le tour avance de 1, avec une ligne au journal.
3. Dans les phrases du journal, remplace `HERO_NAME` par `state.hero.name` et `MONSTER_NAME` par `state.monster.name`.
4. Chaque `return` renvoie un **nouvel** objet. Pour changer la vie du monstre, il faut copier à deux niveaux : `state`, et `state.monster` à l'intérieur ([Chapitre 4](../04-etat/README.md)).

**Conseil :** la riposte et la fin du combat vont resservir pour la défense et la potion. Écris-les dès maintenant dans une petite fonction à part, au-dessus du réducteur. Elle reçoit l'état, les dégâts et le début de la phrase, et renvoie le nouvel état. Même chose pour « ajouter une ligne au journal ».

**Comment tester :** remplace **tout** le contenu de `src/essai.js` :

```js
// src/essai.js
import { combatReducer, initialState } from "./combatReducer.js";

// Affiche un état sur une ligne, pour comparer facilement.
function show(state) {
  console.log(
    `${state.phase} | tour ${state.turn} | héros ${state.hero.health}`,
    `| monstre ${state.monster.health} | potions ${state.potions} | journal ${state.log.length}`,
  );
}

const attack = { type: "attack", heroRoll: 8, monsterRoll: 7 };
const weakMonster = { ...initialState.monster, health: 5 };
const weakHero = { ...initialState.hero, health: 4 };

show(combatReducer(initialState, attack)); // une attaque ordinaire
show(combatReducer({ ...initialState, turn: 3 }, attack)); // un coup puissant
show(combatReducer({ ...initialState, monster: weakMonster }, attack)); // la victoire
show(combatReducer({ ...initialState, hero: weakHero }, attack)); // la défaite
show(initialState); // l'état de départ est-il intact ?
console.log(combatReducer(initialState, attack).log[1].text);
```

**Prédis** les cinq états sur une feuille, puis lance `node src/essai.js` :

```
fight | tour 2 | héros 33 | monstre 37 | potions 2 | journal 2
fight | tour 4 | héros 26 | monstre 37 | potions 2 | journal 2
won | tour 1 | héros 40 | monstre 0 | potions 2 | journal 2
lost | tour 1 | héros 0 | monstre 37 | potions 2 | journal 2
fight | tour 1 | héros 40 | monstre 45 | potions 2 | journal 1
Tour 1 : Odalie frappe (8). Gratte-Pierre riposte (7).
```

Une ligne diffère ? Regarde **d'abord la cinquième**.

- **Elle diffère** : ton réducteur a modifié l'état reçu. Les appels suivants sont partis d'un état abîmé, et les autres lignes peuvent être fausses à cause de cela. Corrige la modification en place, relance, et ne juge le reste qu'ensuite.
- **Elle est juste** : le commentaire de la ligne fautive, dans `essai.js`, te dit quelle règle relire.

**Si tu bloques :** section 5, « Une seule action, un état complet », et « Le coup puissant n'est pas dans l'état » pour `isHeavyTurn`.

### Étape 4 : La défense et la potion

Relis `handleDefend` et `handlePotion`, puis écris les deux `case`.

1. `"defend"` : les dégâts sont calculés comme pour l'attaque (doublés si le tour est puissant), **puis** divisés par deux, avec `Math.ceil` qui arrondit à l'entier du dessus.
2. `"potion"` :
   - s'il ne reste aucune potion, ou si le héros est à pleine vie, renvoie `state` tel quel ;
   - sinon, retire une potion, rends 20 points de vie sans dépasser `maxHealth`, **puis** laisse le monstre riposter. Range le nombre 20 dans une constante `POTION_HEAL`.

La riposte ne doit toujours être écrite qu'**une** fois dans le fichier.

**Comment tester :** dans `src/essai.js`, garde l'import et la fonction `show`. Remplace **tout ce qui suit** par :

```js
const defend = { type: "defend", monsterRoll: 9 };
const potion = { type: "potion", monsterRoll: 9 };
const hurt = { ...initialState, hero: { ...initialState.hero, health: 10 } };
const scratched = { ...initialState, hero: { ...initialState.hero, health: 35 } };
const emptyBag = { ...hurt, potions: 0 };

show(combatReducer(initialState, defend)); // 9 devient 5
show(combatReducer({ ...initialState, turn: 3 }, defend)); // 9, puis 18, puis 9
show(combatReducer(hurt, potion)); // 10 + 20 - 9
show(combatReducer(scratched, potion)); // plafond à 40, puis - 9
show(initialState); // toujours intact ?
console.log(combatReducer(initialState, potion) === initialState); // pleine vie : refusée
console.log(combatReducer(emptyBag, potion) === emptyBag); // sac vide : refusée
```

Tu dois obtenir :

```
fight | tour 2 | héros 35 | monstre 45 | potions 2 | journal 2
fight | tour 4 | héros 31 | monstre 45 | potions 2 | journal 2
fight | tour 2 | héros 21 | monstre 45 | potions 1 | journal 2
fight | tour 2 | héros 31 | monstre 45 | potions 1 | journal 2
fight | tour 1 | héros 40 | monstre 45 | potions 2 | journal 1
true
true
```

Comme à l'étape 3, si une ligne diffère, regarde d'abord la cinquième : c'est elle qui dit si l'état reçu est resté intact.

`===` entre deux objets vérifie que c'est **le même** objet, pas une copie. Un `false` ici veut dire que tu as renvoyé `{ ...state }` au lieu de `state`.

**Si tu bloques :** section 1, « Les règles du jeu », et la fin de « Une seule action, un état complet », en section 5, pour l'arrondi.

### Étape 5 : La garde

Une fois le combat terminé, plus aucune action ne doit compter, sauf `"restart"`. Écris cette **garde** en première ligne de `combatReducer`, avant le `switch`. Elle renvoie `state` tel quel.

**Comment tester :** dans `src/essai.js`, garde toujours l'import et `show`, et remplace la suite par :

```js
const attack = { type: "attack", heroRoll: 8, monsterRoll: 7 };
const won = { ...initialState, phase: "won", turn: 6 };
const lost = { ...initialState, phase: "lost", turn: 6 };

show(combatReducer(won, attack));
console.log(combatReducer(won, attack) === won); // après une victoire
console.log(combatReducer(lost, attack) === lost); // après une défaite
console.log(combatReducer(won, { type: "restart" }) === initialState);
console.log(combatReducer(lost, { type: "restart" }) === initialState);
```

Tu dois obtenir :

```
won | tour 6 | héros 40 | monstre 45 | potions 2 | journal 1
true
true
true
true
```

Si seul le deuxième `true` devient `false`, ta garde ne connaît que la victoire : la défaite aussi termine le combat.

Toutes tes règles sont vérifiées, et tu n'as pas encore ouvert le navigateur.

**Si tu bloques :** section 5, « Une garde à l'entrée ».

### Étape 6 : Brancher le réducteur

Passe à `App.jsx`. Le jeu affichera des erreurs tant que les points 1 à 5 ne sont pas finis : c'est normal, l'ancien et le nouveau code ne peuvent pas cohabiter.

1. Importe `useReducer` à la place de `useState`. Importe aussi `combatReducer`, `initialState` et `isHeavyTurn`.
2. Remplace les six `useState` par un seul `useReducer`. Sors ensuite les six valeurs de `state` par destructuring : `phase`, `turn`, `hero`, `monster`, `potions` et `log`.
3. Réécris les quatre gestionnaires. Chacun se réduit à **un** `dispatch`. Les dés se lancent ici, avec `rollHero()` et `rollMonster()`, et leur résultat part dans l'action (section 4).
4. Supprime les constantes devenues inutiles en haut du fichier : les noms, les vies maximales, `POTION_HEAL` et `initialLog`. Elles vivent maintenant dans `combatReducer.js`. Garde `rollHero` et `rollMonster`.
5. Dans `canDrink` et dans le JSX, lis tout dans `hero` et `monster` (par exemple `hero.health`, `monster.name`, `hero.emoji`). Pour annoncer le coup puissant, appelle `isHeavyTurn(turn)`.

`FighterCard.jsx`, `CombatLog.jsx`, `dice.js` et `App.css` ne changent pas.

**Comment tester :** recharge la page, console ouverte (F12). Compare avec ton projet de la section 1.

- Au départ, « Potion (2) » est désactivé : Odalie est à pleine vie.
- Au tour 3, l'écran annonce « Coup puissant : dégâts doublés ». La riposte écrite au journal est entre 10 et 18 si tu attaques, entre 5 et 9 si tu te défends.
- Finis un combat : les trois boutons se désactivent et « Rejouer » apparaît. Clique dessus : vies, potions, tour et journal reviennent **tous** au départ.
- Gagne au moins une fois, et perds au moins une fois. Pour perdre vite, attaque sans jamais te défendre ni boire.
- La console reste vide.

**Si tu bloques :** section 3 pour `useReducer` et `dispatch`, section 4 (« Le remède ») pour les dés.

### Étape 7 : Changer une règle

En section 1, passer à un coup puissant un tour sur **quatre** demandait cinq modifications dans le code. Essaie sur ta version : remplace le `3` par un `4` dans `isHeavyTurn`, et rien d'autre. Joue jusqu'au tour 4.

**Comment tester :** rien au tour 3. Au tour 4, l'annonce **et** les dégâts doublés arrivent ensemble. (La phrase sous le titre dit encore « un tour sur trois » : c'est un texte, pas une règle.) Remets ensuite le `3`.

**Si tu bloques :** section 5, « Le coup puissant n'est pas dans l'état ». Si le tour 3 est encore annoncé, un `% 3` traîne dans `App.jsx`.

Pour finir, supprime `src/essai.js`.

### Critère de fin

- Le jeu se comporte exactement comme `combat-eparpille`.
- `App.jsx` ne contient plus aucun `useState`, et ses quatre gestionnaires ne calculent rien : un `dispatch` chacun.
- `combatReducer.js` ne contient ni import de React, ni dé, ni `Math.random`, ni `console.log`. La riposte et `% 3` n'y sont écrits qu'une fois.
- Le réducteur ne modifie jamais l'état qu'il reçoit.
- La console est vide, et `npm run lint` ne signale rien.

Une fois fini, et seulement alors, reprends le chapitre à la [section 7](./README.md#7-assembler-puis-mettre-en-ligne). Compare avec [`projets-exemples/combat-reducteur/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/07-combat/projets-exemples/combat-reducteur) et fais les trois expériences. Tes petites fonctions peuvent avoir d'autres noms : ce qui compte, c'est que chaque règle soit écrite une seule fois, au même endroit.

---

## Phase 2 : ANALYZE (Analyser) — 60-75 min

Voici huit réducteurs, ou usages de réducteur, qui se comportent mal. Chaque extrait est **complet** et n'a pas besoin de ton combat. Il contient **une** faute, avec une exception : dans le Bug 4, la faute en cache une seconde, toute petite. Tu corrigeras les deux, dans l'ordre.

Pour tester un extrait dans `mon-rpg` :

1. Crée `src/Bug1.jsx` et colle l'extrait.
2. Dans `src/main.jsx`, change **une** ligne : l'import d'`App`. Écris `./Bug1.jsx` à la place de `./App.jsx`, sans toucher au reste. C'est l'extrait qui s'affiche, et `StrictMode` reste en place.
3. Ouvre la console (F12) et recharge la page.

Fais de même avec `Bug2.jsx`, `Bug3.jsx`... **Recharge la page** à chaque changement d'extrait, et après chaque correction. Pour chacun, **avant** de le tester :

1. **Prédis** ce qui va se passer quand tu cliques, à l'écran et dans la console.
2. **Explique** pourquoi.
3. **Corrige**, puis vérifie que le symptôme a disparu.

Demande aussi son avis au linter, sur l'extrait seul : `npx oxlint src/Bug1.jsx` (avec le bon numéro). Note pour chaque bug s'il a vu quelque chose. Tu en auras besoin dans les questions.

### Bug 1

```jsx
import { useReducer, useState } from "react";

const initialState = { name: "Gratte-Pierre", health: 45 };

function monsterReducer(state, action) {
  switch (action.type) {
    case "hit":
      state.health = Math.max(0, state.health - action.roll);
      return state;
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

export default function Bug1() {
  const [state, dispatch] = useReducer(monsterReducer, initialState);
  const [lanternOn, setLanternOn] = useState(false);

  return (
    <section>
      <p>
        {state.name} : {state.health} points de vie
      </p>
      <button type="button" onClick={() => dispatch({ type: "hit", roll: 8 })}>
        Frapper (8)
      </button>
      <button type="button" onClick={() => setLanternOn(!lanternOn)}>
        {lanternOn ? "Éteindre la lanterne" : "Allumer la lanterne"}
      </button>
    </section>
  );
}
```

*(Clique une fois sur « Frapper » : que montre l'écran ? Y a-t-il une erreur dans la console ? Allume maintenant la lanterne, qui n'a aucun rapport avec le monstre, et relis ses points de vie. Combien en a-t-il perdu, pour un seul coup de 8 ? Compare l'objet reçu et l'objet renvoyé par le réducteur.)*

### Bug 2

```jsx
import { useReducer } from "react";

function rollDice(min, max) {
  const roll = min + Math.floor(Math.random() * (max - min + 1));
  console.log(`🎲 Dé : ${roll}`);
  return roll;
}

const initialState = { gold: 0, chests: 0 };

function treasureReducer(state, action) {
  switch (action.type) {
    case "open":
      return { gold: state.gold + rollDice(1, 100), chests: state.chests + 1 };
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

export default function Bug2() {
  const [state, dispatch] = useReducer(treasureReducer, initialState);

  return (
    <section>
      <p>Coffres ouverts : {state.chests}</p>
      <p>Bourse : {state.gold} pièces d'or</p>
      <button type="button" onClick={() => dispatch({ type: "open" })}>
        Ouvrir un coffre
      </button>
    </section>
  );
}
```

*(L'écran semble juste : c'est la **console** qu'il faut lire. Pour un seul coffre ouvert, combien de lignes « 🎲 » ? Laquelle correspond à la bourse ? Si les deux dés sont égaux, le navigateur peut n'écrire qu'une ligne avec un petit « 2 » : ouvre un autre coffre. Après ta correction, combien de lignes par clic ?)*

### Bug 3

```jsx
import { useReducer } from "react";

const initialState = { turn: 1, health: 40, potions: 2 };

function heroReducer(state, action) {
  switch (action.type) {
    case "wound":
      return { ...state, turn: state.turn + 1, health: Math.max(0, state.health - action.roll) };
    case "potion": {
      const health = Math.min(40, state.health + 10);
      const healed = { ...state, turn: state.turn + 1, health, potions: state.potions - 1 };
    }
    case "restart":
      return initialState;
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

export default function Bug3() {
  const [state, dispatch] = useReducer(heroReducer, initialState);

  return (
    <section>
      <h2>Tour {state.turn}</h2>
      <p>Vie : {state.health} / 40</p>
      <button type="button" onClick={() => dispatch({ type: "wound", roll: 9 })}>
        Encaisser un coup (9)
      </button>
      <button type="button" onClick={() => dispatch({ type: "potion" })} disabled={state.potions === 0}>
        Potion ({state.potions})
      </button>
      <button type="button" onClick={() => dispatch({ type: "restart" })}>
        Rejouer
      </button>
    </section>
  );
}
```

*(Encaisse **trois** coups, puis bois une potion. À quel tour devrais-tu être, avec combien de vie et de potions ? Que montre l'écran ? Quel autre bouton fait exactement la même chose ? Suis le code ligne par ligne à partir de `case "potion"`. Cette fois, lis bien ce que dit le linter.)*

### Bug 4

```jsx
import { useReducer } from "react";

const initialState = { turn: 1, health: 40 };

function heroReducer(state, action) {
  switch (action.type) {
    case "wound":
      return { turn: state.turn + 1, health: Math.max(0, state.health - action.roll) };
    case "defend":
      return { turn: state.turn + 1, health: Math.max(0, state.health - Math.ceil(action.roll / 2)) };
    default:
      return state;
  }
}

export default function Bug4() {
  const [state, dispatch] = useReducer(heroReducer, initialState);

  return (
    <section>
      <h2>Tour {state.turn}</h2>
      <p>Vie : {state.health} / 40</p>
      <button type="button" onClick={() => dispatch({ type: "wound", roll: 9 })}>
        Encaisser un coup (9)
      </button>
      <button type="button" onClick={() => dispatch({ type: "defnd", roll: 9 })}>
        Se défendre
      </button>
    </section>
  );
}
```

*(Clique sur « Se défendre ». L'écran bouge-t-il ? La console dit-elle quelque chose ? Le bouton a un problème, mais ce n'est pas la faute à chercher : trouve d'abord **la ligne qui le cache**. Corrige-la seule, recharge et reclique : tout disparaît, il ne reste que le fond sombre. Que dit maintenant la console ? Tu sais alors quoi corriger dans le bouton.)*

### Bug 5

```jsx
import { useReducer } from "react";

const initialState = { phase: "fight", health: 20, gold: 0 };

function combatReducer(state, action) {
  switch (action.type) {
    case "attack": {
      const health = Math.max(0, state.health - action.heroRoll);
      if (health === 0) {
        return { phase: "won", health, gold: state.gold + 50 };
      }
      return { ...state, health };
    }
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

export default function Bug5() {
  const [state, dispatch] = useReducer(combatReducer, initialState);

  return (
    <section>
      <h2>{state.phase === "won" ? "Victoire !" : "Combat en cours"}</h2>
      <p>Vie du monstre : {state.health} / 20</p>
      <p>Récompense : {state.gold} pièces d'or</p>
      <button type="button" onClick={() => dispatch({ type: "attack", heroRoll: 10 })}>
        Attaquer (10)
      </button>
    </section>
  );
}
```

*(Deux attaques suffisent pour gagner. Continue à cliquer et regarde la récompense. Corrige dans le **réducteur**, pas dans le bouton.)*

### Bug 6

```jsx
import { useReducer } from "react";

const initialState = { phase: "fight", health: 20 };

function combatReducer(state, action) {
  if (state.phase !== "fight") return state;

  switch (action.type) {
    case "attack": {
      const health = state.health - action.heroRoll;
      return { phase: health === 0 ? "won" : "fight", health };
    }
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

export default function Bug6() {
  const [state, dispatch] = useReducer(combatReducer, initialState);

  return (
    <section>
      <h2>{state.phase === "won" ? "Victoire !" : "Combat en cours"}</h2>
      <p>Vie du monstre : {state.health} / 20</p>
      <button type="button" onClick={() => dispatch({ type: "attack", heroRoll: 5 })}>
        Coup léger (5)
      </button>
      <button type="button" onClick={() => dispatch({ type: "attack", heroRoll: 8 })}>
        Coup lourd (8)
      </button>
    </section>
  );
}
```

*(Gagne d'abord avec quatre coups légers : tout va bien. Recharge, puis donne trois coups lourds. Que montrent la vie et le titre ? Le combat peut-il encore se terminer ? Un camarade propose d'écrire seulement `health <= 0` à la place de `health === 0` : qu'est-ce qui resterait faux à l'écran ?)*

### Bug 7

```jsx
import { useReducer } from "react";

const initialState = { turn: 1, heavy: false, health: 60, lastDamage: 0 };

function combatReducer(state, action) {
  const damage = state.turn % 3 === 0 ? action.monsterRoll * 2 : action.monsterRoll;

  switch (action.type) {
    case "attack": {
      const turn = state.turn + 1;
      const health = Math.max(0, state.health - damage);
      return { turn, heavy: turn % 3 === 0, health, lastDamage: damage };
    }
    case "defend": {
      const halved = Math.ceil(damage / 2);
      const health = Math.max(0, state.health - halved);
      return { ...state, turn: state.turn + 1, health, lastDamage: halved };
    }
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

export default function Bug7() {
  const [state, dispatch] = useReducer(combatReducer, initialState);

  return (
    <section>
      <h2>Tour {state.turn}</h2>
      <p>{state.heavy ? "💥 Coup puissant : dégâts doublés" : "Coup normal"}</p>
      <p>Vie : {state.health} / 60</p>
      <p>Derniers dégâts reçus : {state.lastDamage}</p>
      <button type="button" onClick={() => dispatch({ type: "attack", monsterRoll: 6 })}>
        Attaquer
      </button>
      <button type="button" onClick={() => dispatch({ type: "defend", monsterRoll: 6 })}>
        Se défendre
      </button>
    </section>
  );
}
```

*(Le monstre frappe à 6, donc à 12 un tour sur trois. Fais « Attaquer », « Attaquer », « Se défendre » : que dit l'annonce au tour 4 ? Attaque : combien de dégâts ? Recharge, puis fais « Attaquer », « Se défendre » : que dit l'annonce au tour 3 ? Attaque : combien de dégâts ? Ne te contente pas de réparer ces deux parties : fais en sorte que l'annonce ne puisse **jamais** contredire le tour.)*

### Bug 8

```jsx
import { useReducer } from "react";

const HITS_KEY = "react-vania:hits";
const initialState = { health: 45, hits: 0 };

function combatReducer(state, action) {
  switch (action.type) {
    case "hit": {
      const total = Number(localStorage.getItem(HITS_KEY) ?? 0) + 1;
      localStorage.setItem(HITS_KEY, String(total));
      return { health: Math.max(0, state.health - action.roll), hits: state.hits + 1 };
    }
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

export default function Bug8() {
  const [state, dispatch] = useReducer(combatReducer, initialState);

  function handleHit() {
    dispatch({ type: "hit", roll: 3 });
  }

  return (
    <section>
      <p>Vie du monstre : {state.health} / 45</p>
      <p>Coups portés : {state.hits}</p>
      <button type="button" onClick={handleHit}>
        Frapper (3)
      </button>
    </section>
  );
}
```

*(Le registre compte tous les coups portés, même d'une partie à l'autre. Avant de commencer, ouvre le registre du navigateur : dans Chrome ou Edge, onglet **Application**, puis **Local Storage** ; dans Firefox, onglet **Stockage**, puis **Stockage local**. Si la clé `react-vania:hits` existe déjà, supprime-la et recharge. Frappe ensuite trois fois. Que dit l'écran ? Que dit le registre ? Où déplacer l'écriture pour qu'elle n'ait lieu qu'une fois par clic ? Supprime la clé avant de tester ta correction.)*

### Questions de compréhension

**Q1.** Bug 1 : la vie du monstre avait bien changé. Pourquoi l'écran restait-il figé ? Et pourquoi la lanterne a-t-elle tout révélé, avec deux fois trop de dégâts ?

**Q2.** Bugs 2 et 8 : un camarade répond « En production, le réducteur n'est appelé qu'une fois par clic. Je retire `<StrictMode>` et il n'y a plus de bug. » Que lui réponds-tu ? Donne deux raisons de garder le dé et le registre hors du réducteur.

**Q3.** Bug 4 : `default: return state;` a l'air prudent. Pourquoi est-ce un piège ? Pourtant, la garde de ton combat renvoie elle aussi `state` sans rien dire, et elle a raison. Quelle est la différence ?

**Q4.** Bug 5 : un camarade ajoute seulement `disabled={state.phase === "won"}` au bouton. Le symptôme disparaît. Pourquoi gardes-tu quand même une garde dans le réducteur ? Faut-il choisir entre les deux ?

**Q5.** Bugs 6 et 7 : chacun affiche un état impossible. Lequel ? Pour chacun, ta correction répare-t-elle l'état **après** coup, ou l'empêche-t-elle d'exister ?

**Q6.** Fais le tri. Quels bugs le linter a-t-il signalés ? Quels bugs aurais-tu pu trouver **sans navigateur**, avec un fichier `essai.js` comme en Phase 1 ? (Imagine que chaque réducteur est exporté depuis son propre fichier `.js`, avec son état de départ.) Pour deux d'entre eux, écris l'appel que tu ferais et ce que tu comparerais. Quelle partie du Bug 4 un tel fichier ne peut-il pas voir ?

> ✍️ Réponds par écrit. Les solutions sont sur la branche `solutions-ch7-phase2` (à consulter **après** avoir essayé).

**Avant de continuer :** remets `./App.jsx` dans l'import de `main.jsx` et supprime tes fichiers `Bug1.jsx` à `Bug8.jsx`. Dans le registre du navigateur, supprime la clé `react-vania:hits` laissée par le Bug 8. Recharge : ton combat est de retour, la console est vide, et `npm run lint` ne signale rien.

---

## Phase 3 : EVALUATE (Évaluer) — 45-60 min

Tu sais écrire un réducteur. Il reste à savoir quand **ne pas** en écrire. Garde sous les yeux les trois questions de la [section 6](./README.md#6-quand-garder-usestate).

### Partie A : deux écrans, deux façons

Chaque écran est écrit deux fois. Les deux versions d'un même écran font exactement la même chose. Pour les voir tourner, sers-toi de ton **projet d'essai**, pas de `mon-rpg` : remplace **tout** le contenu de `src/App.jsx` par une version, recharge la page, essaie-la, puis passe à la suivante. Une seule version à la fois. Le composant ne s'appelle pas `App`, mais cela ne gêne pas : `main.jsx` importe ce que le fichier exporte par défaut, quel que soit son nom.

**Écran 1 : la fiche du héros.** On tape un nom, on choisit une classe.

*Version A, avec `useState` :*

```jsx
import { useState } from "react";

export default function HeroForm() {
  const [name, setName] = useState("");
  const [heroClass, setHeroClass] = useState("guerrier");

  return (
    <section>
      <label htmlFor="hero-name">Nom</label>
      <input id="hero-name" value={name} onChange={(event) => setName(event.target.value)} />
      <label htmlFor="hero-class">Classe</label>
      <select id="hero-class" value={heroClass} onChange={(event) => setHeroClass(event.target.value)}>
        <option value="guerrier">Guerrier</option>
        <option value="mage">Mage</option>
      </select>
      <p>
        {name || "Inconnu"}, {heroClass}
      </p>
    </section>
  );
}
```

*Version B, avec `useReducer` :*

```jsx
import { useReducer } from "react";

const initialForm = { name: "", heroClass: "guerrier" };

function formReducer(state, action) {
  switch (action.type) {
    case "nameChanged":
      return { ...state, name: action.value };
    case "classChanged":
      return { ...state, heroClass: action.value };
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

export default function HeroForm() {
  const [state, dispatch] = useReducer(formReducer, initialForm);

  return (
    <section>
      <label htmlFor="hero-name">Nom</label>
      <input
        id="hero-name"
        value={state.name}
        onChange={(event) => dispatch({ type: "nameChanged", value: event.target.value })}
      />
      <label htmlFor="hero-class">Classe</label>
      <select
        id="hero-class"
        value={state.heroClass}
        onChange={(event) => dispatch({ type: "classChanged", value: event.target.value })}
      >
        <option value="guerrier">Guerrier</option>
        <option value="mage">Mage</option>
      </select>
      <p>
        {state.name || "Inconnu"}, {state.heroClass}
      </p>
    </section>
  );
}
```

**Écran 2 : la boutique.** On achète des potions et des épées, on revend ses potions. Chaque clic affiche un message.

*Version C, avec `useState` :*

```jsx
import { useState } from "react";

export default function Shop() {
  const [gold, setGold] = useState(100);
  const [potions, setPotions] = useState(0);
  const [swords, setSwords] = useState(0);
  const [message, setMessage] = useState("Bienvenue !");

  // L'achat, écrit une seule fois : `setCount` est la fonction qui range le nouveau nombre.
  function buy(price, count, setCount, text) {
    if (gold < price) {
      setMessage("Pas assez d'or.");
      return;
    }
    setGold(gold - price);
    setCount(count + 1);
    setMessage(text);
  }

  function handleSellPotion() {
    if (potions === 0) {
      setMessage("Rien à vendre.");
      return;
    }
    setGold(gold + 15);
    setPotions(potions - 1);
    setMessage("Potion vendue.");
  }

  return (
    <section>
      <p>
        Or : {gold} · Potions : {potions} · Épées : {swords}
      </p>
      <p>{message}</p>
      <button type="button" onClick={() => buy(30, potions, setPotions, "Une potion de plus.")}>
        Acheter une potion (30)
      </button>
      <button type="button" onClick={() => buy(60, swords, setSwords, "Une épée de plus.")}>
        Acheter une épée (60)
      </button>
      <button type="button" onClick={handleSellPotion}>
        Vendre une potion (15)
      </button>
    </section>
  );
}
```

*Version D, avec `useReducer` :*

```jsx
import { useReducer } from "react";

const initialShop = { gold: 100, potions: 0, swords: 0, message: "Bienvenue !" };

// L'achat, écrit une seule fois : `item` est le nom du champ à augmenter.
function buy(state, item, price, message) {
  if (state.gold < price) return { ...state, message: "Pas assez d'or." };
  return { ...state, gold: state.gold - price, [item]: state[item] + 1, message };
}

function shopReducer(state, action) {
  switch (action.type) {
    case "buyPotion":
      return buy(state, "potions", 30, "Une potion de plus.");
    case "buySword":
      return buy(state, "swords", 60, "Une épée de plus.");
    case "sellPotion":
      if (state.potions === 0) return { ...state, message: "Rien à vendre." };
      return { ...state, gold: state.gold + 15, potions: state.potions - 1, message: "Potion vendue." };
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

export default function Shop() {
  const [state, dispatch] = useReducer(shopReducer, initialShop);

  return (
    <section>
      <p>
        Or : {state.gold} · Potions : {state.potions} · Épées : {state.swords}
      </p>
      <p>{state.message}</p>
      <button type="button" onClick={() => dispatch({ type: "buyPotion" })}>
        Acheter une potion (30)
      </button>
      <button type="button" onClick={() => dispatch({ type: "buySword" })}>
        Acheter une épée (60)
      </button>
      <button type="button" onClick={() => dispatch({ type: "sellPotion" })}>
        Vendre une potion (15)
      </button>
    </section>
  );
}
```

(`[item]: ...` est une **clé calculée** : `item` contient le nom du champ à écrire. Tu l'as croisée dans la [Quête 4](../04-etat/quete-4.md).)

Note chaque version de **1 à 5** pour chaque critère (5 = le mieux), puis justifie en une phrase. Compare A avec B, et C avec D. Comparer A avec D n'aurait pas de sens.

Pour le quatrième critère, imagine une vraie demande. Écran 1 : ajouter un champ « Devise ». Écran 2 : ajouter une taxe de 5 pièces d'or sur chaque achat. Compte les endroits à modifier.

| Critère (5 = le mieux) | Fiche A | Fiche B | Boutique C | Boutique D |
|------------------------|---|---|---|---|
| Le code est court pour ce qu'il fait | | | | |
| Chaque règle est écrite une seule fois | | | | |
| On risque peu d'oublier une mise à jour qui va avec une autre | | | | |
| La nouvelle demande touche peu d'endroits | | | | |
| Un camarade comprend vite ce que fait un clic ou une saisie | | | | |
| On peut vérifier les règles sans React ni navigateur (aucune règle à vérifier : 5) | | | | |
| **Total** | | | | |

Puis réponds :

1. Quelle version gardes-tu pour chaque écran ? Le total est-il d'accord avec toi ? Si non, quel critère compte plus que les autres, ici ?
2. C et D écrivent toutes les deux l'achat **une seule fois**. Ce n'est donc pas `useReducer` qui évite les règles recopiées : une fonction bien choisie suffit. Alors, qu'apporte vraiment le réducteur à la boutique ? Compte ce qu'un achat réussi change, et cherche ce qui garantit que tout change ensemble.
3. Une boutique de cette taille peut-elle rester en version C ? Qu'est-ce qui te ferait passer à D ?

### Partie B : `useState`, `useReducer`, ou aucun des deux ?

Tranche chaque cas et justifie en une phrase. « Aucun des deux » est une réponse possible : certaines valeurs se calculent pendant le rendu.

| Situation | Ton choix | Pourquoi ? |
|-----------|-----------|------------|
| Le volume de la musique, réglé par un curseur | | |
| Une expédition : la position, les rations, l'or et le journal. Marcher, camper ou fouiller mange une ration et ajoute une ligne au journal ; sans ration, l'expédition échoue | | |
| La largeur de la barre de vie, en pourcentage | | |
| Afficher ou masquer les règles du jeu | | |
| Le niveau du héros, quand son expérience totale est déjà rangée et qu'un niveau vaut toujours 100 points | | |
| Le monstre choisi dans une liste, avant le combat | | |
| « Héros en danger » quand il a moins du quart de sa vie | | |
| Un éditeur de carte avec « Annuler » et « Rétablir » : la carte, ses versions passées, ses versions annulées | | |
| Trois champs indépendants : nom du joueur, couleur préférée, langue | | |
| Un chronomètre : le temps écoulé, et s'il tourne ou non | | |

### Partie C : le code d'un camarade

Un camarade a fini son jeu. Pour chaque choix, décide : **garder**, ou **changer** (en quoi ?). Justifie.

| Ce qu'il a écrit | Garder ou changer ? | Pourquoi ? |
|------------------|---------------------|------------|
| Un `soundReducer` avec une seule action, `"toggleSound"`, qui renvoie `!state` | | |
| `useReducer` pour le combat, et `useState` pour le nom tapé par le joueur, dans le même composant | | |
| Deux `useState` : `isWon` et `isLost` | | |
| Dans l'état du combat, un champ `showRules`, inversé par une action `"toggleRules"` | | |
| `dispatch({ type: "setMonsterHealth", value: monster.health - 8 })` dans le gestionnaire « Attaquer » | | |
| Dans l'état du combat, un champ `isHeroHurt`, mis à jour par chaque action | | |

### Débat

1. Écran 1 : à partir de quelle évolution de la fiche passerais-tu à un réducteur ? Décris une **règle**, pas un nombre de champs.
2. « Je mets `useReducer` partout, comme ça mon code est cohérent. » Que gagne ce camarade ? Que paient ceux qui lisent son code ?
3. Reprends les trois questions de la section 6 pour le chronomètre de la Partie B. Combien de « oui » ? Deux élèves peuvent-ils répondre différemment et avoir raison tous les deux ?

**Il n'y a pas de réponse unique** pour les notes de la Partie A ni pour le chronomètre. Pour les autres cas, une réponse est nettement meilleure que les autres. Sauras-tu la défendre ?

---

## Phase 4 : CREATE libre (Défi) — 120-135 min

Jusqu'ici, tout le monde a le même combat. Maintenant, il devient **le tien** : ton univers, une règle que tu inventes, et une adresse à envoyer à qui tu veux.

| Étape | Ce que tu fais | Durée |
|-------|----------------|-------|
| 1 | Choisir ton univers | 15 min |
| 2 | Ajouter une règle à toi | 40-45 min |
| 3 | Préparer le jeu pour la mise en ligne | 10 min |
| 4 | Installer Git et te connecter à GitHub | 15-20 min |
| 5 | Envoyer ton code | 10 min |
| 6 | Publier le jeu | 15 min |
| 7 | Écrire le README de ton dépôt | 10 min |
| 8 | Répondre aux questions de relecture | 5-10 min |

> ⏱️ L'étape 4 est comptée avec Git **déjà installé**. Tape `git --version` dans un terminal : si la commande est inconnue, ou si tu n'as pas de compte GitHub, fais l'[étape 4](#étape-4--git-et-github) la veille. Certains téléchargements sont longs, surtout sur Mac.

Tu travailles dans `mon-rpg`, sur le réducteur que tu as écrit en Phase 1.

### Étape 1 : Ton univers

Choisis un lieu, un héros, un adversaire. Un phare, une cuisine, une station spatiale : tout marche.

> 📌 **Invente tes personnages.** Ton code sera public. Un héros de film ou de jeu connu appartient à quelqu'un d'autre. Et un univers à toi parle mieux de toi à un recruteur.

1. Dans `combatReducer.js`, change `initialState` : les noms, les émojis, la première ligne du journal. Change aussi les phrases des règles (« frappe », « boit une potion », « s'écroule »...).
2. Dans `App.jsx`, change les textes : le titre, le sous-titre, l'annonce de victoire, celle de défaite, et les boutons si tu veux.
3. Dans `App.css`, change l'apparence. Dans le bloc `:root`, `--cam` est un texte de la petite ligne tout en haut de la page (« CAM 07 »). Ajoutes-y `--signal: #9be564;` et toute la couleur jaune du thème change. Choisis la tienne, assez claire pour rester lisible sur le fond noir.

**Ce que tu ne renommes pas :** `phase`, `turn`, `hero`, `monster`, `potions`, `log`, les types `"attack"`, `"defend"`, `"potion"`, `"restart"`, et `combatReducer`, `initialState`, `isHeavyTurn`. Le Chapitre 8 continue ce projet et compte sur ces noms. Un bouton peut afficher « Tisane » : le champ s'appelle toujours `potions`.

**Comment tester :** dans l'éditeur, cherche « Odalie », « Gratte-Pierre » et « carrière » dans tout le dossier `src` (Ctrl+Maj+F, ou Cmd+Maj+F sur Mac). Il ne doit rien rester. Le nom de ton héros n'est écrit qu'**une** fois, dans `initialState`.

### Étape 2 : Ta règle

Ajoute **une** règle au réducteur. Elle peut demander un nouveau champ dans l'état, un nouveau type d'action, les deux, ou aucun des deux. Invente la tienne, ou pars d'une de ces idées :

| Idée | Dans l'état | Action | À l'écran | Le piège |
|------|-------------|--------|-----------|----------|
| **Dernier souffle** (facile) : presque à terre, le héros frappe plus fort | rien | aucune nouvelle | une annonce | « presque à terre » se **calcule** à partir de `hero.health` : ne le range pas dans l'état. La règle et l'annonce posent la même question : écris-la une seule fois, dans une petite fonction exportée, comme `isHeavyTurn` |
| **Armure** (facile) : elle absorbe quelques dégâts et s'use à chaque coup | `armor`, un nombre | aucune nouvelle | l'armure restante | l'armure ne descend pas sous 0, et les dégâts non plus |
| **Viser** (moyen) : on perd un tour, le prochain coup est bien plus fort | `focused`, vrai ou faux | `"focus"`, avec `monsterRoll` | un bouton et une annonce | doubler ne suffit pas : viser puis frapper vaudrait deux coups ordinaires |
| **Bombe** (moyen) : gros dégâts, une seule fois par combat | `bombs`, un nombre | `"bomb"`, avec `bombRoll` et `monsterRoll` | un bouton avec le stock | elle peut achever le monstre : il ne doit pas riposter |
| **Poison** (difficile) : le monstre perd un peu de vie à chaque tour | `poison`, les tours restants | `"poison"`, avec `monsterRoll` | un bouton et les tours restants | il agit aussi quand tu te défends, et peut donner la victoire |

**Avant de coder**, écris ta règle en une phrase. Puis réponds sur une feuille :

- Quel champ ajoutes-tu, et quelle est sa valeur de départ ? Peux-tu le calculer au lieu de le stocker ?
- Quelle action envoies-tu ? Quels dés faut-il lancer ?
- Le monstre riposte-t-il ? Le tour avance-t-il ?
- Quand ce choix est-il impossible ?

**Ce que ta règle doit respecter :**

1. Elle est écrite dans `combatReducer.js`, et nulle part ailleurs. Le gestionnaire lance les dés et fait un `dispatch`.
2. Le réducteur reste **pur** : ni dé, ni `console.log`, ni modification de l'état reçu.
3. Son effet se **voit** : dans une annonce, un bouton ou une valeur affichée, et dans le journal quand elle change un coup.
4. Si elle ajoute un choix, le monstre riposte avec la même petite fonction que pour les autres actions. Ne recopie pas la riposte.
5. Un choix impossible renvoie `state` tel quel, et son bouton est désactivé.
6. Une fois le combat terminé, elle ne fait plus rien. « Rejouer » remet aussi ton nouveau champ à sa valeur de départ.
7. Les règles du cours marchent toujours. Aucun avertissement dans la console, et `npm run lint` ne signale rien.

Bonne nouvelle pour le point 6 : si ta garde est en haut du réducteur, et si ton champ est déclaré dans `initialState`, tu n'as rien à ajouter. Vérifie-le quand même.

**Comment tester, sans navigateur :** recrée `src/essai.js`, et remplace l'action de la ligne 4 par la tienne.

```js
// src/essai.js
import { combatReducer, initialState } from "./combatReducer.js";

const action = { type: "focus", monsterRoll: 7 }; // ton action à toi
const start = initialState; // l'état avant ton action
const before = JSON.stringify(start);
const won = { ...start, phase: "won" };
const lost = { ...start, phase: "lost" };
const after = combatReducer(start, action);

console.log(after); // ton champ, le tour, le journal : tout est-il juste ?
console.log(JSON.stringify(start) === before); // l'état reçu est intact
console.log(combatReducer(won, action) === won); // rien après une victoire
console.log(combatReducer(lost, action) === lost); // rien après une défaite
console.log(combatReducer(after, { type: "restart" }) === initialState); // tout revient
```

Lance `node src/essai.js` : l'état s'affiche, suivi de quatre `true`. Ta règle n'a pas d'action à elle ? Utilise `{ type: "attack", heroRoll: 8, monsterRoll: 7 }`. Si elle ne joue que dans certains cas (« presque à terre »), change seulement la ligne de `start`. Par exemple, pour un héros à 5 points de vie : `{ ...initialState, hero: { ...initialState.hero, health: 5 } }`.

**Puis dans le navigateur :** joue cinq combats avec ta règle, et cinq sans. Elle doit donner envie de s'en servir, sans faire gagner à tous les coups. Sinon, change les nombres : la vie du monstre, les dés, la force de ta règle.

**Si tu bloques :** relis ton `case "potion"`. Il a déjà tout : un cas refusé, un champ qui change, puis la riposte. Au bout de 45 minutes, prends une idée marquée « facile ». Une petite règle qui marche vaut mieux qu'une grande à moitié finie.

Pour finir, supprime `src/essai.js`.

### Étape 3 : Préparer le jeu

Jusqu'ici, `npm run dev` faisait tourner ton jeu pour toi seul. Pour le publier, Vite en fabrique une version compacte, dans un dossier `dist` : c'est le **build**, ou version de production.

1. Dans `index.html`, à la racine du projet, donne un vrai titre à l'onglet, entre `<title>` et `</title>`. Remplace aussi `lang="en"` par `lang="fr"` : la page est en français. Tu peux supprimer le dossier `src/assets` et le fichier `public/icons.svg` : ils viennent du gabarit, et ton jeu ne s'en sert pas.
2. Dans `vite.config.js`, ajoute la ligne `base` :

   ```js
   // vite.config.js
   import react from '@vitejs/plugin-react'
   import { defineConfig } from 'vite'

   // https://vite.dev/config/
   export default defineConfig({
     base: "./",
     plugins: [react()],
   })
   ```

   **Pourquoi ?** Ton jeu ne sera pas à la racine d'un site, mais dans un sous-dossier : `https://ton-pseudo.github.io/mon-rpg/`. Par défaut, la page demande ses fichiers à la racine, `/assets/...`, où il n'y a rien. Avec `base: "./"`, elle les cherche **à partir de l'endroit où elle se trouve**.
3. Vérifie, puis construis :

   ```bash
   npm run lint
   npm run build
   ```

**Comment tester :** ouvre `dist/index.html` dans ton éditeur. Les chemins des fichiers commencent par `./assets/`, avec le point. Sans le point, la ligne `base` manque, ou tu n'as pas relancé le build. Ensuite, `npm run preview` affiche une adresse : ouvre-la et joue un combat dans la version construite.

(`npm run preview` sert le jeu à la racine. Il marcherait donc même sans `base` : c'est bien le point devant `/assets/` qu'il faut vérifier.)

### Étape 4 : Git et GitHub

Deux outils à ne pas confondre. **Git** est un programme, sur ton ordinateur. Il enregistre des versions de ton projet. **GitHub** est un site qui héberge ces projets. Un projet suivi par Git s'appelle un **dépôt**.

1. **Vérifie que Git est là** :

   ```bash
   git --version
   ```

   Un numéro de version s'affiche ? Passe au point 2. Sinon, installe-le :
   - **Windows** : télécharge-le sur https://git-scm.com/downloads et garde les choix proposés. Ouvre ensuite un **nouveau** terminal.
   - **Mac** : la commande ci-dessus propose d'installer les outils de développement. Accepte, puis attends la fin.
   - **Linux** : `sudo apt install git` sur Ubuntu ou Debian, `sudo dnf install git` sur Fedora.
2. **Crée ton compte** sur https://github.com si tu n'en as pas, et confirme ton adresse e-mail. Ton pseudo fera partie de l'adresse du jeu : choisis-en un que tu montrerais à un recruteur.
3. **Choisis l'adresse e-mail qui signera ton code.** Chaque version enregistrée porte un nom et une adresse, et **tout le monde peut les lire** dans un dépôt public. Pour garder la tienne privée, GitHub t'en offre une autre, dite **noreply**. Sur GitHub, clique sur ta photo, puis **Settings**, puis **Emails**. Coche **Keep my email addresses private**. Ton adresse noreply s'affiche sur cette même page. Elle ressemble à `12345678+ton-pseudo@users.noreply.github.com`, avec **ton** numéro : copie-la, ne la devine pas.
4. **Présente-toi à Git**, une seule fois par ordinateur. Remplace le nom par le tien, et l'adresse par celle que tu viens de copier :

   ```bash
   git config --global user.name "Ton nom ou ton pseudo"
   git config --global user.email "12345678+ton-pseudo@users.noreply.github.com"
   ```

   La première commande règle le nom qui signe tes versions, la seconde l'adresse. `--global` veut dire « pour tous mes projets ».
5. **Prépare la connexion.** GitHub n'accepte plus le mot de passe de ton compte dans le terminal. Un petit programme s'en charge, en passant par ton navigateur :
   - **Windows** : rien à faire. Il est installé avec Git. Une fenêtre de connexion s'ouvrira à ton premier envoi.
   - **Mac** : il te faut **GitHub CLI** (`gh`), la commande officielle de GitHub. Elle s'installe avec **Homebrew**, un programme qui installe des outils depuis le terminal. Si `brew --version` ne répond pas, copie la commande affichée sur https://brew.sh dans ton terminal. À la fin, Homebrew affiche « Next steps » : tape aussi les commandes indiquées là. Ensuite :

     ```bash
     brew install gh
     ```

   - **Linux** : installe aussi **GitHub CLI**, en suivant https://github.com/cli/cli#installation.

   Sur Mac et Linux, connecte-toi ensuite :

   ```bash
   gh auth login
   ```

   Choisis **GitHub.com**, puis **HTTPS**. À la question sur l'authentification de Git (« Authenticate Git with your GitHub credentials? »), réponds **oui**. Choisis enfin la connexion par navigateur, et recopie le code affiché.

**Comment tester :** `git config --global user.name` et `git config --global user.email` affichent ce que tu as écrit. Sur Mac et Linux, `gh auth status` affiche ton pseudo.

### Étape 5 : Le premier envoi

**D'abord, crée un dépôt vide sur GitHub.**

1. Va sur https://github.com/new.
2. Nom du dépôt (**Repository name**) : `mon-rpg`, ou le nom de ton jeu, sans espace ni accent.
3. Choisis **Public**. Avec un compte gratuit, GitHub Pages en a besoin, et un recruteur doit pouvoir lire ton code.
4. N'ajoute **ni README, ni `.gitignore`, ni licence**. Le dépôt doit rester vide pour recevoir ton projet.
5. Valide avec **Create repository**.

**Ensuite, dans le terminal, place-toi dans `mon-rpg`** et tape :

```bash
git status
```

Cette commande demande à Git où il en est. Selon la langue de Git, tu dois lire :

- `fatal: not a git repository`, ou
- `fatal`, suivi de `ni ceci ni aucun de ses répertoires parents n'est un dépôt git`.

C'est normal : ton projet n'est pas encore un dépôt. Continue.

Si la réponse commence plutôt par `On branch` ou `Sur la branche`, ton dossier est déjà **dans** un dépôt, sans doute celui du cours. Arrête-toi, déplace `mon-rpg` ailleurs, puis recommence.

Tape maintenant ces commandes une par une :

```bash
git init -b main
```

Crée le dépôt dans ce dossier, avec une **branche** (une ligne de versions) nommée `main`.

```bash
git add .
```

Choisit les fichiers à enregistrer. Le point veut dire « tout ce dossier ». Sous Windows, des messages sur `LF` et `CRLF` peuvent apparaître : ils sont sans danger.

```bash
git status
```

Montre ce qui va être enregistré. **Lis cette liste.** Tu dois y voir `package.json`, `package-lock.json` et les fichiers de `src/`, mais **ni `node_modules`, ni `dist`**. C'est le travail du fichier `.gitignore`, créé par Vite : il nomme ce que Git doit ignorer. `node_modules` pèse très lourd, et `npm install` sait le refabriquer. Vérifie aussi qu'aucun fichier ne contient un mot de passe ou une donnée personnelle : tout sera public.

```bash
git commit -m "Première version de mon jeu"
```

Enregistre une version, appelée **commit**, avec un message qui la décrit. Elle est encore sur ton ordinateur.

```bash
git remote add origin https://github.com/TON-PSEUDO/mon-rpg.git
```

Donne à Git l'adresse du dépôt GitHub, et l'appelle `origin`. Remplace `TON-PSEUDO`, et `mon-rpg` si tu as choisi un autre nom.

```bash
git push -u origin main
```

Envoie la branche `main` vers `origin`. `-u` retient ce choix : ensuite, `git push` suffira. Sous Windows, connecte-toi dans la fenêtre qui s'ouvre.

**Comment tester :** recharge la page de ton dépôt sur GitHub. Tes fichiers y sont, sans `node_modules`.

**Si l'envoi est refusé :**

| Message | Ce qu'il faut faire |
|---------|---------------------|
| Le terminal demande `Username` et `Password`, ou répond `Authentication failed` (`Échec d'authentification`) | Le mot de passe du compte ne marche pas ici. Annule avec Ctrl+C. **Mac et Linux** : refais le point 5 de l'étape 4. **Windows** : efface l'ancienne connexion (voir sous ce tableau), puis renvoie |
| `Repository not found` | L'adresse est fausse. Vérifie-la avec `git remote -v`, puis corrige avec `git remote set-url origin` suivi de la bonne adresse |
| `[rejected]` ou `[rejeté]`, avec `fetch first` | Le dépôt GitHub n'était pas vide. Le plus simple : supprime-le en bas de ses **Settings**, recrée-le sans README et renvoie |
| `GH007` et une phrase sur une adresse e-mail privée | Ton commit porte ta vraie adresse. Refais le point 4 de l'étape 4 avec l'adresse noreply, tape `git commit --amend --reset-author --no-edit` (refait le dernier commit avec ta nouvelle signature), puis renvoie |

**Effacer l'ancienne connexion sous Windows :** dans le menu Démarrer, cherche **Gestionnaire d'identification** (*Credential Manager*). Ouvre **Informations d'identification Windows**, puis supprime l'entrée qui contient `github.com`. Au prochain `git push`, la fenêtre de connexion s'ouvre à nouveau.

### Étape 6 : Publier le jeu

Ton code est en ligne, mais pas encore ton jeu. Un navigateur ne sait pas lire du JSX : il faut d'abord un build. Tu vas confier ce travail à **GitHub Actions**, un service de GitHub qui exécute des commandes sur ses propres machines. Le fichier qui les décrit s'appelle un **workflow**.

**D'abord, active Pages.** Sur la page de ton dépôt :

1. Ouvre l'onglet **Settings** du dépôt (pas les réglages de ton compte).
2. Dans la colonne de gauche, clique sur **Pages**.
3. Sous **Build and deployment**, ouvre le menu **Source** et choisis **GitHub Actions**.

GitHub te propose alors des modèles de workflow. Ignore-les : le cours te donne le tien.

**Ensuite, ajoute le workflow.**

1. Dans ton éditeur, à la racine de `mon-rpg`, crée le fichier `.github/workflows/deploy.yml`. Attention au point devant `github`, et au `s` de `workflows`.
2. Copie dedans tout le contenu de [`mise-en-ligne/deploy.yml`](./mise-en-ligne/deploy.yml). Lis les commentaires : ils disent ce que fait chaque partie. Tu n'as rien à modifier.
3. Envoie-le, avec les trois commandes que tu utiliseras désormais à **chaque** changement :

   ```bash
   git add .
   git commit -m "Publie le jeu avec GitHub Actions"
   git push
   ```

**Regarde le travail se faire.** Sur GitHub, ouvre l'onglet **Actions**, puis clique sur la ligne du haut. Le rond jaune veut dire « en cours », la coche verte « réussi », la croix rouge « raté ». Compte quelques minutes.

**Comment tester :** ouvre `https://TON-PSEUDO.github.io/mon-rpg/`. Si ton dépôt porte un autre nom, mets ce nom à la place de `mon-rpg`. L'adresse est aussi écrite dans **Settings**, puis **Pages**. Joue un combat, console ouverte, puis essaie sur ton téléphone. GitHub peut mettre jusqu'à 10 minutes à afficher une nouvelle version.

> 💡 **Tu as envoyé `deploy.yml` avant d'activer Pages ?** Le workflow échoue à l'étape « Préparer Pages » : croix rouge, et un message qui commence par `Get Pages site failed`. Rien n'est cassé. Active Pages comme ci-dessus, retourne dans **Actions**, ouvre la ligne en échec, puis clique sur **Re-run jobs** et **Re-run all jobs**.

#### Ça ne marche pas ?

Ouvre la page du jeu, puis les outils du navigateur (F12). Va sur l'onglet **Réseau** (**Network**) et recharge : il liste les fichiers demandés. Un code `200` veut dire « trouvé », `304` « inchangé, déjà dans le navigateur » : les deux vont bien. `404` veut dire « introuvable ».

La page est vide ? Regarde d'abord sa **couleur**. Avec le thème sombre du cours, elle te met déjà sur la piste. Si tu as choisi un fond clair, fie-toi aux onglets **Console** et **Réseau**.

| Ce que tu vois | Comment le reconnaître | Que faire |
|----------------|------------------------|-----------|
| **Page vide, fond sombre** : une erreur JavaScript | **Console** : une erreur rouge, comme `Uncaught Error: Action inconnue : atack`. **Réseau** : tout est en `200` ou `304`. Le fond sombre prouve que le CSS est arrivé | C'est ton code. Cherche la même erreur avec `npm run dev`, corrige, puis envoie |
| **Page toute blanche** : des fichiers introuvables | **Réseau** : le `.js` et le `.css` en `404`, avec une adresse **sans** `/mon-rpg/`, comme `ton-pseudo.github.io/assets/...` | Il manque `base: "./"` dans `vite.config.js`, ou tu ne l'as pas envoyé. Corrige, puis envoie |
| **Page toute blanche**, et `main.jsx` en `404` | **Réseau** : le fichier introuvable est `/src/main.jsx`. GitHub publie ton code brut au lieu du build | Dans **Settings**, **Pages**, la source est restée sur une branche. Choisis **GitHub Actions**, puis relance le workflow |
| **La page 404 de GitHub** | Un grand « 404 » et « There isn't a GitHub Pages site here. » ou « File not found » : ton jeu n'est même pas chargé | Vérifie l'adresse (pseudo, nom du dépôt, majuscules), puis la coche verte dans **Actions**. Elle est verte ? Attends 10 minutes |
| **Croix rouge dans Actions** | Clique sur la ligne, puis sur `deploy` : l'étape en échec porte la croix, et son texte dit pourquoi | Regarde son nom dans la liste ci-dessous |

Pour un workflow en échec, selon l'étape :

- **« Installer Node » ou « Installer les dépendances »** : `package-lock.json` manque, ou ne correspond plus à `package.json`. Tape `npm install`, puis envoie les deux fichiers.
- **« Construire le jeu »** : tape `npm run build` chez toi, l'erreur est souvent la même. Si tout marche chez toi, cherche une **majuscule**. Sur Windows et Mac, `./fighterCard.jsx` trouve en général `FighterCard.jsx`. Sur les machines Linux de GitHub, non.
- **« Préparer Pages » ou « Publier »** : Pages n'est pas activé. Lis l'encadré 💡 plus haut.

Deux cas plus rares. **Aucune ligne dans Actions** : vérifie que le fichier est bien dans `.github/workflows/`, et que ta branche s'appelle `main`. **L'envoi est refusé et le message parle de `workflow` scope** : ta connexion n'a pas le droit d'envoyer ce type de fichier. **Mac et Linux** : tape `gh auth refresh -h github.com -s workflow` (redemande une connexion avec ce droit), puis renvoie. **Windows** : efface l'ancienne connexion, comme à l'étape 5, puis renvoie.

### Étape 7 : Le README de ton dépôt

GitHub affiche le fichier `README.md` sous la liste de tes fichiers. C'est la première chose qu'un visiteur lit. Pour l'instant, c'est celui de Vite : il ne dit rien de ton jeu.

Vide-le et écris le tien, en 10 à 20 lignes. Réponds à ces questions, avec tes mots :

1. **Le jeu :** qui affronte qui, et où ? Que fait le joueur à chaque tour ?
2. **Le lien :** où y joue-t-on ? Place-le tout en haut.
3. **Ta règle :** laquelle as-tu ajoutée ? Quel choix donne-t-elle au joueur ? Dans quel fichier la trouve-t-on ?
4. **Ce que tu as appris :** quel problème t'a résisté, et comment l'as-tu résolu ? Un exemple précis vaut mieux qu'une liste de technologies.
5. **D'où vient le projet :** qu'est-ce qui vient du cours, et qu'est-ce qui vient de toi ? Le dire franchement inspire confiance.

En Markdown, `# Titre` écrit un titre, et `[Jouer](https://...)` un lien. Une capture d'écran est un plus, pas une obligation.

Envoie-le avec les trois commandes de l'étape 6, et un message qui décrit ce changement.

**Comment tester :** ouvre ton dépôt dans une fenêtre de navigation privée, comme un inconnu. Comprends-tu le jeu en trente secondes ? Le lien marche-t-il ?

### Étape 8 : Et maintenant, le vrai travail

Réponds par écrit :

1. **Ta règle.** Quel état impossible pouvait-elle créer, et qu'est-ce qui l'empêche dans ton code ? Que se passe-t-il si son action arrive après une victoire ?
2. **Ton univers.** Combien de fichiers as-tu changés pour les textes ? Combien pour ta règle ? Ton réducteur contient encore des phrases pour le journal : est-ce gênant, si tu veux un jour traduire ton jeu ?
3. **En ligne.** Ton jeu publié n'a plus le double appel de `StrictMode`. Pourquoi ton réducteur doit-il quand même rester pur ? Et pourquoi n'envoies-tu ni `node_modules` ni `dist`, alors que le site a besoin des deux pour exister ?
4. **La suite.** Tu voudrais que le combat survive au rechargement, comme ton Carnet du [Chapitre 6](../06-effets/README.md). Retrouve les lignes du Carnet qui lisent et écrivent le registre. Lesquelles recopierais-tu telles quelles ? Lesquelles changeraient ? Imagine une fonction qui les contient une fois pour toutes : que lui donnerais-tu, et que te rendrait-elle ?

**La question 4 annonce le Chapitre 8.** Un composant réutilise de l'affichage. Pour réutiliser de la **logique**, avec son état et ses effets, on écrit ses propres hooks. Garde ta réponse, elle te servira.

### Bonus (optionnel)

- **Mille combats en une seconde.** Ton réducteur marche sans navigateur, et `dice.js` aussi. Écris un fichier lancé avec Node qui joue 1 000 combats, en choisissant toujours la même stratégie, et compte les victoires. Compare « toujours attaquer » avec « se défendre aux coups puissants, boire quand la vie est basse », puis avec ta règle. Règle ensuite ton jeu : la première doit perdre souvent, la deuxième gagner plus souvent. (Une boucle `while (state.phase === "fight")` rejoue tant que le combat dure.)
- **Le clavier.** A pour attaquer, D pour se défendre, P pour la potion. Il te faut un écouteur `keydown` sur `window`, avec son nettoyage ([Chapitre 6](../06-effets/README.md)). Une touche n'a pas de `disabled` : regarde ta garde faire son travail.

---

## Validation finale

Tu as fini la Quête 7 quand :

- ✅ Phase 1 : le combat tourne avec `useReducer`, toutes ses règles sont dans `combatReducer.js`, et les dés sont lancés dans les gestionnaires
- ✅ Phase 2 : les 8 extraits prédits, expliqués et corrigés, les 6 questions répondues par écrit
- ✅ Phase 3 : les grilles remplies et justifiées
- ✅ Phase 4 : le jeu a ton univers et ta règle, « Rejouer » remet tout au départ, la console est vide, le jeu s'ouvre à son adresse publique, le README de ton dépôt est écrit, et les 4 questions de relecture sont répondues

**Bravo, aventurier : ton combat a un arbitre, et ton jeu a une adresse.** Envoie-la à quelqu'un. Puis garde ce projet bien au chaud : au [Chapitre 8](../08-hooks/README.md), il apprendra à se souvenir.
