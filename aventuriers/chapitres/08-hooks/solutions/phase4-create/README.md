# 🏆 Phase 4 Solution : CREATE libre (Une aventure, et un hook à toi)

> ✋ Ne lis ce dossier qu'**après** avoir terminé ta propre Phase 4. C'est **une** solution possible, pas **la** seule. Tes adversaires, tes nombres, ta règle et ton hook sont différents ? C'est le but. Si ton jeu remplit la [validation finale](../../quete-8.md#validation-finale), il est juste.

Ysaline, la jardinière du Chapitre 7, n'affronte plus seulement Ronce-Mère. Traîne-Rouille et Dame Carapace attendent derrière. Sa règle est toujours **Viser** : on perd un tour, et le coup suivant gagne 9 points. Le hook inventé est `useShortcuts`, les raccourcis clavier.

## Pour l'essayer

1. Prends un projet Vite neuf, ou ton projet d'essai. Pas `mon-rpg` : tu écraserais **ton** jeu.
2. Remplace `src/index.css` par [celui du Chapitre 2](../../../02-react-vania/code-demo/index.css).
3. Copie dans `src/` les onze fichiers de ce dossier (sauf ce `README.md`).
4. Lance `npm run dev`.

> ⚠️ Ce jeu range sa partie sous `mon-rpg:combat`, comme le tien. Lancé à la même adresse que ton jeu, il **écraserait ta partie**. Change d'abord le début des deux clés dans `useCombat.js`, par exemple `corrige-08:combat` et `corrige-08:rythme`.

Ce code a tourné sous `StrictMode`, jusqu'au dernier adversaire, avec des rechargements. `npm run lint` et `npm run build` passent sans message, et la console reste vide.

## Ce qui change par rapport à `combat-hooks`

Cinq fichiers sont **identiques** à ceux de la démo : `FighterCard.jsx`, `CombatLog.jsx`, `dice.js`, `save.js` et `useMonsterTurn.js`.

| Fichier | Ce qui change |
|---------|---------------|
| [`opponents.js`](./opponents.js) | Nouveau : les trois adversaires |
| [`combatReducer.js`](./combatReducer.js) | `stage`, `createMonster`, `isLastStage`, la force, l'action `"next"`, et la règle « Viser » |
| [`useCombat.js`](./useCombat.js) | Les gestes `aim` et `nextOpponent`, l'étape vérifiée dans `loadCombat`, les clés |
| [`useShortcuts.js`](./useShortcuts.js) | Nouveau : le hook à soi |
| [`App.jsx`](./App.jsx) | Le numéro de l'adversaire, la fin de l'aventure, deux boutons, le rappel des touches |
| [`App.css`](./App.css) | La couleur, le texte du haut de page, et deux petites marges |

`useMonsterTurn` n'a pas bougé d'une ligne. La force est une **règle** : le réducteur s'en charge, et le minuteur n'en sait rien.

## Les choix, et pourquoi

**Le tableau dit qui est là, l'état retient où on en est.**

```js
// phase4-create/opponents.js
// 👹 Les adversaires, dans l'ordre où on les rencontre. `strength` s'ajoute au dé du monstre.
export const opponents = [
  { emoji: "🥀", name: "Ronce-Mère", health: 24, strength: 0 },
  { emoji: "🐌", name: "Traîne-Rouille", health: 28, strength: 1 },
  { emoji: "🪲", name: "Dame Carapace", health: 36, strength: 2 },
];
```

**La force est lue dans le tableau**, à chaque riposte. Le coup puissant double donc aussi la force.

```js
// phase4-create/combatReducer.js
    case "riposte": {
      const monsterRoll = action.monsterRoll + opponents[state.stage].strength;
      const damage = monsterDamage(state.turn, monsterRoll);
      // Math.ceil arrondit à l'entier du dessus : un coup de 9 devient 5.
      return strikeBack(state, state.guarding ? Math.ceil(damage / 2) : damage);
    }
```

**Chaque action a sa phase.**

```js
// phase4-create/combatReducer.js
  let expectedPhase = "fight";
  if (action.type === "riposte") expectedPhase = "riposte";
  if (action.type === "next") expectedPhase = "won";
  if (state.phase !== expectedPhase && action.type !== "restart") return state;
```

**Passer au suivant.** Chaque champ d'`initialState` a été décidé, un par un.

