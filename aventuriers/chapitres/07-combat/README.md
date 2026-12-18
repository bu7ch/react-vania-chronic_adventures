# Chapitre 7 : Le réducteur, les règles du combat

Jusqu'ici, tes applications rangeaient des informations : des héros, des quêtes, un aventurier actif. Ce chapitre ouvre un projet d'un autre genre : un **vrai jeu**, que tu vas faire grandir pendant trois chapitres et que tu pourras montrer dans ton **portfolio** (la vitrine de tes projets, celle qu'on montre à un recruteur). Ici, tu construis le combat. Le Chapitre 8 lui donnera une sauvegarde et plusieurs monstres. Le Chapitre 9 en fera un jeu complet.

Le cours te donne la **mécanique**. L'**univers**, c'est toi qui le choisiras dans la quête : tes personnages, tes textes, tes couleurs, et même une règle à toi.

Un combat a des règles, et un seul clic change plusieurs choses à la fois. Tu vas apprendre à réunir ces règles dans une seule fonction, le **réducteur**, et à t'en servir avec un nouveau hook : `useReducer`. Tu apprendras aussi, et c'est aussi important, **quand garder `useState`**.

**Durée :** 2 h de lecture et de pratique, puis la quête (5-6 h).
**Prérequis :** le [Chapitre 6](../06-effets/README.md) et la Quête 6 terminée. Deux idées reviennent souvent : ne jamais modifier l'état en place ([Chapitre 4](../04-etat/README.md)), et garder les calculs purs ([Chapitre 4.5](../04-5-forge-reactomancien/README.md)).

> ⚠️ **N'ouvre pas `projets-exemples/combat-reducteur/` avant d'avoir fini la Phase 1 de la [Quête 7](./quete-7.md).** Ce dossier en est la réponse. Ce chapitre en cite quelques extraits pour t'expliquer l'idée, et te laisse écrire le reste. Tu peux ouvrir `combat-eparpille/` tout de suite : c'est ton point de départ.

> 🧪 Tu as peut-être déjà croisé `useReducer` dans l'[atelier facultatif du Chapitre 4.5](../04-5-forge-reactomancien/ateliers-comparatifs/usestate-vs-usereducer.md). Si tu l'as sauté, aucun souci : on reprend tout depuis le début.

---

## 1. Le constat : des règles éparpillées

Le dossier [`projets-exemples/combat-eparpille/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/07-combat/projets-exemples/combat-eparpille) contient un combat qui marche. Odalie affronte Gratte-Pierre, qui barre l'entrée d'une carrière. Crée un projet Vite, remplace son `src/index.css` par [celui du Chapitre 2](../02-react-vania/code-demo/index.css), copie les cinq fichiers du dossier dans `src/`, et joue quelques combats. Garde-le intact pour l'instant : les petits exemples de ce chapitre iront dans un **second** projet.

### Les règles du jeu

- À chaque tour, tu choisis **Attaquer**, **Se défendre** ou **Potion**. Le monstre **riposte** aussitôt : il rend le coup, dans le même clic.
- **Se défendre** divise par deux les dégâts reçus.
- Une **potion** rend 20 points de vie, sans dépasser le maximum. Tu en as deux. À pleine vie, ou s'il n'en reste plus, elle est refusée : le tour n'est pas joué.
- **Un tour sur trois**, le monstre porte un **coup puissant** : ses dégâts sont doublés. L'écran te prévient **avant** ton choix.
- Un monstre à 0 ne riposte pas : victoire. Si Odalie tombe à 0, c'est la défaite.

### Ce que raconte le code

Tout ce qui change pendant le combat est rangé dans six états :

```jsx
// combat-eparpille/App.jsx
  // 🧠 Six valeurs, six états. Pourtant, elles racontent UN seul combat et changent ensemble.
  const [phase, setPhase] = useState("fight"); // "fight" | "won" | "lost"
  const [turn, setTurn] = useState(1);
  const [heroHealth, setHeroHealth] = useState(HERO_MAX);
  const [monsterHealth, setMonsterHealth] = useState(MONSTER_MAX);
  const [potions, setPotions] = useState(2);
  const [log, setLog] = useState(initialLog);
```

`phase` dit où en est le combat : en cours (`"fight"`), gagné (`"won"`) ou perdu (`"lost"`). `log` est le **journal**, la liste des phrases qui racontent chaque tour.

Regarde maintenant la fin de `handleAttack`, le gestionnaire du bouton « Attaquer ». C'est la riposte du monstre :

```jsx
// combat-eparpille/App.jsx
    const damage = turn % 3 === 0 ? monsterRoll * 2 : monsterRoll;
    const newHeroHealth = Math.max(0, heroHealth - damage);
    const text = `Tour ${turn} : ${HERO_NAME} frappe (${heroRoll}). ${MONSTER_NAME} riposte (${damage}).`;
    setHeroHealth(newHeroHealth);
    if (newHeroHealth === 0) {
      setPhase("lost");
      setLog([...log, { id: log.length + 1, text: `${text} ${HERO_NAME} tombe, défaite.` }]);
    } else {
      setTurn(turn + 1);
      setLog([...log, { id: log.length + 1, text }]);
    }
```

Un signe nouveau : `%`, le **modulo**. Il donne le **reste d'une division entière**. `7 % 3` vaut `1`, car dans 7 il y a deux fois 3, et il reste 1. `turn % 3` vaut `0` aux tours 3, 6, 9 : c'est ainsi que le code reconnaît « un tour sur trois ».

### Trois questions, avant de continuer

Cherche les réponses dans `App.jsx` **avant** de lire la suite.

1. Pendant une attaque ordinaire, où personne ne tombe, combien de `set...` sont appelés ?
2. Combien de fois la riposte est-elle écrite ?
3. Tu veux un coup puissant un tour sur **quatre**. Combien de `turn % 3` dois-tu modifier ?

Réponses :

1. **Quatre** : la vie du monstre, celle d'Odalie, le tour, le journal. « Rejouer » en appelle même **six**. Un seul oublié, et tu recommences avec la vie ou le journal du combat précédent.
2. **Trois fois** : dans `handleAttack`, `handleDefend` et `handlePotion`.
3. **Cinq** : trois dans les calculs, deux dans l'affichage. Si tu en oublies un, l'écran peut annoncer un coup normal alors qu'Odalie reçoit un coup double. Et il faut corriger la phrase sous le titre, qui dit « un tour sur trois ».

Ce code n'est pas faux. Il est **fragile**. Les règles sont éparpillées dans les gestionnaires, mélangées aux `set`, et chaque règle ajoutée devra être recopiée partout. Il manque un **arbitre** : quelqu'un qui connaît toutes les règles, et qui est le seul à changer la feuille de score.

---

## 2. Actions et réducteur

Autour d'une table de jeu, un joueur ne modifie pas la feuille de score lui-même. Il **annonce** son coup. L'arbitre regarde la feuille, applique le règlement et écrit la **nouvelle** feuille.

En React, l'annonce s'appelle une **action**, et l'arbitre s'appelle un **réducteur**.

### L'action : ce qui s'est passé

Une **action** est un simple objet JavaScript qui décrit **ce qui s'est passé**. Par convention, sa propriété `type` donne le nom de l'événement. Les autres propriétés apportent les détails utiles :

```js
{ type: "hit", roll: 8 } // « un coup a été porté, le dé a fait 8 »
```

Remarque ce que l'action ne dit **pas** : combien de vie il reste, ni si la cible est tombée. Ces conséquences sont l'affaire de l'arbitre.

### Le réducteur : ce qu'on en fait

Un **réducteur** (*reducer*) est une fonction qui reçoit **l'état actuel** et **une action**, et qui renvoie **le nouvel état**. En résumé : `(état actuel, action) => nouvel état`.

Entraîne-toi sur plus simple qu'un combat : un mannequin d'entraînement, le Vieux Sac. On peut le frapper ou le réparer. Crée un **second** projet Vite, ton **projet d'essai**, pour ne pas toucher au combat. Ajoutes-y ce fichier :

```js
// src/dummyReducer.js
export const initialDummy = { name: "Vieux Sac", health: 30, hits: 0 };

export function dummyReducer(state, action) {
  switch (action.type) {
    case "hit":
      return {
        ...state,
        health: Math.max(0, state.health - action.roll),
        hits: state.hits + 1,
      };
    case "repair":
      return initialDummy;
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}
```

Deux mots sont peut-être nouveaux :

- **`switch (valeur)`** est un aiguillage. JavaScript compare la valeur à chaque `case` et saute à celui qui correspond. S'il n'en trouve aucun, il va à `default`. C'est une suite de `if / else if`, plus facile à lire quand on compare toujours la même valeur. Attention : un `case` ne s'arrête pas tout seul. Ici, c'est le `return` qui fait sortir de la fonction. Sans lui, JavaScript continuerait dans le `case` suivant.
- **`throw new Error("message")`** lance une erreur : l'exécution s'arrête à cette ligne, et ton message apparaît dans la console (tu l'as vu dans `useQuests()` au [Chapitre 5](../05-contexte/README.md)).

Pourquoi planter exprès sur une action inconnue ? Parce que le plus souvent, c'est une faute de frappe : `"hitt"` au lieu de `"hit"`. Sans erreur, le bouton ne ferait rien, et tu chercherais longtemps. **Mieux vaut un bug bruyant qu'un bug muet.**

### Un réducteur est pur

**Pur** veut dire : les mêmes entrées donnent toujours le même résultat, et la fonction ne change rien autour d'elle. C'est la règle que tu connais pour le rendu ([Chapitre 4.5](../04-5-forge-reactomancien/README.md)). Pour un réducteur, cela donne :

- il **ne modifie pas** l'état reçu : il renvoie un nouvel objet, avec la recette du [Chapitre 4](../04-etat/README.md), `{ ...state, health: ... }` ;
- il n'a **aucun effet de bord** ([Chapitre 6](../06-effets/README.md)) : pas de `localStorage`, pas de minuteur ;
- il n'utilise **ni hasard, ni heure** : tout ce dont il a besoin arrive par `state` et `action`.

N'oublie pas `...state`. Il recopie les champs que l'action ne touche pas. Sans lui, le Vieux Sac perdrait son nom au premier coup.

Attention : `{ ...state }` fait une **copie superficielle** (*shallow copy*). Elle copie les champs du premier niveau, pas ce qu'ils contiennent. Un tableau rangé dans l'état reste **le même tableau** : y faire un `push` modifie aussi l'état reçu. Pour ajouter une ligne, construis un nouveau tableau, avec `[...state.log, ligne]`.

### L'essayer sans React

Regarde les premières lignes de `dummyReducer.js` : aucun import de React. Un réducteur est une fonction ordinaire, tu peux donc l'appeler toi-même. Crée ce fichier :

```js
// src/essai.js
import { dummyReducer, initialDummy } from "./dummyReducer.js";

const after = dummyReducer(initialDummy, { type: "hit", roll: 8 });

console.log(after);
console.log(initialDummy);
```

**Prédis avant de lancer** : que montre chaque ligne ? Puis tape `node src/essai.js` dans le terminal, à la racine du projet.

```
{ name: 'Vieux Sac', health: 22, hits: 1 }
{ name: 'Vieux Sac', health: 30, hits: 0 }
```

Le nouvel état a encaissé le coup, et l'état de départ est **intact**. Tu viens de vérifier une règle du jeu sans navigateur, sans bouton et sans cliquer vingt fois.

---

## 3. `useReducer` et `dispatch`

Le réducteur sait calculer, mais il ne retient rien. Pour que React garde l'état et redessine l'écran, on lui confie le réducteur avec le hook `useReducer`. Remplace le contenu d'`App.jsx` dans ton projet d'essai (pas dans celui du combat) :

```jsx
// src/App.jsx
import { useReducer } from "react";
import { dummyReducer, initialDummy } from "./dummyReducer.js";

function App() {
  const [state, dispatch] = useReducer(dummyReducer, initialDummy);

  function handleHit() {
    dispatch({ type: "hit", roll: 5 });
  }

  function handleRepair() {
    dispatch({ type: "repair" });
  }

  return (
    <>
      <h1>{state.name}</h1>
      <p>Vie : {state.health}</p>
      <p>Coups reçus : {state.hits}</p>
      <button type="button" onClick={handleHit}>
        Frapper
      </button>
      <button type="button" onClick={handleRepair}>
        Réparer
      </button>
    </>
  );
}

export default App;
```

`useReducer(réducteur, étatDeDépart)` ressemble à `useState`. Il renvoie lui aussi **deux** choses, que l'on récupère par destructuring :

- **`state`** : l'état actuel ;
- **`dispatch`** (« envoyer ») : la fonction qui **envoie une action** au réducteur.

On donne le réducteur **sans parenthèses** : `dummyReducer`, pas `dummyReducer()`. C'est React qui l'appellera.

### Le voyage d'un clic

1. Tu cliques sur « Frapper ». `handleHit` envoie `{ type: "hit", roll: 5 }` avec `dispatch`.
2. React appelle `dummyReducer(étatActuel, action)`.
3. Le réducteur renvoie un nouvel état. React le range.
4. React redessine le composant avec ce nouvel état.

`dispatch` est le **messager** : il porte l'annonce du joueur à l'arbitre. Il ne calcule rien.

La vraie différence avec `useState` est dans ce que dit le gestionnaire. `setHealth(health - 5)` donne un **résultat** : « mets 25 ». `dispatch({ type: "hit", roll: 5 })` raconte un **fait** : « un coup de 5 a été porté ». Le gestionnaire ne connaît plus les règles.

### Deux habitudes qui restent vraies

**L'état est toujours un instantané** (Chapitre 4). Juste après un `dispatch`, la variable `state` n'a pas encore changé. La nouvelle valeur arrive au rendu suivant.

**Plusieurs envois se suivent dans l'ordre.** Ajoute ce gestionnaire dans `App`, et donne-le au bouton « Frapper » (`onClick={handleDoubleHit}`) :

```jsx
function handleDoubleHit() {
  dispatch({ type: "hit", roll: 5 });
  dispatch({ type: "hit", roll: 5 });
}
```

**Prédis** : le Vieux Sac passe de 30 à combien ? Réponse : **20**. React donne au second appel l'état produit par le premier. Le réducteur reçoit toujours l'état à jour, comme la fonction de `setCount((current) => current + 1)` au Chapitre 4.5. Remets ensuite `onClick={handleHit}`.

### Et dans le combat ?

C'est la même ligne :

```jsx
// combat-reducteur/App.jsx
  // 🧠 Un seul état, et une seule fonction pour le changer : `dispatch` envoie une action au réducteur.
  const [state, dispatch] = useReducer(combatReducer, initialState);
  const { phase, turn, hero, monster, potions, log } = state;
```

Les six `useState` sont devenus un seul état, et les six valeurs sont sorties par destructuring. Voici l'état de départ :

```js
// combat-reducteur/combatReducer.js
export const initialState = {
  phase: "fight", // "fight" | "won" | "lost"
  turn: 1,
  hero: { emoji: "🔔", name: "Odalie", health: 40, maxHealth: 40 },
  monster: { emoji: "🪨", name: "Gratte-Pierre", health: 45, maxHealth: 45 },
  potions: 2,
  log: [{ id: 1, text: "L'entrée de la carrière est barrée." }],
};
```

Et « Rejouer » ? Plus de `set` à oublier. L'action `"restart"` renvoie `initialState`, en une ligne.

---

## 4. Le hasard reste dehors

Un mannequin qui perd toujours 5 points est ennuyeux. Lançons un dé. Le fichier `dice.js` de `combat-eparpille` contient la fonction qu'il nous faut :

```js
// combat-eparpille/dice.js
export function rollDice(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}
```

- **`Math.random()`** donne un nombre au hasard, de 0 (inclus) à 1 (jamais atteint), comme `0.734`.
- **`Math.floor(x)`** arrondit à l'entier du **dessous** : `Math.floor(4.9)` vaut `4`.

Pour `rollDice(1, 6)`, `Math.random() * 6` donne un nombre de 0 à 5,99. `Math.floor` en fait un entier de 0 à 5. On ajoute 1 : un entier de **1 à 6**, comme un vrai dé.

### L'idée tentante : le dé dans le réducteur

Les règles sont dans le réducteur, alors pourquoi pas le dé ? Essayons, pour voir. Copie `dice.js` dans le `src/` de ton projet d'essai. Dans `dummyReducer.js`, ajoute `import { rollDice } from "./dice.js";` en haut, puis remplace le `case "hit"` :

```js
    case "hit": {
      const roll = rollDice(1, 6); // 🐛 le hasard est DANS le réducteur
      console.log("Dé :", roll);
      return {
        ...state,
        health: Math.max(0, state.health - roll),
        hits: state.hits + 1,
      };
    }
```

(Les accolades après `case "hit":` forment un bloc. Elles permettent à chaque `case` d'avoir ses propres `const`, sans conflit avec celles des autres.)

Le gestionnaire envoie toujours `roll: 5`, mais ce nombre est maintenant **ignoré** : le réducteur lance son propre dé. Lance `npm run dev`, ouvre la console (F12). **Prédis avant de cliquer** : pour **un seul** clic sur « Frapper », combien de lignes « Dé : » ? Et combien de points de vie en moins ?

### Ce qu'on observe

Voici un exemple pour un clic, avec 30 points de vie au départ. Tes nombres seront différents :

```
Dé : 2
Dé : 5
```

Et l'écran affiche : « Vie : 25 », « Coups reçus : 1 ».

- **La console montre deux lancers** pour un seul clic. Ils sont souvent différents. (S'ils sont égaux, le navigateur peut n'écrire qu'une ligne, avec un petit « 2 » à côté.)
- **L'écran n'en montre qu'un** : ici, le second. Un seul coup est compté, et un seul dé est retiré de la vie. Le premier lancer, 2, a disparu.

Pourquoi deux ? En développement, `StrictMode` appelle ton réducteur **deux fois** pour la même action, avec le même état de départ. React ne garde qu'un des deux résultats. C'est le même contrôle de pureté que pour tes composants. Avec un réducteur pur, les deux résultats sont identiques, et personne ne voit rien. Avec un dé dedans, React obtient deux réponses différentes à la même question.

En production, le réducteur n'est appelé qu'une fois pour ce clic, et une seule ligne apparaît.

### « L'écran a l'air normal, alors où est le mal ? »

C'est ce qui rend ce piège dangereux : si tu n'ouvres pas la console, tu ne vois rien. Le linter ne dit rien non plus. C'est pourtant une faute :

- **Le résultat ne dépend plus de l'action.** « Le même coup, sur le même mannequin » donne 28, puis 25. React a le droit de refaire ce calcul et de jeter un résultat. Un calcul qu'on peut refaire ne doit pas changer d'avis.
- **Tu ne peux plus vérifier tes règles.** Avec `roll: 8`, tu pouvais prédire 22 et le contrôler avec Node. Avec un dé caché, il n'y a plus rien à prédire.

### Le remède : lancer le dé dans le gestionnaire

Autour de la table, **le joueur lance le dé, puis annonce le résultat**. L'arbitre ne lance rien. Remets le réducteur de la section 2, sans dé, et lance le dé dans le gestionnaire de clic (avec l'import de `rollDice` en haut d'`App.jsx`) :

```jsx
function handleHit() {
  const roll = rollDice(1, 6); // ✅ le hasard est dans le gestionnaire
  console.log("Dé :", roll);
  dispatch({ type: "hit", roll });
}
```

(`{ type: "hit", roll }` est un raccourci pour `{ type: "hit", roll: roll }`.)

Un clic, **une** ligne dans la console, et c'est exactement ce nombre qui est retiré. `StrictMode` ne double pas les gestionnaires : ils répondent à un geste, ils ont le droit d'agir. Le réducteur est toujours appelé deux fois, mais il reçoit deux fois **le même** dé, et donne deux fois le même résultat.

Le combat fait pareil, avec deux dés, un pour chaque combattant :

```jsx
// combat-reducteur/App.jsx
  // Les dés sont lancés ICI, pas dans le réducteur : un clic a le droit au hasard, un calcul pur non.
  function handleAttack() {
    dispatch({ type: "attack", heroRoll: rollHero(), monsterRoll: rollMonster() });
  }
```

> 📌 **La règle :** le hasard, l'heure, le stockage : tout cela reste **dehors**. On lance le dé dans le gestionnaire, et on envoie le **résultat** dans l'action.

---

## 5. Les états impossibles

Un **état impossible** est un état que les règles interdisent : une victoire avec un monstre debout, une vie à -3, un combat à la fois gagné et perdu. L'écran qui affiche un tel état a l'air cassé. Quatre habitudes t'en protègent.

### Un mot plutôt que plusieurs booléens

Pour suivre la fin du combat, on pourrait écrire `{ isWon: false, isLost: false }`. Deux booléens, donc **quatre** combinaisons. L'une d'elles n'a aucun sens : gagné **et** perdu. Rien dans le code ne l'empêche. Avec `phase`, le combat est dans **une seule** situation à la fois : `"fight"`, `"won"` ou `"lost"`. La combinaison absurde ne peut même plus s'écrire.

### Une garde à l'entrée

Que faire d'une attaque reçue après la victoire ? Rien. La première ligne du réducteur s'en charge :

```js
// combat-reducteur/combatReducer.js
export function combatReducer(state, action) {
  // Combat terminé : on renvoie l'état reçu, tel quel. Seul « Rejouer » passe encore.
  if (state.phase !== "fight" && action.type !== "restart") return state;
  // ...
```

Un test placé à l'entrée d'une fonction, qui la fait sortir tout de suite, s'appelle une **garde**. Renvoyer `state` lui-même, sans le copier, c'est dire à React : « rien n'a changé ». L'écran ne bouge pas.

Les boutons sont déjà désactivés à la fin du combat. Pourquoi une garde en plus ? Parce qu'un bouton fait partie de **l'écran**, et que la garde fait partie **des règles**. Demain, tu ajouteras peut-être un raccourci clavier ou un nouveau bouton. La règle tiendra toujours.

### Une seule action, un état complet

Voici l'action `"attack"`. Elle calcule **toutes** ses conséquences, puis renvoie l'état suivant en une fois :

```js
// combat-reducteur/combatReducer.js
    case "attack": {
      const health = Math.max(0, state.monster.health - action.heroRoll);
      const monster = { ...state.monster, health };
      const story = `${state.hero.name} frappe (${action.heroRoll}).`;

      // Un monstre à terre ne riposte pas : on s'arrête avant strikeBack.
      if (health === 0) {
        const text = `Tour ${state.turn} : ${story} ${monster.name} s'écroule, victoire !`;
        return { ...state, monster, phase: "won", log: addEntry(state.log, text) };
      }
      return strikeBack({ ...state, monster }, monsterDamage(state.turn, action.monsterRoll), story);
    }
```

Lis-la comme une histoire. Le monstre perd de la vie, jamais sous 0 grâce à `Math.max(0, ...)`. S'il tombe, c'est la victoire, et on s'arrête là. Sinon, il riposte. La vie du monstre et la `phase` changent dans **le même objet** : l'une ne peut pas partir sans l'autre.

Trois petites fonctions aident le réducteur. Elles sont pures aussi, et vivent dans le même fichier :

- `monsterDamage(tour, dé)` calcule les dégâts, doublés si le coup est puissant ;
- `addEntry(journal, texte)` renvoie un nouveau journal avec une ligne de plus ;
- `strikeBack(état, dégâts, récit)` applique la riposte (*strike back* : rendre le coup).

```js
// combat-reducteur/combatReducer.js
// La riposte, écrite UNE fois. `state` contient déjà l'effet du choix du joueur.
function strikeBack(state, damage, story) {
  const health = Math.max(0, state.hero.health - damage);
  const hero = { ...state.hero, health };
  const text = `Tour ${state.turn} : ${story} ${state.monster.name} riposte (${damage}).`;

  if (health === 0) {
    return { ...state, hero, phase: "lost", log: addEntry(state.log, `${text} ${hero.name} tombe, défaite.`) };
  }
  return { ...state, hero, turn: state.turn + 1, log: addEntry(state.log, text) };
}
```

La riposte était écrite trois fois. Elle l'est maintenant **une** fois, et les actions `"attack"`, `"defend"` et `"potion"` s'en servent.

Pour la défense, il te faudra un autre arrondi : **`Math.ceil(x)`**, à l'entier du **dessus**. `Math.ceil(9 / 2)` vaut `5`. On l'applique aux dégâts déjà doublés, si le coup est puissant. Le reste, tu l'écriras en Phase 1.

### Le coup puissant n'est pas dans l'état

```js
// combat-reducteur/combatReducer.js
// 💥 Un tour sur trois. `turn % 3` est le reste de la division par 3 : il vaut 0 aux tours 3, 6, 9...
// On le CALCULE à partir du tour : rangé dans l'état, il pourrait contredire `turn`.
export function isHeavyTurn(turn) {
  return turn % 3 === 0;
}
```

C'est une **valeur dérivée** (Chapitre 4). Le réducteur s'en sert pour les dégâts, et l'écran s'en sert pour l'annonce. La règle est écrite une seule fois : l'annonce et le coup sont toujours d'accord. Pour un coup puissant un tour sur quatre, tu changes **un** nombre dans le calcul (et la phrase sous le titre, qui dit « un tour sur trois »).

### Et `combat-eparpille`, il se trompe ?

Pas quand tu joues, même en double-cliquant. Mais ses gestionnaires lisent les valeurs du **dernier rendu**.

Imagine que du **code**, un test automatique par exemple, déclenche deux clics dans le même lot (le regroupement du Chapitre 4.5), avant que React ne redessine. Le second gestionnaire ne sait pas que le premier a fait tomber le monstre. On peut alors obtenir « Victoire ! » avec un monstre à 2 points de vie.

Le réducteur, lui, reçoit l'état à jour à chaque action : la garde voit la victoire et renvoie l'état tel quel.

---

## 6. Quand garder `useState`

Tu as un nouvel outil. Le piège serait de t'en servir partout. **`useState` reste ton premier choix.** Un projet normal en contient beaucoup, et `useReducer` n'y apparaît que là où des règles l'exigent.

### Ce que coûte un réducteur

Voici une lanterne qu'on allume et qu'on éteint, avec un réducteur :

```jsx
function lampReducer(lit, action) {
  switch (action.type) {
    case "toggle":
      return !lit;
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

function Lamp() {
  const [lit, dispatch] = useReducer(lampReducer, false);

  return (
    <button type="button" onClick={() => dispatch({ type: "toggle" })}>
      {lit ? "Éteindre" : "Allumer"}
    </button>
  );
}
```

Et la même avec `useState` :

```jsx
function Lamp() {
  const [lit, setLit] = useState(false);

  return (
    <button type="button" onClick={() => setLit(!lit)}>
      {lit ? "Éteindre" : "Allumer"}
    </button>
  );
}
```

Même comportement. La première version ajoute une fonction, un `switch`, un type d'action et une erreur, pour une règle qui tient en un mot : « l'inverse ». Le lecteur doit faire un détour pour comprendre un bouton. Ce réducteur n'est pas faux, il est **inutile**.

### Les trois questions

Avant d'écrire un réducteur, demande-toi :

1. Est-ce qu'**une seule action** change **plusieurs valeurs liées** ?
2. Est-ce que le nouvel état dépend de **règles** (« si la vie tombe à 0, alors... ») plutôt que d'un simple remplacement ?
3. Est-ce que les **mêmes règles** reviennent dans plusieurs gestionnaires ?

Trois « non » : garde `useState`. Un seul « oui » : `useState` suffit souvent, parfois avec un seul objet (Chapitre 4, section 6). Deux ou trois « oui » : un réducteur mérite d'être essayé. Ce sont des repères, pas une loi. Compter les `useState` ne suffit pas : cinq champs indépendants restent cinq états simples.

### Le tableau de choix

| Situation | Choix | Pourquoi |
|-----------|-------|----------|
| Ouvrir ou fermer un panneau | `useState` | Une valeur, une règle : l'inverse |
| Le texte d'un champ de recherche | `useState` | La nouvelle valeur remplace l'ancienne |
| Un compteur de pièces d'or | `useState` | `setGold((current) => current + 10)` dit déjà tout |
| L'onglet choisi, l'aventurier actif | `useState` | On range le choix, sans calcul |
| Un formulaire avec un nom et une récompense | `useState` | Les champs changent chacun de leur côté |
| Les quêtes du Carnet (ajouter, terminer, supprimer) | `useState` suffit | Une seule liste, trois règles courtes et différentes |
| Le nombre de quêtes terminées | **Ni l'un ni l'autre** | Valeur dérivée : on la calcule pendant le rendu |
| Un combat : vie, tour, potions, phase, journal | `useReducer` | Un clic change plusieurs valeurs, et les règles se partagent |
| Une partie de cartes : pioche, main, score, tour du joueur | `useReducer` | Une carte jouée change plusieurs valeurs liées |

Le Carnet de quêtes peut donc rester comme il est. **Ne le réécris pas.**

### Les deux ensemble

Choisir un réducteur pour le combat ne t'oblige pas à tout y mettre. Imagine un bouton qui masque le journal :

```jsx
const [state, dispatch] = useReducer(combatReducer, initialState); // les règles du combat
const [showLog, setShowLog] = useState(true);                      // un détail d'affichage
```

Masquer le journal n'est pas un coup joué. Aucune règle n'en dépend, et « Rejouer » n'a pas à y toucher : il reste dans son `useState`.

> 📌 **Et le contexte ?** Ce n'est pas un concurrent. Le contexte **transporte** une valeur, `useState` et `useReducer` la **retiennent**. Un Provider peut très bien contenir un `useReducer` à la place d'un `useState`. Notre combat n'en a pas besoin : `App` donne ses props directement à ses enfants ([Chapitre 5, « Quand ne pas utiliser le contexte »](../05-contexte/README.md)).

---

## 7. Assembler, puis mettre en ligne

**Fais ici une pause dans ta lecture : c'est le moment de la Phase 1 de la [Quête 7](./quete-7.md).** Tu y transformes `combat-eparpille` toi-même. Reviens ensuite comparer ton jeu avec [`combat-reducteur/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/07-combat/projets-exemples/combat-reducteur) et faire les expériences.

### Qui fait quoi

- **`combatReducer.js`** : l'état de départ et **toutes** les règles. Aucune ligne de React, aucun dé.
- **`App.jsx`** : le hook, l'affichage, et les gestionnaires qui lancent les dés et envoient les actions.
- **`FighterCard.jsx`** : la carte d'un combattant. La même sert au héros et au monstre.

`FighterCard`, `CombatLog`, `dice.js` et `App.css` sont les mêmes dans les deux projets. Changer la façon de **calculer** l'état n'a pas touché aux composants qui l'**affichent**.

### Les actions du combat

| Action envoyée | Ce qu'elle raconte |
|----------------|--------------------|
| `{ type: "attack", heroRoll, monsterRoll }` | Le joueur attaque. Voici les deux dés |
| `{ type: "defend", monsterRoll }` | Il se protège. Voici le dé du monstre |
| `{ type: "potion", monsterRoll }` | Il boit une potion. Voici le dé du monstre |
| `{ type: "restart" }` | Il veut rejouer |

Le dé du monstre part **toujours** avec l'attaque, même si le monstre tombe et ne riposte pas. Le gestionnaire ne sait pas qui va tomber : c'est au réducteur d'utiliser ce dé ou de l'ignorer.

### Le journal, du plus récent au plus ancien

```jsx
// combat-reducteur/CombatLog.jsx
function CombatLog({ entries }) {
  // reverse() modifie le tableau sur place : on inverse une COPIE, jamais la prop.
  const newestFirst = [...entries].reverse();
  // ...
```

Le journal garde ses lignes dans l'ordre du combat, mais on veut lire la dernière en haut. **`reverse()`** inverse l'ordre d'un tableau : le dernier élément devient le premier. Attention, il modifie le tableau **sur place**. Or `entries` est le journal rangé dans l'état, et on ne modifie jamais l'état. `[...entries]` fabrique d'abord une **copie**, et c'est elle qu'on inverse.

### Trois expériences

Fais-les sur ta version, ou sur `combat-reducteur`. **Prédis avant de lancer.**

1. **Un tour sans navigateur.** Crée ce fichier à côté de `combatReducer.js` :

   ```js
   // src/essai-combat.js
   import { combatReducer, initialState } from "./combatReducer.js";

   const turn3 = { ...initialState, turn: 3 };

   const attacked = combatReducer(turn3, { type: "attack", heroRoll: 8, monsterRoll: 7 });
   const defended = combatReducer(turn3, { type: "defend", monsterRoll: 7 });
   const drunk = combatReducer(turn3, { type: "potion", monsterRoll: 7 });

   console.log(attacked.hero.health);
   console.log(defended.hero.health);
   console.log(drunk === turn3);
   ```

   Odalie a 40 points de vie. Quelles sont les trois lignes ? Lance `node src/essai-combat.js`. (Réponse : `26`, `33`, `true`. Le tour 3 est un coup puissant : 7 devient 14. La défense le ramène à 7. Et à pleine vie, la potion est refusée : le réducteur renvoie **le même** objet, le tour n'est pas joué.) Supprime ensuite ce fichier : il n'a rien à faire dans ton jeu.

2. **Frapper un monstre à terre.** Dans `App.jsx`, retire `disabled={isOver}` du bouton « Attaquer » seulement. Gagne un combat, puis clique encore sur « Attaquer ». Que se passe-t-il ? Ensuite, mets en commentaire la garde en haut du réducteur, recharge la page et recommence. (Réponse : avec la garde, rien ne bouge. Sans elle, chaque clic ajoute au journal une nouvelle ligne de victoire : Gratte-Pierre s'écroule encore et encore. Remets la garde et le `disabled`.)

3. **La faute de frappe.** Dans `handleAttack`, écris `"atack"` au lieu de `"attack"`. Clique sur « Attaquer », console ouverte. (Réponse : le jeu disparaît. Il reste une page **vide**, au fond sombre du thème, et la console affiche `Action inconnue : atack`. C'est brutal, mais le message nomme le coupable. Corrige et recharge la page.)

### Mettre ton jeu en ligne

Pour l'instant, ton jeu ne tourne que sur ton ordinateur. Personne d'autre ne peut y jouer. Le **mettre en ligne** (on dit aussi **déployer**), c'est copier sa version de production sur un serveur, un ordinateur accessible par une adresse web.

Tu le feras dès ce chapitre, sans attendre que le jeu soit complet. Tu utiliseras **GitHub Pages**, un service de GitHub qui publie un site à partir d'un dépôt. Tu auras ainsi deux liens à montrer : le jeu, et son code. Tu n'as rien à installer pour lire la suite. La Phase 4 de la [Quête 7](./quete-7.md) te guide **pas à pas** : créer le dépôt, envoyer le code, activer Pages, et quoi faire quand la page reste vide.

---

## 🧠 Encadré « Sans métaphore »

- **Action** = un objet JavaScript qui décrit un événement. Par convention, sa propriété `type` le nomme ; les autres portent les données utiles.
- **Réducteur** (*reducer*) = une fonction pure `(état, action) => nouvel état`. Elle contient les règles de modification de l'état.
- **`useReducer(réducteur, étatDeDépart)`** = un hook qui garde un état et renvoie `[state, dispatch]`.
- **`dispatch(action)`** = la fonction qui transmet une action. React appelle le réducteur, range son résultat et redessine le composant.
- **Pur** = mêmes entrées, même résultat, et rien de modifié à l'extérieur. Pour un réducteur : ni hasard, ni heure, ni effet de bord, ni modification de `state`.
- **`switch` / `case` / `default`** = une instruction qui choisit le code à exécuter selon une valeur.
- **Garde** = un test en début de fonction, qui en fait sortir tout de suite si la situation ne convient pas.
- **Déployer** = installer la version de production d'une application sur un serveur, pour la rendre accessible par une adresse web.

Une confusion à lever : **`useReducer` n'est pas un « meilleur `useState` ».** Les deux gardent un état et provoquent un nouveau rendu. `useReducer` range les règles à part. S'il n'y a pas de règles à ranger, `useState` est le bon choix.

---

## Résumé du chapitre

- Quand un clic change plusieurs valeurs liées et que les mêmes règles sont recopiées dans plusieurs gestionnaires, l'état devient fragile.
- Une **action** dit **ce qui s'est passé**. Le **réducteur** décide du nouvel état. `dispatch` transmet l'action.
- Un réducteur est **pur** : il renvoie un nouvel objet (`{ ...state, ... }`) sans modifier celui qu'il reçoit.
- Le **hasard reste dehors** : on lance le dé dans le gestionnaire de clic et on envoie le résultat dans l'action.
- En développement, `StrictMode` appelle le réducteur **deux fois** par action. Un dé lancé dedans donne deux tirages, et l'écran n'en montre qu'un : la faute se voit dans la console, pas à l'écran.
- Contre les états impossibles, quatre habitudes : une `phase` plutôt que plusieurs booléens, une **garde** à l'entrée, une action qui renvoie un **état complet**, et des valeurs **dérivées** plutôt que stockées.
- Un réducteur se vérifie **sans React**, comme n'importe quelle fonction. Sur une action inconnue, il **lance une erreur** : une faute de frappe se voit tout de suite.
- **`useState` reste le premier choix.** Les deux hooks cohabitent dans le même composant.

---

## Ton plan d'attaque

1. **Lis les sections 1 à 6** en testant chaque exemple sur le mannequin (1 h 30).
2. **Fais la Phase 1 de la [Quête 7](./quete-7.md)** sans ouvrir `combat-reducteur/`. La quête entière dure 5-6 h, en 4 phases.
3. **Reviens à la section 7**, compare ton réducteur avec la démo et fais les trois expériences (30 min).
4. **Termine la quête** : ton univers, ta règle, et ton jeu en ligne.
5. **Passe le [test rapide](./test-rapide.md)** (20 min).

## Prochaines étapes

Ton combat a des règles claires, rangées à un seul endroit, et bientôt une adresse à partager. Garde bien ce projet : c'est **lui** que tu feras grandir. Au Chapitre 8, tu apprendras à écrire tes propres hooks, pour sauvegarder la partie, faire attendre la riposte du monstre et affronter plusieurs adversaires.

👉 [Chapitre 8 : Les hooks personnalisés, les techniques de l'aventurier](../08-hooks/README.md)
