# Phase 2 Solutions : ANALYZE (Analyser)

> ✋ Ne lis ce fichier qu'**après** avoir fait tes prédictions et testé les huit extraits toi-même.

Chaque extrait a été exécuté dans un projet Vite neuf, **avec le `StrictMode`** du `main.jsx` par défaut, donc en développement. Quand la production se comporte autrement, c'est précisé. L'avis du linter est celui de `npx oxlint src/BugN.jsx`, lancé sur l'extrait seul.

Pour chaque extrait : la **prédiction** (ce qui se passe vraiment), la **raison**, la **correction** complète, et la section du chapitre qui en parle. Les six questions viennent ensuite, puis des pistes pour la Phase 3.

---

## Bug 1 : l'état modifié en place

### Réponse

**Prédiction :** tu cliques sur « Frapper », et l'écran reste à **45**. Aucune erreur dans la console. Tu allumes la lanterne, et le monstre passe d'un coup à **29** : il a perdu 16 points pour un seul coup de 8. Le linter ne dit rien. En production, la lanterne montrerait 37 : le réducteur n'est appelé qu'une fois, mais l'écran est toujours en retard.

**Raison courte :** `state.health = ...; return state;` modifie l'objet reçu, puis renvoie **ce même objet**. React compare l'ancien et le nouveau : c'est le même, il n'affiche rien ([section 2, « Un réducteur est pur »](../README.md#un-réducteur-est-pur)). `StrictMode` a appelé le réducteur deux fois sur cet objet : 45, puis 37, puis 29. La lanterne provoque un rendu, et ce rendu lit l'objet abîmé.

### Correction

On renvoie un **nouvel** objet.

```jsx
import { useReducer, useState } from "react";

const initialState = { name: "Gratte-Pierre", health: 45 };

function monsterReducer(state, action) {
  switch (action.type) {
    case "hit":
      // ✅ Un nouvel objet : l'état reçu reste intact.
      return { ...state, health: Math.max(0, state.health - action.roll) };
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

Un coup : 37, tout de suite. La lanterne ne change plus rien à la vie. Le réducteur est toujours appelé deux fois, mais les deux appels partent de 45 et donnent 37.

---

## Bug 2 : le dé dans le réducteur

### Réponse

**Prédiction :** un clic ouvre un seul coffre, et la bourse se remplit. L'écran semble juste. Mais la console affiche **deux** lignes « 🎲 » pour ce clic, en général avec deux nombres différents. La bourse correspond à la **seconde** ; la première a disparu. Le linter ne dit rien. En production, une seule ligne.

**Raison courte :** `rollDice` est appelé **dans** le réducteur. `StrictMode` l'appelle deux fois pour la même action et obtient deux réponses. Le résultat ne dépend plus seulement de `state` et d'`action` : le réducteur n'est plus pur ([section 4](../README.md#4-le-hasard-reste-dehors)).

### Correction

Le joueur lance le dé, puis annonce le résultat.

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
      return { gold: state.gold + action.roll, chests: state.chests + 1 };
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

export default function Bug2() {
  const [state, dispatch] = useReducer(treasureReducer, initialState);

  // ✅ Le dé est lancé au clic, et le réducteur reçoit son résultat.
  function handleOpen() {
    dispatch({ type: "open", roll: rollDice(1, 100) });
  }

  return (
    <section>
      <p>Coffres ouverts : {state.chests}</p>
      <p>Bourse : {state.gold} pièces d'or</p>
      <button type="button" onClick={handleOpen}>
        Ouvrir un coffre
      </button>
    </section>
  );
}
```

Un clic, **une** ligne « 🎲 », et c'est ce nombre qui entre dans la bourse. Tu as écrit le `dispatch` directement dans `onClick` ? C'est juste aussi : c'est toujours un gestionnaire.

---

## Bug 3 : le `return` oublié

### Réponse

**Prédiction :** après trois coups, tu es au tour 4, avec 13 points de vie. La potion devrait donner le tour 5, 23 points de vie et une potion. L'écran montre le **tour 1**, **40 / 40** et **deux** potions : exactement ce que fait « Rejouer ».

Le linter a vu quelque chose : `Variable 'healed' is declared but never used.` (règle `no-unused-vars`).

**Raison courte :** le `case "potion"` calcule le bon état, le range dans `healed`, et n'en fait rien. Sans `return`, rien n'arrête la fonction. JavaScript continue dans le `case` suivant, `"restart"`, qui renvoie `initialState` ([section 2, « Le réducteur : ce qu'on en fait »](../README.md#le-réducteur--ce-quon-en-fait)).

### Correction

```jsx
import { useReducer } from "react";

const initialState = { turn: 1, health: 40, potions: 2 };

function heroReducer(state, action) {
  switch (action.type) {
    case "wound":
      return { ...state, turn: state.turn + 1, health: Math.max(0, state.health - action.roll) };
    case "potion": {
      const health = Math.min(40, state.health + 10);
      // ✅ Le `return` fait sortir de la fonction, avec le nouvel état.
      return { ...state, turn: state.turn + 1, health, potions: state.potions - 1 };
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

Trois coups puis une potion : tour 5, vie 23, « Potion (1) ».

Le message du linter ne parle pas de `return`. Il dit seulement que ton calcul ne sert à rien. C'était la bonne piste : une variable inutilisée est souvent un oubli.

---

## Bug 4 : l'erreur avalée

### Réponse

**Prédiction :** tu cliques sur « Se défendre », et **rien** ne se passe. L'écran ne bouge pas, la console est vide, le linter se tait. « Encaisser un coup (9) » marche normalement.

**Raison courte :** la ligne qui cache tout est `default: return state;`. Le bouton envoie `"defnd"`, un type que le réducteur ne connaît pas. Au lieu de protester, il répond « rien n'a changé ».

### Correction

**D'abord, la faute principale.** Le `default` lance une erreur :

```jsx
      throw new Error("Action inconnue : " + action.type);
```

Recharge et reclique. Le jeu disparaît : il reste une page **vide**, avec le fond sombre du thème. La console affiche `Action inconnue : defnd`. C'est brutal, mais le coupable est nommé.

**Ensuite, la petite faute qu'elle cachait** : `"defnd"` devient `"defend"` dans le bouton. L'extrait complet :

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
      // ✅ Une action inconnue est une erreur : on la dénonce.
      throw new Error("Action inconnue : " + action.type);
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
      <button type="button" onClick={() => dispatch({ type: "defend", roll: 9 })}>
        Se défendre
      </button>
    </section>
  );
}
```

Un clic sur « Se défendre » : tour 2, vie 35. Le coup de 9 est devenu 5, car `Math.ceil(9 / 2)` arrondit au-dessus.

Tu as corrigé seulement le bouton ? L'écran est bon, mais la prochaine faute de frappe sera aussi muette que celle-ci.

---

## Bug 5 : le monstre vaincu qui paie encore

### Réponse

**Prédiction :** deux attaques, « Victoire ! » et 50 pièces d'or. Puis **50 de plus à chaque clic** : 200 pièces au cinquième. Aucune erreur, rien au linter.

**Raison courte :** rien ne dit au réducteur que le combat est fini. La vie reste à 0, donc `health === 0` est vrai à chaque attaque, et la récompense est versée de nouveau. Il manque la garde ([section 5, « Une garde à l'entrée »](../README.md#une-garde-à-lentrée)).

### Correction

```jsx
import { useReducer } from "react";

const initialState = { phase: "fight", health: 20, gold: 0 };

function combatReducer(state, action) {
  // ✅ La garde : combat terminé, plus rien ne change.
  if (state.phase !== "fight") return state;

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

Cinq clics : toujours 50 pièces. Cet extrait n'a pas de bouton « Rejouer ». Dans ton combat, la garde laisse aussi passer `"restart"`, sinon tu resterais bloqué sur l'écran de fin.

---

## Bug 6 : la vie négative

### Réponse

**Prédiction :** avec quatre coups légers, tout va bien : 20, 15, 10, 5, 0, « Victoire ! ». Avec trois coups lourds, la vie affiche **-4 / 20**, et le titre dit « Combat en cours ». Un quatrième donne -12. La vie ne fera plus que descendre : le combat ne peut **plus jamais** se terminer. Rien à la console, rien au linter.

**Raison courte :** `health === 0` demande un zéro **exact**. 20 - 8 - 8 - 8 saute par-dessus. Il manque un plancher.

**Et `health <= 0` seul ?** La victoire arriverait, mais l'écran afficherait « Victoire ! » avec « Vie du monstre : -4 / 20 ». L'état impossible serait encore là.

### Correction

```jsx
import { useReducer } from "react";

const initialState = { phase: "fight", health: 20 };

function combatReducer(state, action) {
  if (state.phase !== "fight") return state;

  switch (action.type) {
    case "attack": {
      // ✅ Le plancher : la vie ne passe jamais sous 0.
      const health = Math.max(0, state.health - action.heroRoll);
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

Trois coups lourds : 0 / 20 et « Victoire ! ». Avec `Math.max(0, ...)`, la vie ne peut plus passer sous 0, donc `health === 0` suffit.

---

## Bug 7 : l'annonce rangée dans l'état

### Réponse

**Prédiction :** les deux parties se contredisent, chacune à sa façon.

- « Attaquer », « Attaquer », « Se défendre » : le tour 4 annonce **toujours** « Coup puissant ». Tu attaques, et tu reçois **6** : un coup normal.
- « Attaquer », « Se défendre » : le tour 3 annonce « Coup normal ». Tu attaques, et tu reçois **12**.

Aucune erreur, rien au linter. Les dégâts sont toujours justes, c'est l'annonce qui ment.

**Raison courte :** `heavy` est une copie d'une information que `turn` contient déjà. `"attack"` la met à jour, `"defend"` l'oublie et garde l'ancienne avec `...state`. Deux sources pour la même vérité finissent par se contredire ([section 5, « Le coup puissant n'est pas dans l'état »](../README.md#le-coup-puissant-nest-pas-dans-létat)).

### Correction

On **supprime** `heavy` de l'état. L'annonce et les dégâts posent la même question à la même fonction.

```jsx
import { useReducer } from "react";

// ✅ La règle, écrite une seule fois : on la CALCULE à partir du tour.
function isHeavyTurn(turn) {
  return turn % 3 === 0;
}

const initialState = { turn: 1, health: 60, lastDamage: 0 };

function combatReducer(state, action) {
  const damage = isHeavyTurn(state.turn) ? action.monsterRoll * 2 : action.monsterRoll;

  switch (action.type) {
    case "attack": {
      const health = Math.max(0, state.health - damage);
      return { turn: state.turn + 1, health, lastDamage: damage };
    }
    case "defend": {
      const halved = Math.ceil(damage / 2);
      const health = Math.max(0, state.health - halved);
      return { turn: state.turn + 1, health, lastDamage: halved };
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
      <p>{isHeavyTurn(state.turn) ? "💥 Coup puissant : dégâts doublés" : "Coup normal"}</p>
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

Première partie : le tour 4 annonce « Coup normal ». Seconde partie : le tour 3 annonce « Coup puissant », et tu reçois bien 12.

Ajouter `heavy` dans `"defend"` réparerait ces deux parties. Mais la prochaine action pourrait l'oublier à son tour. Une valeur calculée, elle, ne peut pas être oubliée.

---

## Bug 8 : le registre dans le réducteur

### Réponse

**Prédiction :** après trois coups, l'écran dit « Coups portés : 3 ». Le registre, lui, dit **6**. Pas d'erreur, rien au linter. En production, le registre dirait 3.

**Raison courte :** `localStorage.setItem` est un **effet de bord**, et il est dans le réducteur. `StrictMode` appelle le réducteur deux fois. L'état est juste, car React ne garde qu'un des deux résultats. Mais une écriture faite deux fois **reste** faite deux fois ([section 2, « Un réducteur est pur »](../README.md#un-réducteur-est-pur)).

### Correction

La lecture et l'écriture vont dans `handleHit`, à côté du `dispatch`.

```jsx
import { useReducer } from "react";

const HITS_KEY = "react-vania:hits";
const initialState = { health: 45, hits: 0 };

function combatReducer(state, action) {
  switch (action.type) {
    case "hit":
      return { health: Math.max(0, state.health - action.roll), hits: state.hits + 1 };
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

export default function Bug8() {
  const [state, dispatch] = useReducer(combatReducer, initialState);

  function handleHit() {
    // ✅ Le registre est écrit au clic, une seule fois.
    const total = Number(localStorage.getItem(HITS_KEY) ?? 0) + 1;
    localStorage.setItem(HITS_KEY, String(total));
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

Supprime la clé, recharge, frappe trois fois : 3 à l'écran, 3 dans le registre.

**Et un effet, comme au Chapitre 6 ?** Ici, la cause est un clic : le gestionnaire est la bonne place. Un effet convient quand le registre doit **refléter** l'état. Or ce total continue d'une partie à l'autre, alors que `hits` repart de 0 au rechargement.

---

## Récapitulatif

| Bug | La faute | Ce qui la révèle | Linter | Le remède |
|-----|----------|------------------|--------|-----------|
| 1 | L'état reçu est modifié | L'écran figé, puis la lanterne | Rien | Renvoyer un nouvel objet |
| 2 | Un dé dans le réducteur | Deux lignes dans la console | Rien | Le dé dans le gestionnaire |
| 3 | Un `return` oublié | La potion fait « Rejouer » | `no-unused-vars` | Renvoyer l'état calculé |
| 4 | `default: return state;` | Un bouton qui ne fait rien | Rien | `throw`, puis corriger le type |
| 5 | Pas de garde | La récompense qui monte | Rien | Une garde en première ligne |
| 6 | Pas de plancher | -4 points de vie | Rien | `Math.max(0, ...)` |
| 7 | Une valeur dérivée stockée | L'annonce contredit les dégâts | Rien | La calculer avec `isHeavyTurn(turn)` |
| 8 | Un effet de bord | Le registre compte double | Rien | L'écriture dans le gestionnaire |

---

## Q1 : Pourquoi l'écran figé, et pourquoi la lanterne révèle-t-elle tout ?

### Réponse

**Raison courte :** React regarde si l'état est un **autre objet**, pas si son contenu a changé. Le réducteur renvoie l'objet qu'il a reçu : pour React, rien n'a bougé. L'écran reste à 45.

La lanterne a son propre `useState`. Sa valeur change vraiment, donc React redessine **tout** le composant. Ce rendu lit `state.health` dans l'objet modifié, et la vérité apparaît.

Le double compte vient de `StrictMode`. Il appelle le réducteur deux fois avec le même état. Avec un réducteur pur, le second appel repart de 45. Ici, le premier appel a abîmé l'objet, et le second retire encore 8. D'où 29 au lieu de 37.

---

## Q2 : « Je retire `<StrictMode>` et il n'y a plus de bug »

### Réponse

**Raison courte :** il a éteint l'alarme, pas l'incendie. Le symptôme disparaît, la faute reste. Deux raisons de garder le dé et le registre dehors :

1. **Un réducteur doit pouvoir être rejoué.** React a le droit de refaire un calcul et de jeter un résultat. Avec un dé dedans, la réponse change d'un appel à l'autre. Avec une écriture dedans, chaque appel laisse une trace.
2. **Des règles pures se vérifient.** `{ type: "open", roll: 20 }` sur une bourse vide donne toujours 20. Tu peux le prédire et le contrôler avec Node. Avec un dé caché, il n'y a plus rien à prédire. Avec le registre, il te faudrait un navigateur.

Le gestionnaire, lui, répond à un geste. Un clic, une exécution : il a le droit au hasard et au registre. Et `StrictMode` ne le double pas.

---

## Q3 : `return state`, piège dans le `default`, bonne idée dans la garde ?

### Réponse

**Raison courte :** les deux se taisent, mais pas devant la même chose.

- **Dans le `default`, le type est inconnu.** Aucune règle ne le prévoit. C'est presque toujours une faute de frappe, donc une erreur **de ton code**. Elle doit faire du bruit.
- **Dans la garde, l'action est connue et bien écrite.** C'est le moment qui ne convient pas. La règle du jeu dit : « combat terminé, il ne se passe rien ». `return state` **est** la bonne réponse.

La question à te poser : « est-ce une situation prévue par mes règles ? » Oui : renvoie `state`. Non : lance une erreur.

---

## Q4 : `disabled` suffit-il ?

### Réponse

**Raison courte :** non, et il ne faut pas choisir. Chacun a son travail.

- **`disabled` appartient à l'écran.** Il **informe** le joueur que le bouton ne sert plus. Mais il ne protège que ce bouton-là.
- **La garde appartient aux règles.** Elle protège l'état, **d'où que vienne** l'action : un autre bouton, un raccourci clavier, un test automatique.

Avec `disabled` seul, ajoute un jour une touche A pour attaquer : la récompense recommence à monter. Avec la garde seule, le jeu est juste, mais le joueur clique sur un bouton qui ne répond pas. Garde les deux.

---

## Q5 : Les états impossibles des Bugs 6 et 7

### Réponse

**Raison courte :** les deux corrections empêchent l'état impossible **d'exister**. Aucune ne répare après coup.

- **Bug 6 :** un monstre à -4 points de vie, et un combat toujours en cours. Le plancher agit au moment du calcul. Aucun état à -4 n'est jamais renvoyé.
- **Bug 7 :** une annonce qui contredit le tour. La correction supprime le champ `heavy`. Sans copie, plus de contradiction : l'état absurde ne peut même plus s'écrire.

Une réparation après coup, ce serait afficher 0 quand la vie vaut -4, ou remettre `heavy` à jour ailleurs. L'état faux existerait encore, et le reste du code pourrait le lire.

---

## Q6 : Le tri

### Réponse

**Le linter :** seulement le **Bug 3**. Les sept autres sont du JavaScript correct qui applique une mauvaise règle. Le linter connaît le langage, pas ton jeu.

**Sans navigateur :** les Bugs 1 à 7. Voici un appel pour chacun. « `avant` » est l'état donné au réducteur.

| Bug | L'état `avant` | L'action | Ce que tu compares | Attendu | Obtenu |
|-----|----------------|----------|--------------------|---------|--------|
| 1 | `{ name: "Gratte-Pierre", health: 45 }` | `{ type: "hit", roll: 8 }` | `avant.health` | `45` | `37` |
| 3 | `{ turn: 4, health: 13, potions: 2 }` | `{ type: "potion" }` | `après.health` | `23` | `40` |
| 4 | `{ turn: 1, health: 40 }` | `{ type: "defnd", roll: 9 }` | l'erreur lancée | `Action inconnue : defnd` | aucune |
| 5 | `{ phase: "won", health: 0, gold: 50 }` | `{ type: "attack", heroRoll: 10 }` | `après === avant` | `true` | `false` |
| 6 | `{ phase: "fight", health: 4 }` | `{ type: "attack", heroRoll: 8 }` | `après.health` | `0` | `-4` |
| 7 | `{ turn: 3, heavy: true, health: 60, lastDamage: 0 }` | `{ type: "defend", monsterRoll: 6 }` | `après.heavy` | `false` | `true` |

Pour le Bug 7, tu as supprimé le champ ? `après.heavy` vaut alors `undefined` : c'est juste aussi, il n'y a plus rien à contredire.

Le **Bug 2** demande deux appels identiques, dont tu compares l'or. Un réducteur pur donne deux fois le même nombre. Ici, ils diffèrent presque toujours.

Deux de ces appels, écrits en entier. Pour le Bug 1 :

```js
// src/essai.js
import { initialState, monsterReducer } from "./monsterReducer.js";

const after = monsterReducer(initialState, { type: "hit", roll: 8 });

console.log(after.health); // 37 dans les deux cas
console.log(initialState.health); // attendu : 45, l'état reçu est intact
console.log(after === initialState); // attendu : false, c'est un autre objet
```

Avec la faute, les deux dernières lignes affichent `37` et `true`. Pour le Bug 5 :

```js
// src/essai.js
import { combatReducer } from "./combatReducer.js";

const won = { phase: "won", health: 0, gold: 50 };
const after = combatReducer(won, { type: "attack", heroRoll: 10 });

console.log(after === won); // attendu : true, rien ne change après la victoire
console.log(after.gold); // attendu : 50
```

Avec la faute : `false` et `100`.

**Le Bug 8** est à part. Son réducteur réclame `localStorage`, un outil **du navigateur**. Selon ta version de Node, l'appel échoue ou se comporte autrement, et le message change aussi. C'est déjà un aveu : un réducteur pur n'a besoin que de `state` et d'`action`. Après la correction, il se vérifie avec Node comme les autres.

**Ce que Node ne peut pas voir dans le Bug 4 :** la faute de frappe du **bouton**. Un fichier `essai.js` prouve que le réducteur dénonce un type inconnu. Il ne lit pas le JSX, et ne sait pas que le bouton envoie `"defnd"`. Il faut cliquer. C'est justement pour ce moment-là que le `throw` est précieux.

---

## Pistes pour la Phase 3

Ces pistes te servent à comparer ton raisonnement, pas à le remplacer. Les notes de la Partie A et le chronomètre se discutent. Pour les autres cas, une réponse est nettement meilleure.

### Partie A : deux écrans, deux façons

Une grille possible (5 = le mieux) :

| Critère | Fiche A | Fiche B | Boutique C | Boutique D |
|---------|---------|---------|------------|------------|
| Le code est court pour ce qu'il fait | 5 | 2 : un `switch` pour deux remplacements | 4 | 4 |
| Chaque règle est écrite une seule fois | 5 | 5 | 5 : `buy` est partagée | 5 : `buy` aussi |
| On risque peu d'oublier une mise à jour qui va avec une autre | 5 : rien n'est lié | 5 | 2 : trois `set` à garder ensemble | 4 : un seul objet renvoyé |
| La nouvelle demande touche peu d'endroits | 5 : l'état et le champ | 3 : le départ, un `case` et le champ | 5 : dans `buy` | 5 : dans `buy` |
| Un camarade comprend vite ce que fait un clic ou une saisie | 5 | 3 : un détour par le réducteur | 4 | 3 : le même détour |
| On peut vérifier les règles sans React ni navigateur | 5 : aucune règle | 5 : aucune règle | 1 : elles sont dans le composant | 5 |
| **Total** | **30** | **23** | **21** | **26** |

1. **Écran 1 : la version A**, sans hésiter. **Écran 2 : la D** si la boutique doit grandir, la C si elle reste ainsi. Le total peut te donner tort : ce n'est qu'une addition. Pour la fiche, la simplicité compte plus que le reste. Pour la boutique, c'est le risque d'oublier une mise à jour.
2. Un achat réussi change **trois** valeurs : l'or, l'objet et le message. C les range avec trois `set` : rien n'oblige le prochain développeur à écrire les trois. D renvoie **un** objet, où tout change ensemble. Et ses règles se vérifient avec Node.
3. **Oui, C peut rester.** Elle est courte, et l'achat n'y est écrit qu'une fois. Passe à D quand des règles s'ajoutent (un stock, une remise, un sac limité), ou quand tu veux les vérifier sans cliquer.

### Partie B : `useState`, `useReducer`, ou aucun des deux ?

| Situation | Choix | Pourquoi |
|-----------|-------|----------|
| Le volume de la musique | `useState` | La nouvelle valeur remplace l'ancienne |
| L'expédition | `useReducer` | Chaque action change plusieurs valeurs, et la règle de la ration est partagée |
| La largeur de la barre de vie | Aucun | Calculée à partir de la vie et du maximum |
| Les règles du jeu affichées ou non | `useState` | Une valeur, une règle : l'inverse |
| Le niveau du héros | Aucun | Il se calcule à partir de l'expérience totale |
| Le monstre choisi | `useState` | On range un choix, sans calcul |
| « Héros en danger » | Aucun | Se calcule à partir de la vie |
| L'éditeur avec « Annuler » et « Rétablir » | `useReducer` | Chaque action déplace une carte entre trois valeurs, qui doivent changer ensemble |
| Nom, couleur et langue | Trois `useState` | Trois champs, aucun lien entre eux |
| Le chronomètre | Les deux se défendent | Voir le débat, question 3 |

### Partie C : le code d'un camarade

| Ce qu'il a écrit | Décision |
|------------------|----------|
| `soundReducer` et `"toggleSound"` | **Changer** pour un `useState`. Une fonction et un `switch` pour « l'inverse » : c'est la lanterne de la [section 6](../README.md#ce-que-coûte-un-réducteur) |
| `useReducer` pour le combat, `useState` pour le nom | **Garder**. Les deux hooks cohabitent, et le nom tapé n'a aucune règle de combat |
| `isWon` et `isLost` | **Changer** pour une seule `phase`. Deux booléens permettent « gagné et perdu » |
| `showRules` et `"toggleRules"` dans le combat | **Changer** : le sortir dans un `useState`. Sinon, « Rejouer » referme le panneau, et la garde le bloque après la fin |
| `"setMonsterHealth"` avec `monster.health - 8` | **Changer** : envoyer `{ type: "attack", heroRoll: 8, monsterRoll }`. Ici, la règle est restée dans le gestionnaire, et l'action n'est qu'un `set` déguisé |
| `isHeroHurt`, mis à jour par chaque action | **Changer** : le supprimer et le calculer. C'est le Bug 7 sous un autre nom |

### Débat

1. Le déclic est une règle qui **lie** les champs. Par exemple : changer de classe remet l'arme de départ, ou un total de points à répartir entre la force et la magie. Dix champs indépendants restent dix états simples.
2. Il gagne une habitude unique : il ne se demande plus quoi choisir. Mais ceux qui lisent son code paient un détour pour chaque bouton, même pour ouvrir un panneau. Ils ne voient plus où sont les **vraies** règles. La cohérence, c'est appliquer les mêmes **questions**, pas le même hook.
3. Un ou deux « oui », selon les boutons que tu imagines. Démarrer et mettre en pause ne changent qu'une valeur : deux `useState` suffisent. Avec « Remettre à zéro » qui arrête aussi le chronomètre, ou un temps maximal qui l'arrête tout seul, les deux valeurs sont liées par des règles : un réducteur se défend. Deux élèves peuvent donc répondre différemment et avoir raison, s'ils n'ont pas imaginé le même chronomètre.
