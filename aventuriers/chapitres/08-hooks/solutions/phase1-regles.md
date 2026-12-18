# Phase 1 Solutions : ta règle, en deux temps

> ✋ Ne lis ce fichier qu'**après** avoir terminé l'étape 3 de la [Phase 1](../quete-8.md#étape-3--adapter-ta-règle) avec **ta** règle. Lis ensuite la tienne, ou la plus proche.

Pour tout le reste de la Phase 1, le corrigé existe déjà : c'est [`combat-hooks/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/08-hooks/projets-exemples/combat-hooks). Il ne contient aucune règle personnelle. Voici donc les cinq idées du Chapitre 7, plus l'esquive, ajoutées à son réducteur.

Ce sont **des** solutions, pas **les** solutions. Tes nombres, tes noms et tes phrases sont différents ? C'est normal. Compare l'**endroit** où chaque calcul est fait. Sauf mention contraire, chaque extrait vient de `combatReducer.js`.

## Comment ce code a été vérifié

Chaque règle existe en deux versions : l'ancienne, d'un seul bloc, et la nouvelle, en deux temps. Les deux ont joué 2 000 combats, avec les mêmes dés. Après chaque tour, tout est identique : les vies, le tour, la phase et le champ de la règle. C'est ton `compare.js`, en plus long.

## Les trois questions, règle par règle

| Règle | 1. Un choix du joueur ? | 2. Change-t-elle le coup du monstre, ou la fin du tour ? | 3. La riposte doit-elle s'en souvenir ? |
|-------|--------------------------|-----------------------------------------------------------|------------------------------------------|
| Dernier souffle | Non | Non | Non |
| Armure | Non | Oui : elle réduit le coup | Non : le stock `armor` existe déjà |
| Viser | Oui | Non | Non : elle sert au prochain coup du **héros** |
| Bombe | Oui | Non | Non |
| Poison | Oui | Oui : il ronge au début de la riposte | Oui : `poison`, les tours qui restent |
| Esquive | Oui | Oui : elle peut annuler le coup | Oui : `dodging` |

## Dernier souffle

Rien ne déménage. Le bonus dépend de la vie du héros **au moment du clic**, donc du premier temps.

```js
export const LAST_BREATH = 4;
export const isLastBreath = (hero) => hero.health <= 10;
```

```js
    case "attack": {
      const blow = action.heroRoll + (isLastBreath(state.hero) ? LAST_BREATH : 0);
      const health = Math.max(0, state.monster.health - blow);
      const monster = { ...state.monster, health };
      const story = `${state.hero.name} frappe (${blow}).`;

      // Un monstre à terre ne riposte pas : on s'arrête avant waitForMonster.
      if (health === 0) {
        const text = `Tour ${state.turn} : ${story} ${monster.name} s'écroule, victoire !`;
        return { ...state, monster, phase: "won", log: addEntry(state.log, text) };
      }
      return waitForMonster({ ...state, monster }, story);
    }
```

`isLastBreath` est une simple fonction, exportée : l'écran peut afficher une annonce avec la même règle. Le journal écrit `blow`, les dégâts vraiment donnés.

## Armure

Le champ `armor: 3` est dans `initialState`. Tout se passe au second temps, dans la fonction de riposte :

```js
function strikeBack(state, damage) {
  const absorbed = Math.min(state.armor, damage); // jamais plus que le coup
  const armor = Math.max(0, state.armor - 1); // elle s'use
  const health = Math.max(0, state.hero.health - (damage - absorbed));
  const hero = { ...state.hero, health };
  const text = `Tour ${state.turn} : ${state.monster.name} riposte (${damage - absorbed}).`;

  // La protection ne sert qu'une fois : `guarding` repasse à false dans les deux cas.
  if (health === 0) {
    const log = addEntry(state.log, `${text} ${hero.name} tombe, défaite.`);
    return { ...state, hero, armor, guarding: false, phase: "lost", log };
  }
  return { ...state, hero, armor, guarding: false, phase: "fight", turn: state.turn + 1, log: addEntry(state.log, text) };
}
```

- **Après la défense.** `damage` arrive déjà divisé par deux. Un coup de 9, en défense, devient 5. L'armure en prend 3 : le héros perd 2 points.
- **`Math.min(state.armor, damage)`** empêche l'armure d'absorber plus que le coup. Sans lui, un coup plus faible que l'armure **soignerait** le héros.
- **`armor` est dans les deux objets renvoyés.** Si tu l'oublies dans le second, elle ne s'use jamais.

## Viser

Le champ `focused: false` est dans `initialState`. Le geste est au premier temps :

```js
    case "focus":
      if (state.focused) return state; // déjà prêt : le tour n'est pas joué
      return waitForMonster({ ...state, focused: true }, `${state.hero.name} vise.`);