```js
// phase4-create/combatReducer.js
    case "next": {
      if (isLastStage(state.stage)) return state; // personne après le dernier
      const stage = state.stage + 1;
      const monster = createMonster(stage);
      const health = Math.min(state.hero.maxHealth, state.hero.health + REST_HEAL);
      return {
        ...state, // ce qui n'est pas réécrit dessous reste : le journal, et le reste du héros
        phase: "fight",
        turn: 1,
        stage,
        monster,
        hero: { ...state.hero, health },
        potions: state.potions + 1,
        guarding: initialState.guarding,
        focused: initialState.focused,
        log: addEntry(state.log, `${state.hero.name} reprend son souffle. ${monster.name} approche.`),
      };
    }
```

| Champ | Décision | Pourquoi |
|-------|----------|----------|
| `phase`, `turn`, `stage`, `monster` | Nouveaux | Ils sont au combat |
| `guarding`, `focused` | Remis au départ | Ils sont à un geste du combat d'avant |
| La vie | + 20, sans dépasser 40 | Les blessures comptent, mais une aventure n'est pas une punition |
| `potions` | + 1 | Une raison de ne pas tout boire trop tôt |
| `log` | Il continue | C'est le récit de l'aventure |

Le coup préparé est donc perdu entre deux combats. `focused` vaut d'ailleurs toujours `false` à ce moment-là, puisque l'attaque qui gagne le dépense. La ligne reste utile : le jour où une autre règle peut gagner, elle est déjà là.

**« Est-ce le dernier ? » est écrit une fois**, et servi deux fois.

```js
// phase4-create/combatReducer.js
export function isLastStage(stage) {
  return stage === opponents.length - 1;
}
```

```jsx
// phase4-create/App.jsx
  const isOver = phase === "won" || phase === "lost";
  const canPlay = phase === "fight";
  const isFinished = phase === "won" && isLastStage(stage); // toute l'aventure est gagnée
  const canGoOn = phase === "won" && !isFinished;
```

**Le geste s'appelle `aim`**, un verbe qu'aucun champ n'utilise. Le type de l'action reste `"focus"`, et le champ `focused`.

```js
// phase4-create/useCombat.js
  // 🎯 Le geste de MA RÈGLE. Le type de l'action, lui, reste "focus".
  function aim() {
    dispatch({ type: "focus" });
  }
```

**Les phrases vont à tous.** « Se dessèche », au Chapitre 7, convenait à une ronce. Un escargot et un scarabée, eux, ne sèchent pas : le journal dit maintenant « ne bouge plus ».

## Les vieilles parties : deux réponses justes

L'étape 6 te laissait choisir. Dans les deux cas, on vérifie d'abord que c'est un objet, car `null` n'a pas de `stage`.

### Avant la fusion (c'est le choix de ce jeu)

```js
// phase4-create/useCombat.js
// 📖 Relire la partie. D'abord l'objet, ensuite l'étape : `null` n'a pas de `stage`.
function loadCombat(start) {
  const saved = readSave(COMBAT_KEY, start);
  const isObject = typeof saved === "object" && saved !== null && !Array.isArray(saved);
  // MON CHOIX : vérifier l'étape AVANT la fusion. Une vieille partie n'en a pas : on recommence du début.
  // Raison : elle opposerait un monstre d'hier à la force et aux réglages d'aujourd'hui.
  // Une étape retirée du tableau est refusée aussi, sinon la page se viderait à la riposte.
  if (!isObject || opponents[saved.stage] === undefined) return start;
  return { ...start, ...saved };
}
```

Une vieille partie n'a pas d'étape : `opponents[undefined]` vaut `undefined`, et elle est refusée.

### Après la fusion (l'autre choix)

```js
// phase4-create/useCombat.js, l'autre choix
// 📖 Relire la partie. D'abord l'objet, ensuite l'étape.
function loadCombat(start) {
  const saved = readSave(COMBAT_KEY, start);
  const isObject = typeof saved === "object" && saved !== null && !Array.isArray(saved);
  if (!isObject) return start;

  const merged = { ...start, ...saved };
  // MON CHOIX : vérifier l'étape APRÈS la fusion. Une vieille partie a reçu l'étape 0 : elle continue.
  // Raison : le joueur garde son combat. Seule une étape inconnue est refusée.
  return opponents[merged.stage] === undefined ? start : merged;
}
```

La fusion a donné `stage: 0` à la vieille partie. Elle continue donc. Voici ce que fait chaque version, sur les essais de la quête :

| Dans `mon-rpg:combat` | Avant la fusion | Après la fusion |
|-----------------------|-----------------|-----------------|
| Un combat en cours, sans étape | Un jeu neuf | Le combat reprend, contre le monstre d'hier |
| Une victoire, sans étape | Un jeu neuf | La victoire, et « Adversaire suivant » marche |
| `{"turn":7}` | Un jeu neuf | Le tour 7, avec toutes les vies |
| `{"stage":99}` | Un jeu neuf | Un jeu neuf |
| `null`, une liste, ou un texte illisible | Un jeu neuf | Un jeu neuf |
| Une partie au deuxième adversaire | Elle continue | Elle continue |

