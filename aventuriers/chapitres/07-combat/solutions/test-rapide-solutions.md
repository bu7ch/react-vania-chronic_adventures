# Solutions du test rapide du Chapitre 7 : Le réducteur, les règles du combat

> ✋ Ne lis ce fichier qu'**après** avoir passé le [test rapide](../test-rapide.md). Le barème est dans le test lui-même.

Chaque extrait a été exécuté tel quel. Ceux qui ont un écran ont tourné en développement, sous `StrictMode`. Pour chaque question : la bonne réponse, pourquoi, puis ce qui cloche dans les deux autres.

## Réponses

### Q1 : B
`13 1 12`. Suis les deux appels. Le coup retire 4 : `hp` passe de 12 à 8, et `dents` à 1. La réparation ajoute 5 : `hp` vaut 13, sous le plafond de 15. Chaque appel renvoie un **nouvel** objet, construit avec `{ ...state, ... }`. `start` n'est jamais modifié : il garde ses 12 points ([section 2, « Un réducteur est pur »](../README.md#un-réducteur-est-pur)).

- **A** croit que les trois états sont le même objet. Ce serait vrai avec `state.hp = ...; return state;`. Ici, l'état reçu reste intact.
- **C** lit mal `Math.min(state.maxHp, state.hp + 5)`. Cette ligne ne remet pas au maximum : elle prend le **plus petit** des deux nombres, 15 et 13. C'est donc 13.

### Q2 : C
`4` dans la console, `Bûches : 9` à l'écran. Il y a deux idées à séparer ([section 3, « Deux habitudes qui restent vraies »](../README.md#deux-habitudes-qui-restent-vraies)) :

- **L'état est un instantané.** `state` garde la valeur du rendu en cours, même juste après un `dispatch`. La console affiche donc 4.
- **Les envois se suivent.** React donne au second appel du réducteur l'état produit par le premier : 4, puis 6, puis 9.

Pourquoi pas les autres :

- **A** a le bon écran, mais oublie l'instantané. La variable `state` ne change pas au milieu du gestionnaire. La nouvelle valeur arrive au rendu suivant.
- **B** a la bonne console, mais imagine que les deux envois partent de 4. Ce serait le cas avec `setLogs(logs + 2)` puis `setLogs(logs + 3)`. Un réducteur, lui, reçoit toujours l'état à jour.

### Q3 : A
`Huile : 4` et `Allumages notés : 2`, pour un seul clic. `StrictMode` appelle le réducteur **deux fois**, avec le **même** état de départ.