```

Et l'attaque dépense la préparation, que le combat s'arrête ou non :

```js
    case "attack": {
      const blow = action.heroRoll + (state.focused ? 9 : 0);
      const health = Math.max(0, state.monster.health - blow);
      const monster = { ...state.monster, health };
      const story = `${state.hero.name} frappe (${blow}).`;

      // Un monstre à terre ne riposte pas : on s'arrête avant waitForMonster.
      if (health === 0) {
        const text = `Tour ${state.turn} : ${story} ${monster.name} s'écroule, victoire !`;
        return { ...state, monster, focused: false, phase: "won", log: addEntry(state.log, text) };
      }
      return waitForMonster({ ...state, monster, focused: false }, story);
    }
```

Aucune ligne de la riposte ne parle de `focused`. C'est voulu : effacée là, la préparation serait perdue avant de servir. Le 9 mérite une constante si l'écran doit l'afficher : c'est ce que fait le [jeu de la Phase 4](./phase4-create/README.md).

## Bombe

Le champ `bombs: 1` est dans `initialState`.

```js
    case "bomb": {
      if (state.bombs === 0) return state;
      const health = Math.max(0, state.monster.health - action.bombRoll);
      const thrown = { ...state, bombs: state.bombs - 1, monster: { ...state.monster, health } };
      const story = `${state.hero.name} lance une bombe (${action.bombRoll}).`;

      if (health === 0) {
        return { ...thrown, phase: "won", log: addEntry(state.log, `Tour ${state.turn} : ${story} Victoire !`) };
      }
      return waitForMonster(thrown, story);
    }
```

La victoire est testée **avant** `waitForMonster`. Un stock vide renvoie `state` : le bouton est en `aria-disabled`, il reçoit encore les clics, et c'est ce refus qui te protège. Le dé part avec l'action `"bomb"`, car c'est elle qui le lit. Dans `useCombat.js`, à la fin de la Phase 1 :

```js
const rollBomb = () => rollDice(14, 20);
```

```js
  function throwBomb() {
    dispatch({ type: "bomb", bombRoll: rollBomb() });
  }
```

## Poison

Le champ `poison: 0` est dans `initialState`. Empoisonner est un choix, au premier temps :

```js
    case "poison":
      if (state.poison > 0) return state; // il agit déjà
      return waitForMonster({ ...state, poison: 3 }, `${state.hero.name} empoisonne sa lame.`);
```

Ronger est au second temps, dans sa petite fonction :

```js
const POISON_DAMAGE = 4;
```

```js
// Le poison ronge le monstre, et peut finir le combat.
function applyPoison(state) {
  if (state.poison === 0) return state;
  const health = Math.max(0, state.monster.health - POISON_DAMAGE);
  const worn = { ...state, poison: state.poison - 1, monster: { ...state.monster, health } };
  const text = `Tour ${state.turn} : le poison ronge ${state.monster.name} (${POISON_DAMAGE}).`;

  if (health === 0) {
    return { ...worn, guarding: false, phase: "won", log: addEntry(state.log, `${text} Victoire !`) };
  }
  return { ...worn, log: addEntry(state.log, text) };
}
```

Elle est appelée avant le coup du monstre :

```js
    case "riposte": {
      const worn = applyPoison(state);
      if (worn.phase === "won") return worn; // un monstre mort ne frappe pas

      const damage = monsterDamage(worn.turn, action.monsterRoll);
      return strikeBack(worn, worn.guarding ? Math.ceil(damage / 2) : damage);
    }