**Laquelle choisir ?** « Avant » est propre : tous les joueurs ont le même jeu, mais certains perdent un combat. « Après » respecte le joueur, mais il finit un combat réglé autrement : ici, un monstre à 50 points de vie au lieu de 24. Les deux sont justes, si ta raison est écrite dans un commentaire.

## L'équilibre, mesuré

Avec [`combats.js`](../../simulation/combats.js), 10 000 aventures par joueur. Pour la mesure avec la règle, une seule ligne a été ajoutée au prudent, celle que le script propose :

```js
  if (!state.focused && state.monster.health > 10) return { type: "focus" };
```

| Joueur | Aventures menées au bout |
|--------|--------------------------|
| Le pressé | environ 1 % |
| Le prudent, sans la règle | environ 51 % |
| Le prudent, avec la règle | environ 71 % |

L'objectif est tenu : moins d'une sur dix pour le pressé, entre 60 et 80 % pour le prudent. Tes résultats changent un peu à chaque lancement : ce sont des dés. Les bonus montrent un joueur plus malin, qui fait bien mieux.

## Le hook à soi : `useShortcuts`

```js
// phase4-create/useShortcuts.js
import { useEffect } from "react";

// ⌨️ Chaque touche de `shortcuts` appelle son geste : { a: attack, d: defend }.
export function useShortcuts(shortcuts) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.repeat) return; // touche maintenue : un seul coup
      if (event.ctrlKey || event.metaKey || event.altKey) return; // Ctrl+D reste au navigateur
      if (event.target.tagName === "SELECT") return; // une lettre y choisit un rythme
      const action = shortcuts[event.key.toLowerCase()];
      if (action) action();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcuts]);
}
```

Et dans `App`, une ligne :

```jsx
// phase4-create/App.jsx
  useShortcuts({ a: attack, d: defend, t: drink, v: aim, n: nextOpponent });
```

Les quatre pièges de la quête sont corrigés : la touche maintenue avec `event.repeat`, les touches Ctrl et Cmd (et Alt), le menu du rythme, la majuscule. Les touches sont écrites sous les boutons, sinon personne ne les trouverait.

« Rejouer » n'a **pas** de touche. Une lettre tapée par erreur effacerait toute l'aventure.

### Sa justification

C'est ce que l'étape 7 te demande d'écrire, en six à dix lignes :

> Grâce à `useShortcuts`, on joue toute l'aventure au clavier : A attaque, D défend, T boit une tisane, V vise, N passe au suivant. Les touches sont écrites à l'écran.
>
> Ce n'est pas une simple fonction, car il appelle `useEffect`. Sans cet effet, je ne pourrais pas brancher l'écouteur après l'affichage, ni le retirer quand les gestes changent ou quand `App` disparaît. Ce n'est pas un composant non plus : il n'a rien à dessiner. `App` a seulement besoin de ce qu'il **fait**.
>
> Il ne sert qu'une fois. Je l'ai sorti parce qu'il encombrait `App` : un écouteur, quatre conditions et un nettoyage, au milieu de l'affichage. Il ne connaît aucune règle : on lui donne un objet, une touche et un geste.
>
> Le piège que j'ai corrigé : en gardant A enfoncée, le combat se jouait tout seul. `event.repeat` l'arrête.

**Pour juger le tien**, pose-toi ces questions. Le joueur voit-il une différence ? Y a-t-il un hook dedans ? Les dépendances et le nettoyage sont-ils justes ? Le linter se tait-il ? Trois choses sont à refuser : un calcul nommé `use...`, un `useState` qui a seulement changé de nom, et une règle du combat rangée dans le hook.

### Les deux autres idées de la quête

Elles ne sont pas dans ce dossier, mais elles ont tourné dans ce jeu.

**L'onglet qui appelle :**

```js
// src/useIsAway.js
import { useEffect, useState } from "react";

// 👀 Vrai quand le joueur regarde un autre onglet.
export function useIsAway() {
  const [isAway, setIsAway] = useState(document.hidden);

  useEffect(() => {
    function handleChange() {
      setIsAway(document.hidden);
    }
    document.addEventListener("visibilitychange", handleChange);
    return () => document.removeEventListener("visibilitychange", handleChange);
  }, []);

  return isAway;
}
```

Dans `App`, la question « est-ce à lui de jouer ? » reste dehors, car ce n'est pas l'affaire du hook :