- **L'huile est juste.** `oil: state.oil - 1` est un calcul pur. Les deux appels donnent 4, et React garde un seul résultat.
- **Le journal est faux.** `{ ...state }` est une **copie superficielle** : le nouvel objet contient le **même** tableau `log`. Chaque `push` écrit donc dans ce tableau partagé, et il y en a deux ([section 2, « Un réducteur est pur »](../README.md#un-réducteur-est-pur)).

Pourquoi pas les autres :

- **B** fait partir le second appel du résultat du premier. C'est ainsi que se suivent deux `dispatch`, comme à la question 2. Ici, il n'y a qu'**un** envoi, calculé deux fois à partir de 5.
- **C** croit que `{ ...state }` copie aussi l'intérieur. Les `...` ne copient que le premier niveau.

Le remède : construire un nouveau tableau.

```js
    case "light":
      return { ...state, oil: state.oil - 1, log: [...state.log, "Lanterne allumée"] };
```

En production, le réducteur n'est appelé qu'une fois, et l'écran montre 1. La faute est pourtant toujours là : l'état reçu a été modifié.

### Q4 : B
Une seule ligne « Dé : », et les dégâts à l'écran sont ceux de ce dé. `StrictMode` appelle bien le réducteur deux fois, mais il reçoit deux fois **la même action**, avec le même `roll`. Deux calculs identiques, un seul résultat possible ([section 4, « Le remède »](../README.md#le-remède--lancer-le-dé-dans-le-gestionnaire)).

- **A** se trompe de fonction. `StrictMode` répète le rendu et le réducteur, pas les gestionnaires. Un gestionnaire répond à un geste : un clic, un dé.
- **C** serait juste si le dé était lancé **dans** le réducteur. Ici, le nombre est tiré une fois, puis voyage dans l'action.

### Q5 : A
`2 true`. Le premier coup laisse 2 points de vie. Le deuxième fait tomber `hp` à 0 : `strikes` vaut 2 et `phase` vaut `"won"`. Au troisième, la **garde** fait sortir de la fonction avant le `switch`, avec `return state`. `s3` **est** donc `s2`, le même objet ([section 5, « Une garde à l'entrée »](../README.md#une-garde-à-lentrée)).

- **B** imagine une copie. Ce serait le résultat de `return { ...state }`. Renvoyer `state` lui-même dit à React que rien n'a changé.
- **C** croit que le coup est compté, et que seul `Math.max` protège la vie. Mais le `case "strike"` n'est jamais atteint : `strikes` reste à 2.

### Q6 : C
Pose les trois questions de la [section 6](../README.md#les-trois-questions) à chaque groupe de valeurs.

**`phase`, `tries` et `score` : trois « oui ».** Un lancer change plusieurs valeurs liées. Le résultat dépend de règles : un 1 fait tout perdre, et le dernier essai termine la partie. Et une même règle revient partout : une partie terminée ne bouge plus. Elle manque déjà dans **deux** gestionnaires :

- `handleRoll` : après la fin, « Lancer » change encore le score et les essais ;
- `handleStop` : après un 1, « S'arrêter » transforme `"busted"` en `"done"`.

Avec un réducteur, cette règle devient une garde, écrite une fois. Le futur bouton « Doubler la mise » en profitera sans rien ajouter.

**`search` et `rulesOpen` : trois « non ».** La nouvelle valeur remplace l'ancienne, et « Rejouer » n'a pas à y toucher. Deux `useState` suffisent.

Pourquoi pas les autres :

- **A** dit qu'un réducteur ne changerait pas le comportement. Mais le comportement actuel est **faux** : la règle de fin manque. On pourrait l'ajouter à la main dans chaque gestionnaire, puis dans le suivant, jusqu'au prochain oubli.
- **B** met aussi la recherche et le panneau dans le réducteur. Il faudrait deux actions de plus pour de simples remplacements. Pire, la garde de fin de partie bloquerait la recherche, sauf à ajouter des exceptions.

Voici la partie, une fois ses règles réunies :

```js
const initialGame = { phase: "play", tries: 3, score: 0 };

function gameReducer(state, action) {
  // Partie terminée : seul « Rejouer » passe encore.
  if (state.phase !== "play" && action.type !== "replay") return state;

  switch (action.type) {
    case "roll": {
      if (action.roll === 1) return { ...state, score: 0, phase: "busted" };
      const tries = state.tries - 1;
      return { tries, score: state.score + action.roll, phase: tries === 0 ? "done" : "play" };
    }
    case "stop":
      return { ...state, phase: "done" };
    case "replay":
      return initialGame;
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}
```

Et le début du composant :

```jsx
  const [search, setSearch] = useState("");
  const [rulesOpen, setRulesOpen] = useState(false);
  const [game, dispatch] = useReducer(gameReducer, initialGame);
```

Le dé reste dans le gestionnaire : `dispatch({ type: "roll", roll: rollDice(1, 6) })`.

### Défi bonus

Deux fichiers, plus le `dice.js` du chapitre. D'abord le réducteur :

```js
// src/totemReducer.js
export const MAX_HEALTH = 12;

export const initialTotem = { phase: "standing", health: MAX_HEALTH, mortar: 2 };

export function totemReducer(state, action) {
  // La garde : totem effondré, seul « Rejouer » passe encore.
  if (state.phase !== "standing" && action.type !== "restart") return state;

  switch (action.type) {
    case "strike": {
      const health = Math.max(0, state.health - action.roll);
      return { ...state, health, phase: health === 0 ? "fallen" : "standing" };
    }
    case "repair": {
      // Rien à réparer, ou plus de mortier : l'état reçu, tel quel.
      if (state.mortar === 0 || state.health === MAX_HEALTH) return state;
      return {
        ...state,
        health: Math.min(MAX_HEALTH, state.health + 3),
        mortar: state.mortar - 1,
      };
    }
    case "restart":
      return initialTotem;
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}
```

Puis le composant :

```jsx
// src/MossTotem.jsx
import { useReducer, useState } from "react";
import { rollDice } from "./dice.js";
import { initialTotem, MAX_HEALTH, totemReducer } from "./totemReducer.js";

export default function MossTotem() {
  const [state, dispatch] = useReducer(totemReducer, initialTotem);
  // Un détail d'affichage, sans règle du jeu : il reste dans un useState.
  const [rulesOpen, setRulesOpen] = useState(false);
  const fallen = state.phase === "fallen";

  // Le dé est lancé ici, pas dans le réducteur.
  function handleStrike() {
    const roll = rollDice(1, 4);
    dispatch({ type: "strike", roll });
  }

  return (
    <section>
      <p>
        Totem : {state.health} / {MAX_HEALTH}
      </p>
      <p>Mortier : {state.mortar}</p>
      <p>{fallen ? "Le totem s'est effondré." : "Le totem tient."}</p>
      <button type="button" disabled={fallen} onClick={handleStrike}>
        Frapper
      </button>
      <button type="button" disabled={fallen} onClick={() => dispatch({ type: "repair" })}>
        Réparer
      </button>
      <button type="button" onClick={() => dispatch({ type: "restart" })}>
        Rejouer
      </button>
      <button type="button" onClick={() => setRulesOpen(!rulesOpen)}>
        Règles
      </button>
      {rulesOpen && <p>Le dé va de 1 à 4. Chaque réparation rend 3 points.</p>}
    </section>
  );
}
```

Les choix, un par un :

- **`phase` est un mot**, pas deux booléens : le totem est debout ou tombé, jamais les deux.
- **La vie et la `phase` changent dans le même objet.** Un totem à 0 encore debout ne peut pas exister.
- **La garde est en première ligne.** Les boutons désactivés informent le joueur. La garde tient même si du code envoie l'action.
- **Un choix refusé renvoie `state`**, sans copie. Le mortier n'est pas dépensé.
- **Le dé est dans le gestionnaire.** Le réducteur est appelé deux fois en développement, avec le même `roll`.
- **`rulesOpen` reste dans un `useState`.** Ouvrir les règles n'est pas un coup joué.

Tu as tout écrit dans un seul fichier ? C'est accepté. Le séparer permet de vérifier les règles avec Node. Le nom de l'action pour réparer et pour rejouer est libre aussi : l'énoncé n'impose que `"strike"`.

#### Grille de notation du défi bonus (30 pts)

| Critère | Points |
|---------|--------|
| « Frapper » retire la valeur du dé, sans passer sous 0, et `phase` vaut `"fallen"` à 0 | 4 |
| « Réparer » rend 3 points sans dépasser 12 et coûte 1 mortier. Sans mortier ou à pleine vie, l'état est renvoyé tel quel | 4 |
| Une garde bloque « Frapper » et « Réparer » dans le réducteur une fois le totem tombé, et « Rejouer » remet l'état de départ. 2 points seulement si seuls les boutons bloquent | 4 |
| Le réducteur ne modifie jamais l'état reçu : il renvoie un nouvel objet | 3 |
| Le dé, de 1 à 4, est lancé dans le gestionnaire, et `roll` part dans l'action. 0 si le dé est dans le réducteur | 4 |
| L'écran affiche « Totem : N / 12 », « Mortier : M » et la bonne phrase | 3 |
| « Frapper » et « Réparer » sont désactivés une fois le totem tombé | 2 |
| L'affichage des règles est dans un `useState`, hors du réducteur | 2 |
| Tant que le totem tient, une action inconnue lance une erreur | 2 |
| En développement, un clic retire un seul dé ; la console est vide et `npm run lint` ne signale rien | 2 |
| **Total** | **30** |

Pour vérifier ta solution toi-même :

1. Clique sur « Réparer » dès le départ : rien ne bouge, le mortier reste à 2.
2. Frappe une fois, puis répare : la vie remonte sans dépasser 12, et le mortier passe à 1.
3. Frappe jusqu'à 0 : la phrase change, les deux boutons se désactivent, et la vie n'est jamais négative.
4. Ouvre les règles, puis clique sur « Rejouer » : le totem revient à 12, le mortier à 2, et les règles restent ouvertes.
5. Écris `"strik"` dans le gestionnaire et frappe : la console doit afficher `Action inconnue : strik`. Remets ensuite `"strike"`.