```

- **Le poison peut gagner.** Un monstre achevé ne frappe pas : `return worn`, avec `phase: "won"`. Le héros garde toute sa vie.
- **`guarding: false` est aussi dans ce `return`-là.** Sinon, une protection resterait dans l'état après la victoire.
- **Tout part de `worn`** après cette ligne. Avec `state`, le monstre retrouverait les points que le poison vient de lui prendre.
- Le tour a maintenant **trois** lignes au journal : ton geste, le poison, la riposte.

Son geste, dans `useCombat.js`, ne s'appelle pas `poison`, car ce nom est pris par le champ :

```js
  function poisonMonster() {
    dispatch({ type: "poison" });
  }
```

**Et si ton poison agissait après le coup du monstre, au Chapitre 7 ?** Alors `compare.js` dit `DIFFÉRENT` au tour où il achève le monstre, et c'est la seule différence : le héros ne reçoit plus ce dernier coup. Tu sais l'expliquer, donc tu peux le garder.

## Esquive

Une règle inventée, qui répond « oui » trois fois. Le champ `dodging: false` est dans `initialState`. Le choix :

```js
    case "dodge":
      return waitForMonster({ ...state, dodging: true }, `${state.hero.name} tente une esquive.`);
```

Le dé est lu quand le monstre frappe. Ici, 4, 5 ou 6 suffit pour esquiver :

```js
    case "riposte": {
      if (state.dodging && action.dodgeRoll >= 4) {
        const text = `Tour ${state.turn} : le coup de ${state.monster.name} passe à côté.`;
        return { ...state, dodging: false, guarding: false, phase: "fight", turn: state.turn + 1, log: addEntry(state.log, text) };
      }
      const damage = monsterDamage(state.turn, action.monsterRoll);
      return strikeBack(state, state.guarding ? Math.ceil(damage / 2) : damage);
    }
```

Et le choix s'efface **aussi** quand l'esquive rate, dans les deux `return` de la riposte :

```js
function strikeBack(state, damage) {
  const health = Math.max(0, state.hero.health - damage);
  const hero = { ...state.hero, health };
  const text = `Tour ${state.turn} : ${state.monster.name} riposte (${damage}).`;

  if (health === 0) {
    return { ...state, hero, guarding: false, dodging: false, phase: "lost", log: addEntry(state.log, `${text} ${hero.name} tombe, défaite.`) };
  }
  return { ...state, hero, guarding: false, dodging: false, phase: "fight", turn: state.turn + 1, log: addEntry(state.log, text) };
}
```

Sans ces deux `dodging: false`, une esquive ratée resterait dans l'état, et annulerait peut-être un coup plus tard, sans que personne l'ait demandé.

Le dé part avec la riposte. À la fin de la Phase 1, il est donc dans `useMonsterTurn.js`, et pas dans le geste :

```js
const rollDodge = () => rollDice(1, 6);
```

```js
      dispatch({ type: "riposte", monsterRoll: rollMonster(), dodgeRoll: rollDodge() });
```

```js
  function dodge() {
    dispatch({ type: "dodge" });
  }
```

`useMonsterTurn` lance ce dé à **chaque** riposte, même si tu as attaqué. Le réducteur l'ignore quand `dodging` est faux. C'est plus simple que de faire choisir le hook, qui ne doit connaître aucune règle.

## Trois vérifications, pour n'importe quelle règle

1. **Cherche tes `return`.** Au second temps, chacun remet `guarding: false`, et le champ de ton geste s'il ne vaut que pour un coup. Si le combat continue, il contient aussi `phase: "fight"` et `turn: state.turn + 1`.
2. **Cherche tes dés.** Chacun est lancé à un seul endroit, et part avec l'action du temps qui le lit.
3. **Cherche les champs de ta règle.** Pour chacun, dis à voix haute quand il change, et quand il s'efface.

## Pourquoi pas de `use` dans `readSave`, `loadCombat` et `loadSpeed` ?

Le critère de fin te demande de savoir le dire. Aucune des trois n'appelle un hook : ce sont de simples fonctions. React appelle les deux dernières pour préparer un état de départ, et elles appellent `readSave`. Si elle s'appelait `useReadSave`, le linter refuserait cet appel ([section 3](../README.md#pourquoi-pas-usereadsave-)).