```jsx
// src/App.jsx
  // 👀 Parti, et c'est à lui de jouer : le titre de l'onglet l'appelle.
  const isAway = useIsAway();
  const tabTitle = isAway && canPlay ? "À toi de jouer !" : "La serre suspendue";
```

Puis, tout en haut du JSX : `<title>{tabTitle}</title>`. Pendant l'attente, le titre ne bouge pas : ce n'est pas encore à lui.

**Le meilleur score :**

```js
// src/useBestScore.js
import { useState } from "react";
import { readSave, useSave } from "./save.js";

const RECORD_KEY = "mon-rpg:record";

// 📖 Relire le record : on n'accepte qu'un nombre. Tout autre texte donnerait NaN dans Math.max.
function loadRecord() {
  const saved = readSave(RECORD_KEY, 0);
  return typeof saved === "number" ? saved : 0;
}

// 🏆 `score` : la vie restante d'une aventure finie, 0 tant qu'elle ne l'est pas.
export function useBestScore(score) {
  const [saved, setSaved] = useState(loadRecord);
  const best = Math.max(saved, score); // dérivé : juste dès que l'aventure est gagnée
  useSave(RECORD_KEY, best);

  // À appeler avec « Rejouer » : sans lui, le score revient à 0 et le record avec lui.
  function keepBest() {
    setSaved(best);
  }

  return { best, keepBest };
}
```

```jsx
// src/App.jsx
  // 🏆 Le score n'existe qu'à la fin de l'aventure.
  const { best, keepBest } = useBestScore(isFinished ? hero.health : 0);

  function handleRestart() {
    keepBest(); // d'abord garder le record, ensuite tout effacer
    restart();
  }
```

Dans le JSX, « Rejouer » change de geste, et le record s'affiche sous les réglages :

```jsx
// src/App.jsx
          <button type="button" className={phase === "lost" || isFinished ? "restart ready" : "restart"} onClick={handleRestart}>
            Rejouer
          </button>
        </div>
        <p>Record : {best}</p>
```

`loadRecord` vérifie ce qu'elle lit, comme `loadSpeed`. Avec « tortue » dans le registre, `Math.max` donnerait `NaN`, et le joueur lirait « Record : NaN ».

`best` est une valeur **dérivée** : le record s'affiche dès la victoire, sans `setState` dans un effet. « Rejouer » appelle `handleRestart`. Sans `keepBest`, le score retomberait à 0, et le record avec lui, jusque dans le registre.

## Un exemple de README pour ton dépôt

L'étape 8 te demande d'**ajouter** ces points au tien, avec tes mots. Voici à quoi il pourrait ressembler pour ce jeu. Ne le recopie pas : un recruteur voit vite un texte qui ne parle pas de toi.

```markdown
# La serre suspendue

**[Jouer en ligne](https://TON-PSEUDO.github.io/mon-rpg/)**

Ysaline, jardinière, reprend sa serre envahie. Trois adversaires l'attendent :
Ronce-Mère, Traîne-Rouille, puis Dame Carapace, de plus en plus forts.
À chaque tour, tu attaques, tu te défends, tu bois une tisane ou tu vises.
Un tour sur trois, l'adversaire frappe deux fois plus fort. Le jeu te prévient avant.

La partie est sauvegardée dans ton navigateur : recharge quand tu veux, même en plein combat.

## Ma règle : viser

Viser fait perdre un tour, mais le coup suivant gagne 9 points.
Toutes les règles sont dans `src/combatReducer.js`.

## Entre deux combats

Ysaline récupère 20 points de vie et trouve une tisane. Elle ne repart donc pas toujours en pleine forme.
Au début, elle affrontait trois monstres réglés pour un seul combat, et perdait presque toujours.
J'ai mesuré 10 000 aventures par stratégie, puis baissé la vie des adversaires.
Un joueur prudent va maintenant au bout environ 71 fois sur 100, et un joueur pressé environ 1 fois.
Pour relancer la mesure : `node simulation/combats.js`

## Mon hook : `useShortcuts`

On joue toute l'aventure au clavier : A, D, T, V et N. Les touches sont écrites à l'écran.
Ce n'est pas une simple fonction : il lui faut un effet pour brancher l'écouteur, et le retirer ensuite.
Ce n'est pas un composant : il n'a rien à dessiner.
Il ne sert qu'une fois, mais il encombrait `App` avec un écouteur, quatre conditions et un nettoyage.
Il ne connaît aucune règle du combat. Je lui donne seulement des touches et des gestes.
Mon piège : en gardant A enfoncée, le combat se jouait tout seul. `event.repeat` l'arrête.

## D'où vient ce projet

Le combat et les hooks `useSave`, `useMonsterTurn` et `useCombat` viennent du cours React-Vania.
L'univers, les adversaires, les textes, la règle « Viser » et `useShortcuts` sont de moi.
```

---

## Les 4 questions de relecture

### 1. La garde et le `case`

### Réponse

`"next"` est refusé à deux endroits, car il y a deux raisons de refuser :

- **La garde** vérifie la **phase** : on ne change d'adversaire qu'après une victoire. Elle connaît le type de l'action, pas ses détails.
- **Le `case`** vérifie l'**étape** : il n'y a personne après le dernier. C'est un détail de cette action, comme la potion refusée à pleine vie.

Mettre le second test dans la garde marcherait, mais elle grossirait à chaque nouvelle règle.

**Sur un double clic**, si la garde acceptait `"next"` partout : le premier clic amène le deuxième adversaire, en phase `"fight"`. Le second clic passerait aussitôt au troisième. Tu aurais sauté un combat, et gagné deux repos et deux potions.

### 2. Ce qu'on sauvegarde

### Réponse

**La force** ne change jamais pendant un combat. C'est une donnée du jeu, que l'étape suffit à retrouver. **La vie** qui reste change à chaque coup, et rien ne permet de la recalculer : c'est de l'état.

Tu publies un tableau plus facile. Pour le joueur arrêté au milieu du deuxième combat :

- **Ce qui change :** la force, dès la prochaine riposte, et les adversaires suivants.
- **Ce qui ne change pas :** la vie, la vie maximale, le nom et l'émoji de l'adversaire en cours. Ils sont dans sa sauvegarde, jusqu'à la fin de ce combat.

Et si tu changes l'**ordre** du tableau, il reçoit la force d'un autre. C'est là qu'il faut changer de clé.

### 3. Ton hook, deux fois

### Réponse

Avec `useShortcuts`, appelé deux fois avec les mêmes gestes : deux effets, donc **deux écouteurs**. Chaque touche envoie deux actions. Et pourtant, à l'écran, **rien ne se voit**. La première action change la phase, et la **garde** refuse la seconde, pour A comme pour N.

Est-ce une bonne nouvelle ? À moitié. Le jeu reste juste, mais la garde **cache** la faute. Un geste sans garde, comme « compter les touches », compterait double.

Pour les deux autres idées :

- **`useIsAway` :** deux états et deux écouteurs, toujours d'accord. Ils copient la même source, `document.hidden`.
- **`useBestScore` :** deux états, mais **une** seule clé. Si un seul des deux reçoit `keepBest`, l'autre écrit son ancien record par-dessus. Le dernier qui écrit gagne.

### 4. La suite

### Réponse

**Que se passe-t-il si chaque écran appelle `useCombat()` ?** Cela dépend de ce qui est affiché :

- **Les trois écrans ensemble :** trois combats, et une seule sauvegarde que chacun écrase. L'or gagné au combat n'apparaît pas à la taverne, et peut être perdu.
- **Un seul écran à la fois :** l'or passe, car chaque écran relit la sauvegarde en arrivant. Mais la taverne emporte **tout** le combat, avec son minuteur. Si tu quittes le combat pendant l'attente, le monstre te frappe à la taverne.

Dans les deux cas, le héros vit au mauvais endroit : il appartient au combat, alors que les trois écrans en ont besoin.

| À qui ? | Les champs |
|---------|------------|
| À un combat | `phase`, `turn`, `monster`, `guarding`, `focused` |
| Au héros, d'un écran à l'autre | Sa vie, ses potions, et bientôt son or |
| À l'aventure | `stage`, `log`, les adversaires vaincus, les quêtes |

**« Rejouer »** ne devrait effacer que le combat, ou l'aventure en cours. Pas l'or, ni les quêtes. C'est une décision de jeu : écris la tienne.

**Un dessin possible :**

```
App                  possède le héros, l'or et l'aventure
├── Combat           possède le combat en cours ; reçoit le héros
├── Taverne          reçoit l'or et la vie ; demande un soin
└── Quêtes           reçoit les adversaires vaincus
```

Les trois écrans sont des enfants directs d'`App` : des props suffisent. Un contexte devient utile si l'or doit descendre loin. La quête qui « se coche tout seul » n'a besoin d'aucun effet : c'est une **valeur dérivée** des adversaires vaincus.

Ton dessin est différent ? Il est bon si chaque donnée a **un seul** propriétaire.

---

## Les bonus

Le troisième joueur, l'adversaire à piquants et les deux pages à la fois ont leur propre corrigé : [les bonus de la Phase 4](../phase4-bonus.md).
