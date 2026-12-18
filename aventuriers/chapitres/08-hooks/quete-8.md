# 🎯 Quête 8 : Les techniques de ton héros

## Objectif global

Faire grandir **ton** jeu. Dans `mon-rpg`, tu vas couper le tour en deux temps, garder la partie au rechargement, faire attendre le monstre, puis ranger tout cela dans trois hooks à toi. Ensuite, traquer huit hooks fautifs, décider quand un hook est de trop, puis ajouter d'autres adversaires et un hook que tu auras imaginé.

**Durée estimée :** 6-7 heures
**Difficulté :** Moyen → Moyen → Moyen → Difficile
**Prérequis :** avoir lu le [Chapitre 8](./README.md) jusqu'à la pause de la section 7, et terminé la [Quête 7](../07-combat/quete-7.md).

| Phase | Ce que tu fais | Durée |
|-------|----------------|-------|
| 1. Créer | Couper le tour en deux, sauvegarder, puis extraire trois hooks | 135-150 min |
| 2. Analyser | Corriger huit hooks fautifs | 60-75 min |
| 3. Évaluer | Choisir entre hook, composant, contexte et simple fonction | 45-60 min |
| 4. Défi | Plusieurs adversaires, un hook à toi, la nouvelle version en ligne | 120-135 min |

> ⏱️ Fais **une phase par séance**. La Phase 1 et la Phase 4 en demandent deux : elles sont coupées exprès en « séance a » et « séance b ».

> 🎯 **Règle d'or :** tape le code toi-même. `combat-encombre/` est ouvert : c'est ton modèle pour les étapes 1 à 7, mais essaie **avant** de regarder. `projets-exemples/combat-hooks/` reste **fermé jusqu'à la fin de la Phase 1**. Bloqué plus de 15 minutes ? Chaque étape finit par « Si tu bloques ».

---

## Phase 1 : CREATE (Créer) — 135-150 min

Tu ne pars pas d'un projet vide. Tu modifies un jeu **vivant**, avec tes personnages, tes phrases et ta règle. Alors on ne remplace aucun fichier : à chaque étape, la quête dit ce qui change et ce que tu gardes. Et à la fin de chaque étape, **le jeu marche**.

| Étape | Ce que tu fais | Durée |
|-------|----------------|-------|
| **Séance a** | **Les règles** | **55-60 min** |
| 1 | Mettre ton jeu à l'abri | 5 min |
| 2 | Couper le tour en deux | 30 min |
| 3 | Adapter ta règle | 20-25 min |
| **Séance b** | **L'écran, la mémoire, les hooks** | **80-90 min** |
| 4 | Réparer l'écran | 15 min |
| 5 | Sauvegarder et relire la partie | 10-15 min |
| 6 | Faire attendre le monstre | 15 min |
| 7 | Régler le rythme | 10-15 min |
| 8 | Extraire `save.js` | 5 min |
| 9 | Extraire `useMonsterTurn` | 10 min |
| 10 | Assembler `useCombat` | 15 min |

> 🧭 **Tu n'as pas fini le Chapitre 7 ?** Voici ton chemin :
>
> 1. Crée `mon-rpg` comme à l'[étape 1 de la Quête 7](../07-combat/quete-7.md#étape-1--créer-mon-rpg), avec le même `index.css`. Mais copie dans `src/` les six fichiers de [`combat-reducteur/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/07-combat/projets-exemples/combat-reducteur).
> 2. Installe Git et présente-toi à lui : [étape 4](../07-combat/quete-7.md#étape-4--git-et-github), points 1 à 4. Puis tape `git init -b main` à la racine de `mon-rpg`.
> 3. Fais les étapes 1 et 2 d'ici, comme tout le monde.
> 4. À la place de l'étape 3, supprime `src/avant.js` et `src/essai.js`, puis fais un commit.
> 5. Continue à l'étape 4. Quand le texte parle de « ta règle », passe : tu l'inventeras au début de la Phase 4.

### Séance a : les règles

Dans cette séance, tu ne touches presque pas à l'écran. Node suffit pour vérifier.

### Étape 1 : Mettre ton jeu à l'abri

Tu vas ouvrir le moteur d'un jeu qui marche. Avant, on s'assure de pouvoir revenir en arrière.

1. Dans le terminal, à la racine de `mon-rpg`, tape les commandes du Chapitre 7 :

   ```bash
   git status
   git add .
   git commit -m "Mon jeu avant le chapitre 8"
   ```

   Git répond `nothing to commit` (`rien à valider`) ? Parfait : tout était déjà enregistré.
2. Dans `src/`, fais une copie de `combatReducer.js` et nomme-la `avant.js`. À l'étape 3, elle jouera contre la nouvelle version, pour prouver que tes règles n'ont pas changé. Tu la supprimeras ensuite.

**À la fin de chaque étape**, quand le jeu marche, fais un nouveau commit avec un message qui raconte l'étape. **N'envoie rien** avec `git push` pour l'instant : un envoi publie le jeu, et il est en travaux. On enverra en Phase 4.

**Si tout casse**, voici comment revenir au dernier commit :

```bash
git restore .
```

Cette commande remet tous les fichiers **que Git connaît** dans l'état du dernier commit. Attention, tout ce que tu as écrit depuis est perdu, sans annulation possible : lis d'abord `git status`, qui liste les fichiers modifiés. Les fichiers tout neufs, que tu n'as jamais ajoutés, restent là : supprime-les à la main si tu n'en veux plus. Et si tu avais déjà tapé `git add .`, tape d'abord `git restore --staged .`, qui annule seulement cet ajout.

**Comment tester :** essaie une fois, sans risque. Efface une phrase dans `App.jsx`, enregistre, puis tape `git status` : `App.jsx` est listé comme modifié. Tape `git restore .` : la phrase est revenue.

**Si tu bloques :** étapes 4 et 5 de la Phase 4 de la [Quête 7](../07-combat/quete-7.md#étape-5--le-premier-envoi). Pas de Git sous la main ? Copie le dossier `mon-rpg` entier, sans `node_modules`.

### Étape 2 : Couper le tour en deux

Aujourd'hui, une action contient ton coup **et** la riposte. Il en faut deux. Relis « Un tour en deux temps », en section 1 du chapitre, referme-le, puis ouvre **ton** `combatReducer.js`.

**Ce que tu gardes :** tes noms, tes phrases, tes nombres, `isHeavyTurn`, le calcul des dégâts du monstre, l'ajout d'une ligne au journal, et le début de chaque `case`. **Ne déplace pas encore ta règle personnelle** : c'est l'étape 3.

**Ce qui change :**

1. **L'état de départ** gagne un champ : `guarding: false`. Il dira si le héros s'est protégé.
2. **Le premier temps** est une nouvelle petite fonction, `waitForMonster(state, story)`. Elle met `phase` à `"riposte"` et ajoute au journal ce que le héros vient de faire. Le tour n'avance pas.
3. **Le second temps** est ta petite fonction de riposte (`strikeBack` dans le cours ; la tienne a peut-être un autre nom). Elle perd son paramètre `story`, puisque la phrase du héros est déjà au journal. Son texte devient donc « Tour N : le monstre riposte (dégâts). ».
   - Si le héros tombe, rien ne change : `phase` devient `"lost"`.
   - Sinon, le tour avance **et `phase` redevient `"fight"`**.
   - Dans les deux cas, `guarding` repasse à `false`.
   - Ta règle a ajouté un `return` à elle dans cette fonction ? Il suit la même loi : **chaque `return` après lequel le combat continue** contient `phase: "fight"` et `guarding: false`. C'est la seule retouche à faire à ta règle maintenant.
4. **Les trois choix du cours** finissent maintenant par `waitForMonster`, au lieu de la riposte. Ils ne calculent plus aucun dégât du monstre, et ne lisent plus `action.monsterRoll`.
   - `"attack"` : la victoire ne bouge pas. Un monstre à terre ne fait attendre personne.
   - `"defend"` : passe `guarding` à `true`, et c'est tout.
   - `"potion"` : les refus ne bougent pas.
5. **Un nouveau `case "riposte"`** reçoit `action.monsterRoll`. Il calcule les dégâts (doublés si le tour est puissant), les divise par deux si `state.guarding` est vrai, avec `Math.ceil`, puis appelle ta fonction de riposte.
6. **La garde**, en haut : l'action `"riposte"` n'est acceptée que pendant `"riposte"`, les autres que pendant `"fight"`. `"restart"` passe toujours. Un refus renvoie `state` tel quel.

**Comment tester, sans navigateur :** recrée `src/essai.js`.

```js
// src/essai.js
import { combatReducer, initialState } from "./combatReducer.js";

// Tes personnages, avec les nombres du cours : les résultats sont les mêmes pour tout le monde.
// Ta règle joue sans bouton (une armure) ? Ajoute ici son champ au repos : `armor: 0`.
const start = {
  ...initialState,
  hero: { ...initialState.hero, health: 40, maxHealth: 40 },
  monster: { ...initialState.monster, health: 45, maxHealth: 45 },
  potions: 2,
};

function show(state) {
  console.log(
    `${state.phase} | tour ${state.turn} | héros ${state.hero.health} | monstre ${state.monster.health}`,
    `| potions ${state.potions} | protégé : ${state.guarding} | journal ${state.log.length}`,
  );
}

const attack = { type: "attack", heroRoll: 8 };
const strike = { type: "riposte", monsterRoll: 9 };

const hit = combatReducer(start, attack);
show(hit); // temps 1 : le coup du héros, seul
show(combatReducer(hit, strike)); // temps 2 : la riposte

const safe = combatReducer({ ...start, turn: 3 }, { type: "defend" });
show(safe); // protégé, au tour du coup puissant
show(combatReducer(safe, strike)); // 9, puis 18, puis 9

const hurt = { ...start, hero: { ...start.hero, health: 10 } };
show(combatReducer(combatReducer(hurt, { type: "potion" }), strike)); // 10 + 20 - 9

const weakMonster = { ...start, monster: { ...start.monster, health: 5 } };
show(combatReducer(weakMonster, attack)); // la victoire
show(combatReducer({ ...hit, hero: { ...hit.hero, health: 4 } }, strike)); // la défaite

console.log(combatReducer(hit, attack) === hit); // pas deux coups de suite
console.log(combatReducer(start, strike) === start); // pas de riposte sans coup
console.log(combatReducer(hit, { type: "restart" }) === initialState); // « Rejouer », même en attente
```

**Prédis**, puis lance `node src/essai.js` :

```
riposte | tour 1 | héros 40 | monstre 37 | potions 2 | protégé : false | journal 2
fight | tour 2 | héros 31 | monstre 37 | potions 2 | protégé : false | journal 3
riposte | tour 3 | héros 40 | monstre 45 | potions 2 | protégé : true | journal 2
fight | tour 4 | héros 31 | monstre 45 | potions 2 | protégé : false | journal 3
fight | tour 2 | héros 21 | monstre 45 | potions 1 | protégé : false | journal 3
won | tour 1 | héros 40 | monstre 0 | potions 2 | protégé : false | journal 2
lost | tour 1 | héros 0 | monstre 37 | potions 2 | protégé : false | journal 3
true
true
true
```

Tu avais changé la force de la potion ? Seule la vie de la cinquième ligne diffère alors.

Ta règle a un champ que la riposte lit, comme `poison` ou `armor` ? Ajoute-le à `start`, **actif** cette fois (`poison: 3`), et relance. Des nombres changent, c'est normal. Mais la deuxième ligne doit toujours commencer par `fight | tour 2`. Si elle commence par `riposte`, un de tes `return` a oublié `phase: "fight"`. Regarde aussi la quatrième ligne : elle doit dire `protégé : false`. Sinon, il a oublié `guarding: false`.

**Maintenant, l'écran.** Plus personne n'envoie la riposte : le jeu resterait bloqué après ton premier coup. En attendant le minuteur de l'étape 6, chaque gestionnaire l'envoie lui-même. Dans `App.jsx`, réécris ainsi ceux du cours :

```jsx
// src/App.jsx
  function handleAttack() {
    dispatch({ type: "attack", heroRoll: rollHero() });
    dispatch({ type: "riposte", monsterRoll: rollMonster() }); // provisoire, jusqu'à l'étape 6
  }
```

Fais pareil pour `handleDefend` et `handlePotion`. (Tu as des raccourcis clavier, le bonus du Chapitre 7 ? Ils doivent appeler ces gestionnaires, et non `dispatch` directement : la riposte manquerait.) React donne les deux actions au réducteur l'une après l'autre : la seconde part du résultat de la première. Il n'affiche que la fin, donc la phase `"riposte"` ne se voit pas encore. Et si le coup achève le monstre, ou si la potion est refusée ? La riposte part quand même, mais ta garde la refuse.

**Comment tester, dans le navigateur :** joue un combat entier. Il se déroule comme avant, sauf le journal : **deux lignes par tour**, avec le même numéro. Essaie aussi ta règle personnelle : elle marche encore, même si sa phrase peut manquer au journal. Joue **plusieurs tours** pendant qu'elle agit. Puis fais un commit.

**Si tu bloques :**

- *Après le premier coup, l'écran annonce la fin du combat :* ta fonction de riposte n'a pas remis `phase` à `"fight"`.
- *Le jeu se bloque seulement quand ta règle agit :* même panne, dans un `return` que ta règle a ajouté. Relis-les tous.
- *Le monstre ne frappe jamais :* la garde refuse l'action `"riposte"`, ou le gestionnaire ne l'envoie pas.
- *Autre chose :* compare avec `combat-encombre/combatReducer.js`, une fonction à la fois.

### Étape 3 : Adapter ta règle

Ta règle personnelle a été écrite pour un tour d'un seul bloc. Pose-lui **trois questions**, dans l'ordre. Elles marchent pour n'importe quelle règle, même inventée.

| Question | Si oui |
|----------|--------|
| **1. Est-ce un choix du joueur ?** A-t-elle son bouton et son `case` ? | Son `case` finit par `waitForMonster`, et ne lit plus `monsterRoll`. Son gestionnaire envoie ensuite l'action `"riposte"`, comme les autres |
| **2. Change-t-elle le coup du monstre, ou la fin du tour ?** Elle réduit les dégâts, elle agit « à chaque tour »... | Cette part va au second temps : dans `case "riposte"` ou dans ta fonction de riposte. Tout le reste (un coup du héros, un stock qui baisse) demeure dans le premier |
| **3. La riposte doit-elle se souvenir d'un choix ?** | Il faut un champ dans l'état, comme `guarding`. Demande-toi aussi **quand** il s'efface |

Une même règle peut dire « oui » plusieurs fois.

**Et ses dés ? Un dé part avec l'action du temps qui le lit.** Le dé d'une bombe est lu quand le héros la lance : il part avec l'action `"bomb"`. Imagine maintenant une esquive : on choisit « Esquiver », et c'est quand le monstre frappe qu'un dé dit si le coup te manque. Ce dé est lu au second temps, donc il part avec la riposte, à côté de `monsterRoll` :

```js
dispatch({ type: "riposte", monsterRoll: rollMonster(), dodgeRoll: rollDodge() });
```

La riposte est la même pour tous les choix : **tous** les gestionnaires envoient alors ce dé. Le réducteur l'ignore quand l'esquive n'a pas été choisie. Si l'esquive réussit, ton nouveau `return` remet lui aussi `phase` à `"fight"` et `guarding` à `false`, et avance le tour.

**Le piège :** le choix s'efface **dans tous les cas**, esquive réussie ou ratée, comme `guarding`. Écris donc `dodging: false` dans ce `return`, **et** dans les deux `return` de ta fonction de riposte. Si tu l'oublies après un échec, le héros esquivera plus tard un coup sans l'avoir demandé.

Voici le mode d'emploi des cinq idées du Chapitre 7. Lis seulement la tienne, ou la plus proche. Les nombres et les noms sont des exemples : **garde les tiens**.

#### Dernier souffle

Non aux trois questions. **Rien à déplacer.** Le bonus se calcule dans `case "attack"`, avec la vie du héros au moment du clic : c'est toujours le premier temps. Vérifie seulement que sa phrase arrive bien dans `waitForMonster`, et dans la ligne de victoire.

#### Armure

Oui à la question 2 : elle réduit le coup. Elle se calcule dans ta fonction de riposte, **après** la moitié de la défense, car les dégâts y arrivent déjà réduits. Si tu l'avais déjà écrite là, elle n'a pas bougé. Sinon, déplace-la :

```js
function strikeBack(state, damage) {
  const absorbed = Math.min(state.armor, damage); // jamais plus que le coup
  const armor = Math.max(0, state.armor - 1); // elle s'use
  const health = Math.max(0, state.hero.health - (damage - absorbed));
  // ... la suite ne change pas, sauf `armor`, à ajouter aux DEUX objets renvoyés
```

Au journal, écris les dégâts vraiment reçus, `damage - absorbed`.

#### Viser

Oui à la question 1. La préparation sert au **prochain coup du héros**, pas à la riposte :

```js
    case "focus":
      if (state.focused) return state; // déjà prêt : le tour n'est pas joué
      return waitForMonster({ ...state, focused: true }, `${state.hero.name} vise.`);
```

`case "attack"` continue à ajouter le bonus et à remettre `focused` à `false`. **Le piège :** ne l'efface pas dans la riposte, comme `guarding`. Le monstre frappe juste après ta préparation : elle serait perdue avant de servir.

#### Bombe

Oui à la question 1. Elle ressemble à l'attaque, avec un stock en plus :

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

**Le piège :** la victoire passe avant `waitForMonster`. Sinon, un monstre en morceaux préparerait encore son coup. Le gestionnaire ne lance que le dé de la bombe dans cette action.

#### Poison

Oui aux trois questions. **Empoisonner** est un choix, au premier temps :

```js
    case "poison":
      if (state.poison > 0) return state; // il agit déjà
      return waitForMonster({ ...state, poison: 3 }, `${state.hero.name} empoisonne sa lame.`);
```

**Le poison qui ronge** appartient au second temps. Il agit **au début de la riposte**, quel que soit ton choix. Donne-lui sa petite fonction, au-dessus du réducteur :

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

Puis appelle-la **avant** le coup du monstre :

```js
    case "riposte": {
      const worn = applyPoison(state);
      if (worn.phase === "won") return worn; // un monstre mort ne frappe pas

      const damage = monsterDamage(worn.turn, action.monsterRoll);
      return strikeBack(worn, worn.guarding ? Math.ceil(damage / 2) : damage);
    }
```

**Le piège :** la suite doit partir de `worn`, pas de `state`. Sinon, la riposte rend au monstre la vie que le poison vient de lui prendre. Retire aussi l'ancien calcul du poison, là où tu l'avais écrit : il agirait deux fois.

#### Vérifier : avant contre après

Ta règle a un bouton ? Dans `App.jsx`, corrige d'abord son gestionnaire comme les trois autres : l'action **sans** `monsterRoll`, puis l'action `"riposte"`. Vérifie que chaque dé est dans la bonne des deux.

Ensuite, fais jouer le même combat, avec les mêmes dés, par l'ancien réducteur et par le nouveau. Crée ce fichier :

```js
// src/compare.js
// `as` donne un autre nom à ce qu'on importe : les deux fichiers exportent les mêmes noms.
import { combatReducer as oldReducer, initialState as oldStart } from "./avant.js";
import { combatReducer, initialState } from "./combatReducer.js";

// Un combat décidé d'avance. Ajoute l'action de ta règle où tu veux, avec TOUS les dés du tour,
// comme au Chapitre 7. Par exemple : { type: "focus", monsterRoll: 7 },
// ou, une esquive ratée puis une réussie :
//   { type: "dodge", dodgeRoll: 2, monsterRoll: 7 },
//   { type: "dodge", dodgeRoll: 5, monsterRoll: 7 },
const turns = [
  { type: "attack", heroRoll: 8, monsterRoll: 7 },
  { type: "defend", monsterRoll: 9 },
  { type: "attack", heroRoll: 6, monsterRoll: 5 },
  { type: "potion", monsterRoll: 6 },
  { type: "attack", heroRoll: 10, monsterRoll: 8 },
  { type: "attack", heroRoll: 9, monsterRoll: 9 },
  { type: "attack", heroRoll: 8, monsterRoll: 5 },
  { type: "attack", heroRoll: 7, monsterRoll: 6 },
  { type: "attack", heroRoll: 9, monsterRoll: 9 },
];

// Ta règle a un champ ? Ajoute-le à la fin de ce texte, par exemple : | armure ${state.armor}
function view(state) {
  return `${state.phase} | tour ${state.turn} | héros ${state.hero.health} | monstre ${state.monster.health}`;
}

let old = oldStart;
let now = initialState;

// forEach appelle cette fonction une fois par élément du tableau, dans l'ordre.
turns.forEach((action) => {
  // La riposte lit un dé de ta règle ? Ajoute-le ici, avec une valeur qui la fait réussir :
  // const played = { dodgeRoll: 5, ...action };
  const played = { ...action };

  old = oldReducer(old, played);
  now = combatReducer(now, played);
  now = combatReducer(now, { ...played, type: "riposte" }); // la riposte reçoit les mêmes dés
  console.log(view(old) === view(now) ? "pareil" : "DIFFÉRENT", "|", action.type, "|", view(now));
});

now.log.forEach((entry) => console.log(entry.text));
```

Lance `node src/compare.js`.

**Comment tester :** chaque ligne commence par `pareil`, et le journal, dessous, raconte le combat en deux temps. Vérifie que **ta règle y a vraiment joué** : sinon, change la liste. Si la riposte lit un dé de ta règle, donne ce dé à **tous** les tours, dans `played` : en vrai, il est lancé à chaque riposte. Mets aussi un échec dans la liste, suivi d'une attaque. Un choix mal effacé donne alors `DIFFÉRENT`. Essaie aussi une liste où elle donne la victoire, si elle le peut. Enfin, joue un combat dans le navigateur avec ta règle.

Une ligne dit `DIFFÉRENT` ? Ne regarde que **la première** : les suivantes en découlent souvent. Puis demande-toi si cet écart est **voulu**. C'est possible quand ta règle a changé de moment. Deux exemples, avec le poison du mode d'emploi :

- *Au Chapitre 7, il agissait après le coup du monstre.* L'écart apparaît au tour où il achève le monstre : ton héros ne reçoit plus ce dernier coup.
- *Au Chapitre 7, il n'agissait pas le tour où on le pose.* L'écart apparaît dès ce tour : la première dose arrive un tour plus tôt. Le nombre de doses, lui, ne doit pas changer.

Si tu sais expliquer l'écart en une phrase, garde la nouvelle règle. Si tu ne sais pas, c'est une faute.

**Si tu bloques :** reprends les trois questions, et écris les réponses avec des mots avant de toucher au code. Si un nombre est faux, cherche quel temps le calcule, et s'il est calculé deux fois.

Supprime `src/avant.js`, `src/compare.js` et `src/essai.js`, puis fais un commit. **Fin de la séance a.** Ton jeu a de nouvelles règles, et presque personne ne peut le voir. C'est le but.

### Séance b : l'écran, la mémoire, les hooks

Tout ce qui suit se passe d'abord dans `App.jsx`, **sans aucun hook à toi**. Il va grossir : c'est normal, et c'est voulu. On rangera à l'étape 8, quand il y aura quelque chose à ranger.

### Étape 4 : Réparer l'écran

La riposte va bientôt durer une seconde. Ton écran croit encore que « pas `"fight"` » veut dire « combat fini ». On corrige cela **avant** de faire attendre le monstre.

1. **Les valeurs dérivées.** `isOver` devient vrai seulement pour `"won"` ou `"lost"`. Ajoute `canPlay`, vrai pendant `"fight"`. Dans `canDrink`, et dans la valeur de ton propre bouton si tu en as un, remplace `!isOver` par `canPlay`, et `isOver` par `!canPlay`.
2. **Le titre du tour** doit rester pendant l'attente : affiche-le quand le combat n'est pas fini.
3. **L'annonce de l'attente :** pendant `"riposte"`, affiche une phrase comme « Gratte-Pierre prépare sa riposte... », avec le nom de **ton** monstre lu dans l'état, et la classe `announce`.
4. **Les boutons d'action**, le tien compris : remplace chaque `disabled={...}` par `aria-disabled={...}`. « Attaquer » et « Se défendre » sont indisponibles quand `canPlay` est faux, la potion quand `canDrink` est faux.
   Ton bouton avait sa propre condition ? Seul `isOver` change. Par exemple, `disabled={isOver || poison > 0}` devient `aria-disabled={!canPlay || poison > 0}`.
   **Attention :** un bouton en `aria-disabled` reçoit encore les clics. Pour ta règle, relis ton `case` : le choix impossible renvoie-t-il bien `state` ? Le bouton ne te protège plus.
5. **« Rejouer »** devient toujours visible, sous les actions. Quand la partie sera sauvegardée, recharger ne suffira plus pour recommencer. Remplace le bloc `{isOver && ( ... )}` par :

   ```jsx
   <div className="settings">
     <button type="button" className={isOver ? "restart ready" : "restart"} onClick={handleRestart}>
       Rejouer
     </button>
   </div>
   ```

6. **Le style.** Dans `App.css`, supprime l'ancien bloc `.restart { ... }` et colle ceci à la fin. Rien à comprendre ici. Garde tout le reste, avec tes couleurs.

   ```css
   /* En attente ou impossible : en retrait et en pointillés, mais toujours atteignable au clavier */
   .actions button[aria-disabled="true"] {
     background: transparent;
     border-color: var(--label);
     border-style: dashed;
     color: var(--label);
     cursor: not-allowed;
     transform: none;
   }

   /* Sous les actions : le rythme de la riposte et « Rejouer » */
   .settings {
     display: flex;
     flex-wrap: wrap;
     align-items: center;
     gap: 0.6rem;
     margin-top: 1.25rem;
   }

   /* « Rejouer » passe en jaune quand le combat est fini : c'est la seule chose à faire */
   .restart.ready {
     border-color: var(--signal);
     color: var(--signal);
   }
   ```

**Comment tester :**

- **L'attente, sans attendre.** Dans `initialState`, écris `phase: "riposte"` à la place de `"fight"`, et recharge. Regarde, sans cliquer : le titre « Tour 1 » est là, le monstre se prépare, les boutons d'action sont en pointillés, et « Rejouer » n'est pas mis en avant. Appuie sur Tab : tu peux quand même atteindre « Attaquer ». **Remets `"fight"`** et recharge.
- Joue jusqu'au bout : les actions passent en pointillés et « Rejouer » s'allume. Clique dessus : il s'éteint.
- Cherche `disabled` dans `App.jsx` : il n'en reste aucun sans `aria-` devant.

Fais un commit.

**Si tu bloques :** section 1 du chapitre, « Ce que l'écran doit réapprendre », et le JSX de `combat-encombre/App.jsx`.

### Étape 5 : Sauvegarder et relire la partie

**D'abord, écrire.** Dans `App.jsx`, range la clé `"mon-rpg:combat"` dans une constante, au-dessus du composant. Puis, dans `App`, ajoute un effet qui écrit `state` dans le registre à chaque changement, en JSON. Choisis bien ses dépendances.

**Comment tester l'écriture :** ouvre le registre (F12, onglet **Application** ou **Stockage**), et attaque. Le texte de `mon-rpg:combat` change à chaque coup. Recharge : le combat repart de zéro. C'est normal, tu écris sans jamais relire.

**Ensuite, relire.** Au-dessus du composant, écris une fonction `loadCombat(start)`. Elle reçoit l'état de départ et renvoie celui à utiliser :

- la clé manque, ou le texte est illisible : elle renvoie `start` ;
- le texte est lisible, mais ce n'est pas un objet (`null` et les tableaux ne comptent pas) : elle renvoie `start` ;
- sinon, elle renvoie `start` **recouvert** par ce qu'elle a lu.

Donne-la à `useReducer` en **troisième argument**, sans parenthèses.

**Comment tester la lecture :** joue deux tours et recharge. Tout est resté : les vies, le tour, le journal, et le champ de ta règle. Ensuite, abîme exprès la sauvegarde. Dans la console, tape chaque ligne (à la main : le navigateur se méfie des textes collés), et recharge après chacune :

| Dans la console | Après le rechargement |
|-----------------|-----------------------|
| `localStorage.setItem("mon-rpg:combat", "tortue")` | Un combat neuf : le texte n'est pas du JSON |
| `localStorage.setItem("mon-rpg:combat", "null")` | Un combat neuf : ce n'est pas un objet |
| `localStorage.setItem("mon-rpg:combat", '{"turn":7}')` | Le tour 7, avec toutes les vies : les champs absents ont pris leur valeur de départ |

Aucune de ces lignes ne doit casser la page. Fais un commit.

> 📌 **À partir de maintenant**, quand tu changes un nom ou un nombre dans `initialState`, l'ancien reste à l'écran : c'est la sauvegarde. Clique sur « Rejouer ». Et si tu changes la **forme** de `hero` ou de `monster`, change de clé, par exemple `mon-rpg:combat-2`.

**Si tu bloques :** section 1 (« La sauvegarde ») pour le troisième argument, section 3 (« Lire n'est pas vérifier ») pour la vérification et la fusion.

### Étape 6 : Faire attendre le monstre

La partie relue peut dire `"riposte"` alors que personne n'a cliqué. C'est donc la **phase** qui doit faire frapper le monstre, pas le clic.

1. Au-dessus du composant, déclare `const RIPOSTE_DELAY = 1000;`, en millisecondes.
2. Dans `App`, ajoute un effet. Si la phase n'est pas `"riposte"`, il ne fait rien. Sinon, il programme avec `setTimeout` l'envoi de l'action `"riposte"`. Le dé du monstre est lancé **dans** le minuteur, au moment où il frappe. Si ta règle a un dé lu par la riposte, il part avec lui : recopie l'action `"riposte"` de ta ligne provisoire, avec tous ses dés.
3. Écris son nettoyage, et ses dépendances : `[phase, dispatch]`.
4. **Retire la ligne provisoire** de tous les gestionnaires, celui de ta règle compris. Chacun retrouve un seul `dispatch`.

**Comment tester :**

- Attaque : ton coup porte, l'annonce apparaît, et le monstre frappe une seconde plus tard.
- Clique dix fois très vite sur « Attaquer » : un seul coup, une seule riposte.
- Attaque, puis clique sur « Rejouer » avant la riposte, et attends : le nouveau combat reste intact.
- Défends-toi, puis recharge aussitôt : le monstre frappe une fois, et le coup est réduit de moitié.
- Clique sur « Attaquer », puis joue le reste avec la barre d'espace, sans la souris : le bouton garde le focus.

Fais un commit.

**Si tu bloques :** début de la section 5 du chapitre. *Une seule action frappe encore sans attendre ?* Sa ligne provisoire est toujours là. *Plus rien ne frappe ?* Regarde la condition de l'effet.

### Étape 7 : Régler le rythme

Le joueur choisira la vitesse du monstre. Voici le JSX du réglage, à placer dans `<div className="settings">`, **avant** « Rejouer ». Son style est déjà dans ton `App.css` :

```jsx
<label htmlFor="speed">Rythme de la riposte</label>
<select id="speed" value={speed} onChange={(event) => setSpeed(event.target.value)}>
  <option value="fast">Rapide</option>
  <option value="normal">Normal</option>
  <option value="slow">Lent</option>
</select>
```

Le reste est à toi :

1. Remplace `RIPOSTE_DELAY` par un objet de trois délais :

   ```js
   const DELAYS = { fast: 300, normal: 1000, slow: 2000 };
   ```

2. Ajoute un état `speed` avec `useState`. Dans `App`, calcule `const delay = DELAYS[speed];` et sers-t'en dans le minuteur. L'effet lit une valeur de plus : que deviennent ses dépendances ?
3. Sauvegarde `speed` sous la clé `"mon-rpg:rythme"`, avec un second effet.
4. Relis-le au départ, avec une fonction `loadSpeed()` donnée à `useState`. Elle n'accepte que les valeurs connues. Pour tout le reste, elle renvoie `"normal"`.

**Comment tester :** choisis « Lent », attaque, compte deux secondes. Recharge : « Lent » est resté. Attaque, puis passe à « Rapide » pendant l'attente : le monstre frappe presque aussitôt. Enfin, dans la console, tape `localStorage.setItem("mon-rpg:rythme", '"tortue"')` et recharge : le menu affiche « Normal », et le monstre frappe encore. Joue un combat entier, vérifie que la console est vide et que `npm run lint` ne signale rien. Fais un commit.

**Si tu bloques :** `loadSpeed` et les deux effets de `combat-encombre/App.jsx`. Ton délai ne suit pas le menu ? Le linter sait pourquoi.

Arrête-toi un instant et relis `App.jsx`, de `function App()` à `return (`. Tu peux encore tout expliquer, mais il faut tout lire. C'est exactement le constat de la section 1, et cette fois c'est **ton** code.

### Étape 8 : Extraire `save.js`

À partir d'ici, **le jeu ne doit plus changer du tout**. On déplace, on remplace, on vérifie. Un hook à la fois, un commit à la fois.

1. Crée `src/save.js`. Écris-y `readSave(key, start)` et `useSave(key, value)`, sans relire la leçon : tu les as écrites en sections 2 et 3.
2. Dans `App.jsx`, remplace tes deux effets d'écriture par deux appels à `useSave`.
3. Dans `loadCombat` et `loadSpeed`, remplace la lecture, le `try` et le `catch` par un appel à `readSave`. Garde ce qui vérifie : chacune sait, elle seule, ce qu'elle attend.

**Comment tester :** refais les trois sabotages de l'étape 5, puis celui de l'étape 7. Mêmes résultats. Dans `App.jsx`, cherche `localStorage` : il n'y en a plus. `npm run lint` ne signale rien. Commit.

**Si tu bloques :** sections 2 et 3 du chapitre. Elles montrent ces deux fonctions, et `loadSpeed` après l'extraction. `loadCombat` suit le même chemin.

### Étape 9 : Extraire `useMonsterTurn`

1. Crée `src/useMonsterTurn.js`, avec une fonction exportée : `useMonsterTurn(phase, delay, dispatch)`.
2. Déplace dedans l'effet du minuteur, sans changer son contenu, et `rollMonster` avec lui, ainsi que tout autre dé lancé dans ce minuteur. Les paramètres du hook ne changent pas. Chaque fichier importe ce dont il se sert, et plus rien d'autre.
3. Dans `App`, un seul appel remplace l'effet. Appelle-le toujours, jamais dans un `if`.

**Comment tester :** refais les cinq essais de l'étape 6. Puis retire `dispatch` des dépendances et lance `npm run lint` : il le réclame, alors qu'il ne disait rien dans `App.jsx` (essaie, si tu ne l'avais pas fait). Remets-le. Commit.

**Si tu bloques :** section 5 du chapitre, « L'extraire » et « Les dépendances exactes ».

### Étape 10 : Assembler `useCombat`

Il reste dans `App` un réducteur, un réglage, trois appels et des gestionnaires. Aucun ne parle d'affichage.

**D'abord, renomme.** Dans `App.jsx`, `handleAttack` devient `attack`, `handleDefend` devient `defend`, `handlePotion` devient `drink`, `handleRestart` devient `restart`. N'oublie pas les `onClick`.

**Tu as fait le bonus « Le clavier » du Chapitre 7 ?** Son effet appelle ces fonctions : change aussi leurs noms dedans, et dans ses dépendances. Il reste dans `App.jsx` pour l'instant, car une touche n'est pas une règle du combat. Le linter dit peut-être que ces fonctions changent à chaque rendu, et te conseille un hook que tu ne connais pas : c'est sans danger, et le message disparaît quand elles seront dans `useCombat.js`. Tu en feras un hook en Phase 4, à l'étape 7.

Pour le geste de **ta** règle, n'enlève pas simplement `handle` : `handlePoison` deviendrait `poison`, et ce nom est déjà pris par le champ que tu sors de `state`. Choisis **un verbe qu'aucun champ de l'état n'utilise**, et qui ne commence pas par `use` (ce n'est pas un hook) :

| Ta règle | Son champ | Son geste |
|----------|-----------|-----------|
| Viser | `focused` | `aim` |
| Bombe | `bombs` | `throwBomb` |
| Poison | `poison` | `poisonMonster` |
| Une esquive inventée | `dodging` | `dodge` |

Dernier souffle et Armure n'ont pas de bouton, donc pas de geste. Les types d'actions, comme `"poison"`, ne changent pas. Essaie maintenant chaque bouton : le jeu marche.

**Ensuite, déplace.** Crée `src/useCombat.js`, avec une fonction exportée `useCombat()`. Pour chaque ligne d'`App.jsx`, demande-toi : « est-ce que cela parle du combat, ou de ce qu'on en montre ? »

| Part dans `useCombat.js` | Reste dans `App.jsx` |
|--------------------------|----------------------|
| `rollHero`, et les autres dés lancés par tes gestes | `isHeavyTurn`, et ce que tes annonces utilisent |
| Les deux clés et `DELAYS` | Les cartes, le journal, `App.css` |
| `loadCombat` et `loadSpeed` | `phase`, `turn`, `hero`... sortis de `state` par destructuring |
| `useReducer`, `useState`, les deux `useSave`, `useMonsterTurn` | `isOver`, `canPlay`, `canDrink`, et la valeur de ton bouton |
| Les fonctions `attack`, `defend`, `drink`, `restart`, et la tienne | Tout le JSX |

**Enfin, relie.** La dernière ligne de `useCombat` renvoie un objet : l'état, le réglage et les gestes, celui de ta règle compris. `App` le reçoit :

```jsx
const { state, speed, setSpeed, attack, defend, drink, restart } = useCombat(); // et ton geste à toi
```

**Comment tester :** le jeu n'a pas bougé. Refais un tour de chaque bouton, recharge pendant une attente, change le rythme, va jusqu'à la fin du combat, clique sur « Rejouer ». La console est vide, et `npm run lint` ne signale rien. Commit.

**Si tu bloques :**

- *Un panneau d'erreur couvre la page, avec « Identifier `poison` has already been declared » (« ce nom est déjà pris ») :* ton geste porte le nom d'un champ de l'état. Change le nom du geste, pas celui du champ.
- *Un bouton ne fait plus rien, sans aucune erreur :* sa fonction manque dans l'objet renvoyé. `App` a reçu `undefined`, et `onClick={undefined}` ne dit rien à personne, sauf au linter : dans `useCombat.js`, il signale une fonction déclarée, mais jamais utilisée.
- *`... is not defined` dans la console :* une ligne a déménagé sans son import, ou sans sa constante.
- *« Je ne sais pas par où commencer » :* écris d'abord la ligne `return { ... }`. Tout ce qu'elle nomme doit exister au-dessus d'elle. Remonte ainsi, de nom en nom.

### Critère de fin

- Ton jeu a toujours ton univers et ta règle, et une partie survit au rechargement, même pendant une attente.
- `App.jsx` ne contient plus ni `useReducer`, ni `useState`, ni `useEffect`, ni `localStorage`, ni dé. Une seule exception : l'effet de tes raccourcis clavier, si tu avais fait ce bonus.
- `localStorage` n'apparaît que dans `save.js`, `setTimeout` que dans `useMonsterTurn.js`.
- `readSave`, `loadCombat` et `loadSpeed` n'ont pas de `use` dans leur nom, et tu sais dire pourquoi.
- Aucun bouton n'utilise `disabled`. La console est vide, et `npm run lint` ne signale rien.

Une fois fini, et seulement alors, reprends le chapitre à la [section 7](./README.md#7-assembler-avec-usecombat). Compare avec [`projets-exemples/combat-hooks/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/08-hooks/projets-exemples/combat-hooks), et fais les trois expériences.

---

## Phase 2 : ANALYZE (Analyser) — 60-75 min

Voici huit programmes où un hook se comporte mal. Chaque extrait est **complet** et n'a pas besoin de ton combat. Il contient **une** faute.

Comme au Chapitre 7, pour tester un extrait dans `mon-rpg` :

1. Crée `src/Bug1.jsx` et colle l'extrait.
2. Dans `src/main.jsx`, change **une** ligne : l'import d'`App`. Écris `./Bug1.jsx` à la place de `./App.jsx`. `StrictMode` reste en place.
3. Ouvre la console et le registre (F12), puis recharge la page.

Fais de même avec les suivants. **Recharge la page** à chaque changement d'extrait, et après chaque correction. Plusieurs extraits écrivent dans le registre, sous des clés en `bug-08:`. Ta partie, sous `mon-rpg:`, ne risque rien.

Pour chacun, **avant** de le tester :

1. **Prédis** ce qui va se passer, à l'écran, dans la console et dans le registre.
2. **Explique** pourquoi.
3. **Corrige**, puis vérifie que le symptôme a disparu.

Demande aussi son avis au linter : `npx oxlint src/Bug1.jsx` (avec le bon numéro). Note ce qu'il dit, et ce qu'il ne dit pas. Tu en auras besoin dans les questions.

### Bug 1

```jsx
import { useEffect, useState } from "react";

// 🔥 Chaque seconde, le héros récupère `amount` points de vie.
function useRest(amount, setHealth) {
  useEffect(() => {
    const timerId = setInterval(() => {
      setHealth((current) => Math.min(100, current + amount));
    }, 1000);
    return () => clearInterval(timerId);
  }, [setHealth]);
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

*(Attends quelques secondes : la vie monte d'un point à la fois. Allume le feu de camp, puis compte encore quelques secondes. Que promet l'écran ? Que fait vraiment la vie ? Cette fois, lis bien le linter.)*

### Bug 2

```jsx
import { useState } from "react";

function usePurse() {
  const [gold, setGold] = useState(100);

  function spend(price) {
    if (gold >= price) setGold(gold - price);
  }

  return { gold, spend };
}

function Header() {
  const { gold } = usePurse();

  return <p>Bourse : {gold} pièces d'or</p>;
}

function Shop() {
  const { gold, spend } = usePurse();

  return (
    <button type="button" onClick={() => spend(30)}>
      {gold >= 30 ? "Acheter une lanterne (30)" : "Plus assez d'or"}
    </button>
  );
}

export default function Bug2() {
  return (
    <section>
      <Header />
      <Shop />
    </section>
  );
}
```

*(Achète trois lanternes. Que dit la bourse ? Et pourtant, que finit par dire le bouton ? Combien y a-t-il de bourses dans ce programme ? Corrige **sans toucher** à `usePurse`.)*

### Bug 3

```jsx
import { useEffect, useState } from "react";

function useSave(key, value) {
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
}

export default function Bug3() {
  const [steps, setSteps] = useState(0);
  const [autoSave, setAutoSave] = useState(false);

  if (autoSave) {
    useSave("bug-08:pas", steps);
  }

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

*(Avance deux fois, puis active la sauvegarde. Que reste-t-il à l'écran ? Lis le premier message rouge de la console : React y dessine un petit tableau. Compte les hooks appelés avant ton clic, puis après. La sauvegarde doit rester facultative : où mettre la condition ?)*

### Bug 4

```jsx
import { useEffect, useState } from "react";

// 📜 Efface le message au bout de 3 secondes.
function useFadingMessage(message, setMessage) {
  useEffect(() => {
    if (message === "") return;
    setTimeout(() => setMessage(""), 3000);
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

*(Prends la clé et ne touche plus à rien : le message s'efface après 3 secondes, tout va bien. Recharge. Prends la clé, compte deux secondes, puis prends la corde. Combien de temps le second message reste-t-il ? Qui l'a effacé ?)*

### Bug 5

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
  const [weapon, setWeapon] = useSavedState("bug-08:choix", "épée");
  const [place, setPlace] = useSavedState("bug-08:choix", "forêt");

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

*(Prends l'arc : le lieu ne bouge pas, tout semble juste. Recharge. Où es-tu ? Ouvre le registre et compte les tiroirs. Supprime la clé `bug-08:choix`, recharge, entre dans la grotte, recharge encore : quelle est ton arme ? Après ta correction, supprime **toutes** les clés en `bug-08:`, puis recharge, et vérifie seulement ensuite : la page restée ouverte a déjà écrit la mauvaise valeur sous tes nouvelles clés.)*

### Bug 6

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
  const [count, setCount] = useState(0);
  useSave(key, count);

  useEffect(() => {
    setCount(readSave(key, 0));
  }, [key]);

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

*(Ramasse deux gemmes et regarde le registre : `bug-08:gemmes` vaut 2. Recharge, et regarde-le à nouveau. Écris dans l'ordre ce que fait le composant à son premier affichage : quelle valeur a `count`, qui écrit, qui lit ? Le remède déplace la lecture, et un effet disparaît.)*

### Bug 7

```jsx
import { useEffect, useState } from "react";

// 💾 Range l'or dans le registre.
function saveGold(gold) {
  useEffect(() => {
    localStorage.setItem("bug-08:or", JSON.stringify(gold));
  }, [gold]);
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

*(Fouille deux fois. L'écran compte bien, mais que contient le registre ? Et la console ? Compare l'endroit où `saveGold` est appelée avec ce qu'il y a dedans. Pourquoi son auteur ne s'est-il pas méfié ? Après ta correction, l'or repart de 0 au rechargement : c'est normal, ce composant ne relit jamais le registre, qui doit pourtant suivre chaque fouille.)*

### Bug 8

```jsx
import { useReducer, useState } from "react";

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
  if (phase === "riposte") {
    setTimeout(() => dispatch({ type: "riposte" }), 2000);
  }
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

*(Attaque une fois et attends deux secondes : combien de ripostes ? Recharge. Attaque, puis allume aussitôt la lanterne, qui n'a aucun rapport avec le monstre, et attends : combien, cette fois ? À quel moment `setTimeout` est-il appelé ? Corrige dans `useMonsterTurn`, pas dans le réducteur.)*

### Questions de compréhension

**Q1.** Bug 2 : un camarade propose d'écrire l'or dans le registre à chaque achat, « comme ça, les deux bourses seront d'accord ». Est-ce que l'en-tête change quand on achète ? Pourquoi ? Dans quel cas choisirais-tu le contexte plutôt que les props ?

**Q2.** Bugs 1 et 4 : les deux effets oublient quelque chose. Lequel garde une **vieille valeur** ? Lequel laisse tourner un **vieux minuteur** ? Le linter n'en a vu qu'un : pourquoi ne peut-il pas deviner l'autre ?

**Q3.** Bug 6 : un camarade échange les deux effets, pour lire avant d'écrire. Avec `npm run dev`, les gemmes disparaissent encore. Dans la version publiée, elles restent. Que fait `StrictMode` au premier affichage, et pourquoi cela suffit-il à tout perdre ? Faut-il retirer `StrictMode` ? Que règle la lecture au départ, celle de ton `loadCombat` ?

**Q4.** Bugs 3 et 7 : dans les deux cas, un hook est appelé là où il ne faut pas. Où est la règle, en une phrase ? Pour le Bug 7, il existe deux bonnes corrections : l'une garde un hook, l'autre n'en a plus. Décris-les. Laquelle préfères-tu, et pourquoi ?

**Q5.** Bug 8 : un camarade ne touche pas au hook. Il ajoute une garde dans le réducteur : `"riposte"` est refusée hors de la phase `"riposte"`. Une attaque ne donne plus qu'une riposte. Est-ce réparé ? Attaque, allume la lanterne une seconde plus tard, attends la riposte, puis attaque de nouveau aussitôt. Quand le monstre frappe-t-il ? À quoi sert la garde, et que ne peut-elle pas faire ?

**Q6.** Fais le tri. Pour chaque bug, note où se voit le premier indice : à l'écran, dans la console, dans le registre, ou chez le linter. Lesquels n'apparaissent **qu'après un rechargement** ? Lesquels dépendent du moment où tu cliques ? Écris la liste de ce que tu vérifieras désormais après avoir écrit un hook, en cinq points au plus.

> ✍️ Réponds par écrit. Les solutions sont sur la branche `solutions-ch8-phase2` (à consulter **après** avoir essayé).

**Avant de continuer :** remets `./App.jsx` dans l'import de `main.jsx` et supprime tes fichiers `Bug1.jsx` à `Bug8.jsx`. Dans le registre, supprime les clés qui commencent par `bug-08:`. Recharge : ton combat t'attend là où tu l'avais laissé, la console est vide, et `npm run lint` ne signale rien.

---

## Phase 3 : EVALUATE (Évaluer) — 45-60 min

Tu sais écrire un hook. Il reste à savoir quand **ne pas** en écrire. Garde sous les yeux les questions de la section [« Quand ne pas écrire de hook »](./README.md#6-quand-ne-pas-écrire-de-hook), et pose-les dans l'ordre.

### Partie A : deux besoins, deux façons

Chaque écran est écrit deux fois. Les deux versions d'un même écran font exactement la même chose. Pour les voir tourner, sers-toi de ton **projet d'essai**, pas de `mon-rpg` : remplace tout le contenu de `src/App.jsx` par une version, recharge, essaie-la, puis passe à la suivante.

**D'abord, le style.** Les jauges de l'écran 1 sont dessinées par le CSS du cours. Dans ton projet d'essai, remplace `src/index.css` par [celui du Chapitre 2](../02-react-vania/code-demo/index.css). Sinon, tu ne verras que les textes : les barres n'ont ni hauteur, ni couleur.

**Écran 1 : les jauges.** L'endurance et la magie, sous forme de barres.

*Version A :*

```jsx
import { useState } from "react";

function useBar(value, max) {
  const percent = Math.round((value / max) * 100);
  const label = percent < 25 ? "presque vide" : `${percent} %`;

  return { percent, label };
}

export default function Bars() {
  const [stamina, setStamina] = useState(40);
  const [mana, setMana] = useState(15);
  const staminaBar = useBar(stamina, 40);
  const manaBar = useBar(mana, 20);

  return (
    <section>
      <p>Endurance : {staminaBar.label}</p>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${staminaBar.percent}%` }} />
      </div>
      <p>Magie : {manaBar.label}</p>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${manaBar.percent}%` }} />
      </div>
      <button type="button" onClick={() => setStamina(Math.max(0, stamina - 10))}>
        Courir
      </button>
      <button type="button" onClick={() => setMana(Math.max(0, mana - 5))}>
        Lancer un sort
      </button>
    </section>
  );
}
```

*Version B :*

```jsx
import { useState } from "react";

function Bar({ name, value, max }) {
  const percent = Math.round((value / max) * 100);

  return (
    <>
      <p>
        {name} : {percent < 25 ? "presque vide" : `${percent} %`}
      </p>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${percent}%` }} />
      </div>
    </>
  );
}

export default function Bars() {
  const [stamina, setStamina] = useState(40);
  const [mana, setMana] = useState(15);

  return (
    <section>
      <Bar name="Endurance" value={stamina} max={40} />
      <Bar name="Magie" value={mana} max={20} />
      <button type="button" onClick={() => setStamina(Math.max(0, stamina - 10))}>
        Courir
      </button>
      <button type="button" onClick={() => setMana(Math.max(0, mana - 5))}>
        Lancer un sort
      </button>
    </section>
  );
}
```

**Écran 2 : la tour du corbeau.** Sans connexion, le titre change et le bouton se bloque.

*Version C :*

```jsx
import { useEffect, useState } from "react";

function Banner() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    function handleChange() {
      setIsOnline(navigator.onLine);
    }
    window.addEventListener("online", handleChange);
    window.addEventListener("offline", handleChange);
    return () => {
      window.removeEventListener("online", handleChange);
      window.removeEventListener("offline", handleChange);
    };
  }, []);

  return <h2>{isOnline ? "Les routes sont ouvertes" : "La tour est coupée du monde"}</h2>;
}

function RavenButton() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    function handleChange() {
      setIsOnline(navigator.onLine);
    }
    window.addEventListener("online", handleChange);
    window.addEventListener("offline", handleChange);
    return () => {
      window.removeEventListener("online", handleChange);
      window.removeEventListener("offline", handleChange);
    };
  }, []);

  return (
    <button type="button" disabled={!isOnline}>
      Envoyer un corbeau
    </button>
  );
}

export default function Tower() {
  return (
    <section>
      <Banner />
      <RavenButton />
    </section>
  );
}
```

*Version D :*

```jsx
import { useEffect, useState } from "react";

function useOnline() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    function handleChange() {
      setIsOnline(navigator.onLine);
    }
    window.addEventListener("online", handleChange);
    window.addEventListener("offline", handleChange);
    return () => {
      window.removeEventListener("online", handleChange);
      window.removeEventListener("offline", handleChange);
    };
  }, []);

  return isOnline;
}

function Banner() {
  const isOnline = useOnline();

  return <h2>{isOnline ? "Les routes sont ouvertes" : "La tour est coupée du monde"}</h2>;
}

function RavenButton() {
  const isOnline = useOnline();

  return (
    <button type="button" disabled={!isOnline}>
      Envoyer un corbeau
    </button>
  );
}

export default function Tower() {
  return (
    <section>
      <Banner />
      <RavenButton />
    </section>
  );
}
```

(`navigator.onLine` dit si le navigateur se croit connecté. Il prévient des changements avec les événements `"online"` et `"offline"`, qu'on écoute sur `window`, comme `keydown` au Chapitre 6. Pour essayer sans débrancher ta box : F12, onglet **Réseau** (**Network**), ouvre le menu qui règle la vitesse et choisis **Hors connexion** (**Offline**). Le bouton n'envoie rien : seul son état nous intéresse. Remets la connexion à la fin.)

Note chaque version de **1 à 5** pour chaque critère (5 = le mieux), puis justifie en une phrase. Compare A avec B, et C avec D.

Pour le troisième critère, imagine une vraie demande. Écran 1 : ajouter une troisième jauge, la faim. Écran 2 : un troisième composant, la carte du royaume, doit aussi réagir à la connexion. Compte ce qu'il faut écrire.

| Critère (5 = le mieux) | Jauges A | Jauges B | Tour C | Tour D |
|------------------------|---|---|---|---|
| Le code est court pour ce qu'il fait | | | | |
| Rien n'est écrit deux fois, ni calcul, ni effet, ni JSX | | | | |
| La nouvelle demande touche peu d'endroits | | | | |
| On risque peu d'oublier un morceau (un nettoyage, une largeur) | | | | |
| Un camarade comprend vite ce que le composant affiche | | | | |
| Les noms disent la vérité sur ce qu'ils contiennent | | | | |
| **Total** | | | | |

Puis réponds :

1. Quelle version gardes-tu pour chaque écran ? Le total est-il d'accord avec toi ?
2. Dans la version A, `useBar` s'appelle comme un hook. En est-ce un ? Regarde à l'intérieur. Le linter dit-il quelque chose ? Après son extraction, qu'est-ce qui est **encore** écrit deux fois ?
3. Version D : `useOnline` est appelé deux fois, il y a donc deux états. Dans le Bug 2, les deux bourses se contredisaient. Ces deux états-là le peuvent-ils aussi ? Cherche d'où vient leur valeur.
4. Un camarade propose un composant `<Connection />`, qui affiche l'état de la connexion, comme `Bar` pour les jauges. Pourquoi ne suffit-il pas au bouton ? Que faudrait-il changer à l'écran pour qu'il ait raison ?

### Partie B : hook, composant, contexte, simple fonction, ou rien ?

Tranche chaque cas et justifie en une phrase. « Rien » est une réponse possible : une ligne qui reste dans le composant, ou un état simplement remonté dans le parent.

| Situation | Ton choix | Pourquoi ? |
|-----------|-----------|------------|
| Un portrait rond avec un nom et un niveau, affiché sur quatre écrans | | |
| Transformer 125 secondes en « 2 min 05 », sur deux écrans | | |
| Savoir si la fenêtre est assez large pour deux colonnes, en écoutant `resize`, dans trois composants qui affichent des choses différentes | | |
| La langue du jeu, choisie une fois et lue par vingt composants | | |
| Un champ de recherche : un seul `useState`, dans un seul composant | | |
| « Nouveau record » quand le score dépasse le meilleur score, affiché à un seul endroit | | |
| L'or du héros, lu par l'en-tête et modifié par la boutique, deux enfants directs d'`App` | | |
| Trois brouillons de texte, chacun relu au départ et sauvegardé à chaque frappe | | |
| Mélanger les cartes d'un paquet, au début de la partie et quand la pioche est vide, dans deux fichiers | | |
| Un bouton avec une icône, un texte et une couleur, utilisé partout | | |
| Un effet de trois lignes, avec son nettoyage, utilisé une seule fois dans un composant de vingt lignes | | |

### Partie C : le code d'un camarade

Un camarade a terminé sa Phase 1. Pour chaque choix, décide : **garder**, ou **changer** (en quoi ?). Justifie. Les deux premiers sont obligatoires :

| Ce qu'il a écrit | Garder ou changer ? | Pourquoi ? |
|------------------|---------------------|------------|
| `useGame()` : le combat, la musique, la couleur du thème et le titre de l'onglet, dans un seul hook de 150 lignes | | |
| `useMonsterTurn`, appelé à un seul endroit de son jeu | | |

**Si tu as le temps**, continue avec ces quatre-là :

| Ce qu'il a écrit | Garder ou changer ? | Pourquoi ? |
|------------------|---------------------|------------|
| `useDamage(turn, roll)`, qui renvoie `isHeavyTurn(turn) ? roll * 2 : roll` | | |
| `useCombat()` appelé dans `App`, puis une seconde fois dans le journal, « pour lire `log` sans props » | | |
| Un contexte pour donner `hero` à `FighterCard`, enfant direct d'`App` | | |
| `useSave(key, value)`, appelé par trois composants, chacun avec sa clé | | |

### Débat

1. « Je mets toute ma logique dans des hooks, et mes composants ne font que dix lignes. » Que gagne ce camarade ? Que paient ceux qui lisent son code ?
2. *(Si tu as le temps.)* Ton `useCombat` n'est appelé qu'une fois, et `App.jsx` marchait sans lui. Défends-le en deux phrases. Puis défends l'avis contraire, en deux phrases aussi.
3. Reprends le dernier cas de la Partie B. Qu'est-ce qui te ferait changer d'avis ? Décris une **raison**, pas un nombre de lignes.

**Il n'y a pas de réponse unique** pour les notes de la Partie A, ni pour le dernier cas de la Partie B. Pour les autres cas, une réponse est nettement meilleure que les autres. Sauras-tu la défendre ?

---

## Phase 4 : CREATE libre (Défi) — 120-135 min

Ton jeu a un combat. Il lui faut une **aventure** : plusieurs adversaires, de plus en plus forts, et une vraie fin. Ensuite, tu écriras un hook que personne ne t'a dicté, et tu publieras la nouvelle version.

| Étape | Ce que tu fais | Durée |
|-------|----------------|-------|
| **Séance a** | **L'aventure** | **75-80 min** |
| 1 | Mettre de côté deux vieilles parties | 5 min |
| 2 | Ranger les adversaires dans un tableau | 10 min |
| 3 | Passer au suivant | 20 min |
| 4 | Montrer l'aventure | 15 min |
| 5 | Mesurer et régler | 15-20 min |
| 6 | Ouvrir une vieille partie | 10 min |
| **Séance b** | **Ton hook, et la mise en ligne** | **45-55 min** |
| 7 | Écrire un hook à toi | 30-35 min |
| 8 | Mettre à jour le README et publier | 10 min |
| 9 | Répondre aux questions de relecture | 5-10 min |

Tu travailles dans `mon-rpg`. Comme en Phase 1, le jeu marche à la fin de chaque étape. Les étapes 2 à 8 finissent chacune par un commit. La première ne change aucun fichier : il n'y a rien à enregistrer. N'envoie rien avant l'étape 8.

> 🧭 **Tu es parti de `combat-reducteur` ?** Commence par ce qui te manque. Compte une heure de plus.
>
> 1. Choisis ton univers et ta règle, avec les [étapes 1 et 2 de la Phase 4 de la Quête 7](../07-combat/quete-7.md#étape-1--ton-univers).
> 2. Leurs conseils de code datent du tour d'un seul bloc. Pour écrire ta règle, suis les trois questions de l'[étape 3 d'ici](#étape-3--adapter-ta-règle) : son `case` finit par `waitForMonster`, pas par la riposte.
> 3. Son geste, dans `useCombat.js`, envoie **seulement** son action : `useMonsterTurn` envoie déjà la riposte. Un dé lu par la riposte va donc dans `useMonsterTurn.js`.
> 4. Saute la comparaison avant / après : tu n'as pas d'ancienne version de ta règle.
> 5. Fais un commit, puis commence l'étape 1. La mise en ligne attendra l'étape 8.

### Séance a : l'aventure

### Étape 1 : Mettre de côté deux vieilles parties

Tu vas changer la forme de l'état. Les parties enregistrées **avant** ce changement n'auront pas le nouveau champ. Gardes-en deux vraies, pour voir plus tard ce qu'elles deviennent.

1. Ouvre le jeu, joue deux tours, puis attends que ce soit à toi. Dans la console, tape :

   ```js
   localStorage.setItem("vieille:cours", localStorage.getItem("mon-rpg:combat"))
   ```

2. Continue jusqu'à une **victoire** (« Rejouer » si tu perds). Puis tape :

   ```js
   localStorage.setItem("vieille:victoire", localStorage.getItem("mon-rpg:combat"))
   ```

**Comment tester :** dans le registre, les deux tiroirs `vieille:` existent. Le second contient `"phase":"won"`.

**Si tu bloques :** un tiroir contient `null` ? Le nom de la clé est mal tapé, ou ton jeu a une autre clé que `mon-rpg:combat`.

### Étape 2 : Ranger les adversaires dans un tableau

**Invente** au moins deux adversaires de plus. Comme au Chapitre 7, ils sont à toi : ni film, ni roman, ni jeu existant. Puis crée leur fichier. Le premier est **ton monstre actuel**, avec ses nombres actuels. Par exemple :

```js
// src/opponents.js
// 👹 Les adversaires, dans l'ordre où on les rencontre. `strength` s'ajoute au dé du monstre.
export const opponents = [
  { emoji: "🥀", name: "Ronce-Mère", health: 50, strength: 0 },
  { emoji: "🐌", name: "Traîne-Rouille", health: 28, strength: 1 },
  { emoji: "🪲", name: "Dame Carapace", health: 32, strength: 2 },
];
```

Laisse `strength: 0` au premier : ainsi, ton combat d'aujourd'hui ne change pas.

Dans `combatReducer.js` :

1. Importe `opponents`, avec `.js` à la fin du chemin : Node en a besoin.
2. Écris une petite fonction `createMonster(stage)`. Elle lit `opponents[stage]` et renvoie l'objet `monster` que ton jeu connaît déjà : `emoji`, `name`, `health`, et `maxHealth`, égal à `health`. Déclare-la avec `function`.
3. Dans `initialState`, ajoute `stage: 0`, et remplace ton monstre par `monster: createMonster(0)`. `stage` est le rang de l'adversaire, et commence à 0, comme les tableaux.
4. Ajoute la force à la riposte. Tout en haut de `case "riposte"` :

   ```js
      const monsterRoll = action.monsterRoll + opponents[state.stage].strength;
   ```

   Puis, dans tout ce `case`, remplace les **autres** `action.monsterRoll` par `monsterRoll`. Le coup puissant double donc aussi la force. Les dés de ta règle, comme `dodgeRoll`, ne bougent pas.

**Pourquoi lire la force dans le tableau, et pas dans `state.monster` ?** Parce que `state` est sauvegardé. Une force rangée là resterait celle du jour de la sauvegarde, même après tes réglages. L'état retient **où on en est** : l'étape, et la vie qui reste. Le tableau dit **qui** est là.

**Comment tester :** clique sur « Rejouer », puis joue un combat. Rien n'a changé. Écris ensuite `strength: 20` pour le premier, enregistre et attaque : la riposte fait très mal. Remets 0. Enfin, cherche `action.monsterRoll` dans le fichier : il n'en reste qu'un. Fais un commit.

**Si tu bloques :**

- *`Cannot access 'createMonster' before initialization` :* tu l'as écrite avec `const` sous `initialState`. Utilise `function`, ou remonte-la.
- *`NaN` dans la vie :* `strength` manque dans une ligne du tableau, ou son nom est mal écrit.

### Étape 3 : Passer au suivant

« Adversaire suivant » est une nouvelle action, `{ type: "next" }`. Elle n'est permise qu'**après une victoire**, et jamais après le dernier adversaire.

**1. La garde.** Aujourd'hui, elle refuse tout après une victoire, sauf `"restart"`. Elle arrêterait donc `"next"` avant ton `case`. Chaque action doit avoir sa phase. Si ta garde ressemble à celle du cours, une seule ligne change, celle de `expectedPhase`. Remplace-la par :

```js
  let expectedPhase = "fight";
  if (action.type === "riposte") expectedPhase = "riposte";
  if (action.type === "next") expectedPhase = "won";
```

La ligne suivante, celle qui renvoie `state`, reste la même. Tu avais écrit ta garde autrement ? Garde ta forme, mais vérifie ces trois paires : `"riposte"` pendant `"riposte"`, `"next"` pendant `"won"`, tout le reste pendant `"fight"`. `"restart"` passe toujours.

**2. Le dernier.** La règle et l'écran vont poser la même question : « est-ce le dernier ? » Comme `isHeavyTurn`, écris-la une fois, dans une fonction exportée, `isLastStage(stage)`. Ne compare pas avec `2` : sers-toi de `opponents.length`.

**3. Ce que le héros garde.** C'est **ta** décision. Prends une feuille, et passe en revue **chaque** champ d'`initialState`. Demande-toi à qui il appartient :

| À qui est ce champ ? | Exemples | Au combat suivant |
|----------------------|----------|-------------------|
| Au combat | `phase`, `turn`, `stage`, `monster` | Nouveau : `"fight"`, 1, l'étape d'après, son monstre |
| À un geste ou au monstre d'avant | `guarding`, `focused`, une esquive choisie, le `poison` du vaincu | Sa valeur de départ, par exemple `initialState.poison` |
| Au héros | la vie, `potions`, `armor`, `bombs` | À toi : il garde tout, ou il en récupère une partie |
| Au récit | `log` | Il continue, avec une ligne qui annonce l'arrivant |

Trois pièges, selon ta règle :

- **Le poison oublié.** `...state` recopie tout. Sans ligne à lui, `poison` passe au suivant, qui arrive déjà malade.
- **« Une fois par combat ».** C'est ce que promet ta bombe ? Alors son stock revient à chaque combat. Sinon, change ta phrase : « une fois par aventure ».
- **Un champ qui retient un numéro de tour.** `turn` repart de 1, donc ce numéro ne veut plus rien dire. Remets-le au départ.

**4. Le `case "next"`.** Il renvoie `state` si c'est le dernier. Sinon, il renvoie le nouvel état, décidé sur ta feuille. Pour commencer, rends 20 points de vie, sans dépasser le maximum, et une potion. Range ces nombres dans des constantes : tu les règleras à l'étape 5.

**Comment tester, sans navigateur :** recrée `src/essai.js`.

```js
// src/essai.js
import { combatReducer, initialState } from "./combatReducer.js";
import { opponents } from "./opponents.js";

const next = { type: "next" };

// Une victoire contre le premier, au tour 6, avec un héros blessé.
// Ajoute ici les champs de ta règle, avec une valeur DIFFÉRENTE de celle du départ :
// `poison: 2`, `armor: 1`, `bombs: 0`...
const won = {
  ...initialState,
  phase: "won",
  turn: 6,
  guarding: true,
  hero: { ...initialState.hero, health: 7 },
};
const after = combatReducer(won, next);

console.log(after); // lis chaque champ : est-ce ce que tu as décidé ?

// Refusé dans ces trois phases, et après le dernier. Puis « Rejouer ». Cinq fois true.
["fight", "riposte", "lost"].forEach((phase) => {
  const state = { ...won, phase };
  console.log(combatReducer(state, next) === state);
});
const end = { ...won, stage: opponents.length - 1 };
console.log(combatReducer(end, next) === end);
console.log(combatReducer(after, { type: "restart" }) === initialState);

// Le même dé contre chacun : la vie qui reste au héros.
opponents.forEach((opponent, stage) => {
  const waiting = { ...initialState, phase: "riposte", stage };
  console.log(opponent.name, combatReducer(waiting, { type: "riposte", monsterRoll: 5 }).hero.health);
});
```

**Pourquoi une valeur différente ?** Tu as décidé de rendre la bombe à chaque combat, et tu as oublié la ligne. Avec `bombs: 1`, la valeur de départ, tu lirais 1 et tout semblerait juste. Avec `bombs: 0`, tu lis 0 : l'oubli se voit. C'est aussi pour cela que cette victoire arrive au tour 6, et pas au tour 1.

**Prédis** l'état affiché, champ par champ, puis lance `node src/essai.js`. Tu dois lire ensuite cinq `true`, et une vie qui baisse quand la force monte (une armure peut cacher une petite différence). Dans le navigateur, rien n'a encore changé : personne n'envoie `"next"`. Supprime `src/essai.js`, puis fais un commit.

**Si tu bloques :**

- *L'état affiché est toujours en `"won"` :* la garde refuse encore `"next"`, ou ton `case` se croit au dernier adversaire.
- *`Cannot read properties of undefined` :* tu as dépassé la fin du tableau. Le refus du dernier doit venir **avant** `createMonster`.

### Étape 4 : Montrer l'aventure

Tu connais le chemin : un geste dans `useCombat`, des valeurs dérivées et du JSX dans `App`.

1. **`useCombat.js`** : écris `nextOpponent()`, qui envoie l'action, et ajoute-la à l'objet renvoyé.
2. **`App.jsx`, les valeurs.** Une victoire n'est plus toujours la fin. Il te faut deux valeurs dérivées : `isFinished`, vrai après une victoire contre le dernier, et `canGoOn`, vrai après une victoire contre un autre. Calcule-les avec `phase` et `isLastStage(stage)`. `isOver`, lui, ne change pas : il dit que **ce combat** est fini.
3. **`App.jsx`, l'écran :**
   - « Adversaire 2 sur 3 », calculé avec `stage` et `opponents.length`. Attention, le joueur compte à partir de 1.
   - Un titre et une annonce pour une victoire d'étape, d'autres pour la **fin de l'aventure**. Ton ancienne phrase de victoire convient sans doute à la fin.
   - Un bouton « Adversaire suivant », le dernier de `<div className="actions">`. Il est **toujours là**, avec `aria-disabled={!canGoOn}`. S'il apparaissait puis disparaissait, le joueur au clavier perdrait sa place après chaque victoire.
   - « Rejouer » n'est mis en avant qu'après une défaite ou à la fin de l'aventure. Avec `isOver`, il brillerait après chaque victoire, et inviterait à tout effacer.
4. **Tes phrases.** Relis celles du journal. « Se dessèche » va bien à une ronce, moins à un escargot. Choisis des mots qui vont à tous, ou ajoute une colonne au tableau.

**Comment tester :** pour aller vite, mets la vie de chaque adversaire à 5 dans le tableau, puis « Rejouer ».

- Gagne : « Adversaire suivant » s'allume, « Rejouer » non. **Recharge** : la victoire est toujours là.
- Double-clique sur « Adversaire suivant » : tu avances d'**un** adversaire.
- **Avant** de passer au deuxième adversaire, remets-lui sa vraie vie dans le tableau : elle n'est lue qu'à son arrivée. (Trop tard ? « Rejouer », et recommence.) Attaque-le, puis recharge pendant l'attente : la riposte arrive une fois, et tu es toujours au deuxième.
- Bats le dernier : la fin s'affiche, « Adversaire suivant » reste en pointillés. « Rejouer » ramène au premier, avec tout au départ, ta règle comprise.

Remets les vraies vies, clique sur « Rejouer », et fais un commit.

**Si tu bloques :** le bouton ne fait rien, sans aucune erreur ? Vérifie le type `"next"`, lettre par lettre. Après une victoire, la garde refuse un type inconnu **sans rien dire** : l'erreur « Action inconnue » n'arrive que pendant `"fight"`. Vérifie aussi que `nextOpponent` est dans l'objet renvoyé.

### Étape 5 : Mesurer et régler

Ton aventure est-elle jouable ? Ne devine pas : fais jouer l'ordinateur. Ton réducteur n'a besoin ni de React, ni du navigateur. C'est le moment d'en profiter.

1. À la racine de `mon-rpg`, **à côté** de `src`, crée un dossier `simulation`. Copie dedans [`simulation/combats.js`](./simulation/combats.js).
2. Lis-le. Il joue 10 000 aventures entières, avec deux joueurs : un pressé, qui attaque toujours, et un prudent, qui boit et se protège à temps. Les endroits à adapter sont marqués ✏️ : tes dés, et le geste de ta règle. (Tu avais écrit « Mille combats » en bonus au Chapitre 7 ? Ce script le remplace, supprime l'ancien. Sa boucle `while (state.phase === "fight")` s'arrête maintenant après un seul coup, puisque la phase devient `"riposte"`.)
3. Lance-le, à la racine de `mon-rpg` :

   ```bash
   node simulation/combats.js
   ```

Il affiche, pour chaque joueur, la part des aventures menées au bout, puis qui l'a battu.

**L'objectif, pour le jeu fini, ta règle comprise :** le pressé réussit **moins d'une fois sur dix**, et le prudent **entre 60 et 80 %** du temps. Au-dessous, gagner est presque impossible. Au-dessus, il n'y a plus de suspense.

Vas-y en deux temps.

**1. Sans ta règle.** Lance le script sans lui ajouter ton geste. La première mesure sera sans doute terrible. C'est normal : un héros réglé pour **un** combat en affronte trois. Voici les réglages, du plus doux au plus fort :

- la vie que le héros récupère entre deux combats ;
- la vie des adversaires, dans le tableau (elle peut être plus basse que celle de ton ancien monstre) ;
- leur force : chaque point compte à **chaque** riposte, et double au coup puissant ;
- les potions gagnées.

Change **un** nombre à la fois, relance, et note le résultat. Arrête-toi quand le prudent réussit **environ une fois sur deux** : ta règle doit encore l'aider.

**2. Avec ta règle.** Ajoute son geste au prudent, et relance. S'il dépasse 80 %, affaiblis ta règle (moins de dégâts, un stock plus rare) ou renforce les adversaires, jusqu'à revenir entre 60 et 80 %. S'il réussit moins qu'avant, ta règle est trop faible, ou ta stratégie la joue au mauvais moment : viser un adversaire presque à terre, par exemple, gaspille un tour.

**Ta règle n'a pas de geste** (Armure, Dernier souffle) ? Le script la joue déjà, sans rien ajouter. Pour la mesure 1, éteins-la : `armor: 0` dans `initialState`, ou un bonus de 0. Pour la mesure 2, rallume-la.

Voici un exemple, avec la règle « Viser », les trois adversaires de l'étape 2, 20 points de vie et une potion après chaque victoire :

| Vie des trois adversaires | Le pressé | Le prudent, sans la règle | Le prudent, avec la règle |
|---------------------------|-----------|---------------------------|---------------------------|
| 50, 28, 32 : le premier comme au Chapitre 7 | 0 % | environ 12 % | environ 38 % |
| 24, 28, 32 | environ 4 % | environ 75 % | environ 92 % : trop facile |
| 24, 28, 36 | environ 1 % | environ 50 % | environ 71 % : réglé |

La deuxième ligne semblait parfaite, **sans** la règle. Les règles n'ont pas toutes le même poids : sur cette même deuxième ligne, une bombe rendue à chaque combat fait gagner à tous les coups. Donnée une seule fois pour toute l'aventure, avec les adversaires de la troisième ligne, elle redescend vers 76 %.

**Comment tester :** relance deux fois le script : les résultats diffèrent d'un point environ, c'est le hasard. Puis joue une aventure entière dans le navigateur, après « Rejouer ». Le dernier adversaire doit te faire peur. Fais un commit, avec tes mesures dans le message.

**Si tu bloques :**

- *`Cannot find module` :* le dossier n'est pas à côté de `src`, ou un import de ton code a oublié `.js`.
- *`does not provide an export named 'isLastStage'` :* il manque `export`, ou ta fonction a un autre nom.
- *`Action refusée` :* ta stratégie joue un geste impossible, comme viser deux fois. Ajoute la même condition que dans ton `case`.
- *Les nombres ne bougent pas quand ta règle joue :* son dé manque dans la fonction `riposte()` du script.

### Étape 6 : Ouvrir une vieille partie

Qui possède une sauvegarde sans `stage` ? Toi, dans ce navigateur. Tes visiteurs aussi, si tu as publié le jeu après la Phase 1. Et la question reviendra à chaque nouveau champ, une fois le jeu en ligne.

**Regarde d'abord, ne change rien.** Pour chaque ligne, prédis, tape la commande dans la console, puis recharge :

| Dans la console | Ce que tu dois voir |
|-----------------|---------------------|
| `localStorage.setItem("mon-rpg:combat", localStorage.getItem("vieille:cours"))` | Le combat reprend contre ton **ancien** monstre, avec son ancienne vie. La fusion a ajouté `stage: 0` |
| `localStorage.setItem("mon-rpg:combat", localStorage.getItem("vieille:victoire"))` | La victoire, et « Adversaire suivant » marche |
| `localStorage.setItem("mon-rpg:combat", '{"stage":99}')` | « Adversaire 100 ». Attaque et attends la riposte : **page vide**. Recharge, attends encore : toujours vide |

Les deux premières survivent, grâce à la fusion `{ ...start, ...saved }`. La première est un peu fausse : elle mélange un monstre d'hier et un tableau d'aujourd'hui. La troisième est grave. Le tableau n'a pas de rang 99, et la partie cassée est **sauvegardée** : recharger ne répare rien. Personne ne tapera cette ligne, mais le jour où tu retireras un adversaire du tableau, les joueurs arrivés jusqu'à lui seront dans ce cas.

**Ensuite, décide**, dans `loadCombat`. La question à poser est : `opponents[...] === undefined`, « ce rang existe-t-il ? » Si la réponse est non, renvoie `start`. **D'abord l'objet, ensuite l'étape** : garde en premier ton test qui refuse `null` et les tableaux, car `null` n'a pas de `stage`. Reste à choisir où la poser :

- **Avant la fusion**, sur `saved.stage` : une vieille partie n'a pas d'étape, donc elle est refusée, comme l'étape 99. Le joueur recommence une aventure propre, mais perd son combat.
- **Après la fusion**, sur l'objet fusionné : une vieille partie vaut l'étape 0, donc elle continue. Seule l'étape 99 est refusée. Le joueur garde son combat, avec un monstre d'hier.

Les deux se défendent. Écris ton choix et sa raison dans un commentaire.

**Comment tester :** refais les trois lignes du tableau. La troisième donne un jeu neuf. Les deux autres font ce que **tu** as décidé. Refais aussi les trois sabotages de l'[étape 5 de la Phase 1](#étape-5--sauvegarder-et-relire-la-partie). Si tu as choisi « avant », `{"turn":7}` donne maintenant un jeu neuf : il n'a pas d'étape. Enfin, avance au deuxième adversaire et recharge : tu y es toujours. Supprime les deux tiroirs `vieille:`, puis fais un commit.

**Si tu bloques :** *tout recommence à chaque rechargement ?* Ton test refuse aussi les bonnes parties. Affiche `saved` avec `console.log`, et lis son `stage`. *`opponents is not defined` ?* `useCombat.js` doit l'importer aussi. *`Cannot read properties of null (reading 'stage')`, et une page vide ?* Tu cherches l'étape avant d'avoir vérifié que c'est un objet.

> 📌 Plus tard, tu changeras peut-être l'**ordre** des adversaires. Le rang existe toujours, mais désigne quelqu'un d'autre, et aucun test ne le voit. Dans ce cas, change de clé, comme en Phase 1.

**Fin de la séance a.** Ton héros traverse une aventure entière, mesurée, et même une vieille partie ne casse plus la page. Tout est dans tes commits : tu peux t'arrêter là.

### Séance b : ton hook, et la mise en ligne

### Étape 7 : Écrire un hook à toi

Jusqu'ici, tous tes hooks étaient prévus par le cours. Celui-ci vient de toi. Il est **obligatoire**, et il doit servir à quelque chose que le joueur **voit**.

**Ses règles :**

1. Il a son fichier, `src/use....js`, et il appelle au moins un hook. Tu n'utilises que les hooks que tu connais déjà, et ceux que tu as écrits.
2. Ce n'est pas un hook déjà écrit dans ce cours, et il ne contient aucune règle du combat.
3. Ses dépendances sont exactes, son nettoyage est là s'il branche quelque chose, et `npm run lint` ne signale rien.

Pars d'une de ces idées, ou de la tienne :

| Idée | Ce que le joueur voit | Ce que le hook reçoit et renvoie |
|------|-----------------------|----------------------------------|
| **Raccourcis clavier** | A attaque, D défend, et les touches sont écrites à l'écran | Reçoit un objet : une touche, un geste. Ne renvoie rien |
| **L'onglet qui appelle** | Il regarde un autre onglet, et c'est à lui de jouer : le titre de l'onglet le dit | Ne reçoit rien. Renvoie vrai si l'onglet est caché |
| **Meilleur score** | « Record : 17 », la vie qui restait à la fin de sa meilleure aventure | Reçoit le score. Renvoie le record, et un geste pour le garder |
| **Ton idée** | À toi | Cherche ce qui change, et ce qui manque à `App` |

#### Les pièges des raccourcis

Tu avais fait ce bonus au Chapitre 7 ? Ton effet attend dans `App.jsx` : extrais-le, comme `useSave` en Phase 1. Puis provoque les pièges ci-dessous, car il les a sans doute.

Appelle-le dans `App` : `useShortcuts({ a: attack, d: defend })`. L'écouteur `keydown` se branche sur `window`, comme au [Chapitre 6](../06-effets/README.md), et `event.key` donne la touche. La première version marche tout de suite, et cache quatre surprises. **Provoque chacune avant de la corriger :**

- **La touche maintenue.** Rythme « Rapide », garde A enfoncée : le combat se joue tout seul. Le clavier répète la touche, et `event.repeat` vaut alors `true`.
- **Le menu du rythme.** Clique dessus, referme-le, puis tape D : ton héros se défend. Et L, dans ce menu, choisit « Lent ». Une même touche ferait deux choses. `event.target.tagName` donne le nom de la balise qui a reçu la touche, en majuscules : ici, `"SELECT"`.
- **Les raccourcis du navigateur.** Ctrl+D (Cmd+D sur Mac) ajoute un favori **et** défend. `event.ctrlKey` et `event.metaKey` disent si ces touches sont enfoncées.
- **La majuscule.** Avec Verr. Maj, `event.key` vaut `"A"`, et plus rien ne marche. `toLowerCase()` met un texte en minuscules.

Et une touche tapée **pendant l'attente** ? Essaie : rien ne se passe. Tu n'as rien à écrire, la garde du réducteur s'en charge. Laisse aussi Espace et Entrée aux boutons.

Dernier point : l'objet `{ a: attack, ... }` est neuf à chaque rendu. L'effet se relance donc à chaque rendu, et rebranche l'écouteur. C'est juste, et sans danger. Ne vide pas le tableau de dépendances pour l'éviter.

#### Les pièges de l'onglet

**`document.hidden`** vaut `true` quand l'onglet est caché. L'événement `"visibilitychange"`, écouté sur `document`, prévient quand cela change. Tu as déjà vu un hook de cette forme, avec la connexion, en Phase 3.

- **Le titre n'est pas le hook.** Depuis React 19, une balise `<title>` écrite dans ton JSX change le titre de l'onglet. Pour un titre qui suit seulement la partie, une ligne suffit, sans hook. Ce qui mérite le tien, c'est de **savoir si le joueur est parti**.
- **Un seul texte dans `<title>`.** Prépare-le avec une condition, dans une seule paire d'accolades.
- **Quand appeler ?** Pendant l'attente, ce n'est pas encore à lui. Et quand il revient, le titre normal doit revenir aussi.
- Un navigateur ralentit les minuteurs d'un onglet caché. La riposte peut donc tarder un peu.

#### Les pièges du record

Ce hook cache à `App` tout ce qu'elle n'a pas à savoir : où le record est rangé, comment on le relit, et quand il change. Le score n'existe qu'à la fin de l'aventure : donne 0 au hook tant que `isFinished` est faux. Le record a sa propre clé, par exemple `mon-rpg:record`. Ne le range pas dans l'état du combat : « Rejouer » l'effacerait.

- **Le record qui s'oublie.** Tu écriras sans doute `Math.max(ancien, score)`, sauvegardé avec `useSave`. Gagne : le record s'affiche. Clique sur « Rejouer » : il retombe à l'ancienne valeur, **dans le registre aussi**. Le score est revenu à 0, et le calcul avec lui.
- **L'effet de trop.** Un `setState` directement dans un effet marche, mais le linter le signale (`set-state-in-effect`). Son conseil est bon : change l'état dans le **geste** qui cause le changement. Ton hook peut renvoyer une fonction qui garde le record, à appeler avec « Rejouer ».
- **Compter les victoires, à la place ?** Une victoire est sauvegardée. Recharge l'écran de fin trois fois : un effet la compterait à chaque fois.

#### Justifie-le par écrit

Réponds en six à dix lignes. Tu les mettras dans le README de ton dépôt, à l'étape 8.

1. Que voit le joueur, grâce à lui ?
2. **Pourquoi pas une simple fonction ?** Quels hooks appelle-t-il, et que ne ferait plus la fonction sans eux ?
3. **Pourquoi pas un composant ?** Que faudrait-il dessiner ? Qui a besoin de ce que ton hook fait ou renvoie ?
4. Est-ce qu'il se répète, ou est-ce qu'il encombrait `App` ? Sois franc : un seul usage est permis, s'il cache un effet délicat.
5. Quel piège as-tu provoqué, puis corrigé ?

Si tu ne trouves rien à répondre à la question 2 ou 3, ce n'est pas un échec : ton code n'a pas besoin d'un hook. Garde-le sans hook, et choisis une autre idée pour cette étape. La [section 6](./README.md#6-quand-ne-pas-écrire-de-hook) t'aide à trancher.

**Comment tester :** provoque chaque piège de ton idée, et constate qu'il ne se produit plus. Joue ensuite une aventure entière avec ton hook, et recharge au milieu. La console est vide, et `npm run lint` ne signale rien. Fais un commit.

**Si tu bloques :** écris d'abord la logique dans `App.jsx`, sans hook. Quand elle marche, extrais-la, comme à l'étape 8 de la Phase 1. Au bout de 20 minutes, prends l'onglet qui appelle : c'est le plus court.

### Étape 8 : Mettre à jour le README et publier

C'est ton premier envoi depuis la Phase 1. Tous tes commits partiront ensemble.

1. **Le README de ton dépôt** raconte encore l'ancien jeu. Ajoute, avec tes mots : l'aventure et ses adversaires, la partie qui survit au rechargement, ce que le héros garde entre deux combats **et pourquoi** (cite une mesure de ta simulation, et la commande pour la relancer), puis ta justification de l'étape 7.
2. **Vérifie la version construite** :

   ```bash
   npm run lint
   npm run build
   npm run preview
   ```

   Ouvre l'adresse affichée et gagne un combat. La partie y est neuve : l'adresse est différente, donc le registre aussi. Arrête avec Ctrl+C.
3. **Envoie**, avec les trois commandes du [Chapitre 7](../07-combat/quete-7.md#étape-6--publier-le-jeu) :

   ```bash
   git add .
   git commit -m "Une aventure complète et un hook à moi"
   git push
   ```

**Tu n'as pas encore de dépôt sur GitHub ?** Saute le point 1 : ton README s'écrit à la fin. Fais le point 2. Puis, à la place du point 3, suis la Phase 4 de la Quête 7, avec ces différences :

1. Fais l'[étape 3](../07-combat/quete-7.md#étape-3--préparer-le-jeu), puis le point 5 de l'[étape 4](../07-combat/quete-7.md#étape-4--git-et-github), qui prépare la connexion.
2. Crée le dépôt vide, au début de l'[étape 5](../07-combat/quete-7.md#étape-5--le-premier-envoi), puis tape `git status`.
   - **Il répond `On branch main`** (`Sur la branche main`) : la Quête 7 te dit de t'arrêter et de déplacer le dossier. **Pas ici, cette réponse est attendue** : tu as créé ton dépôt Git en Phase 1. Pour en être sûr, tape `git log --oneline` : la liste montre **tes** commits. Si ce sont ceux du cours, là, arrête-toi et déplace `mon-rpg`. Sinon, **saute `git init -b main`** et reprends à `git add .`.
   - **Il répond `fatal`** : tu avais copié le dossier au lieu d'utiliser Git. Fais d'abord les points 1 à 4 de l'étape 4, puis suis l'étape 5 comme elle est écrite, `git init` compris.
3. Suis la fin de l'étape 5 : `git commit`, `git remote add origin`, puis `git push -u origin main`. Si tu as sauté `git init`, le second `git status` ne montre que les fichiers **changés** depuis ton dernier commit, et non toute la liste de la Quête 7. Le commit répond `nothing to commit` (`rien à valider`) ? Continue, tout était déjà enregistré.
4. Publie le jeu avec l'[étape 6](../07-combat/quete-7.md#étape-6--publier-le-jeu).
5. Écris ton README avec l'[étape 7](../07-combat/quete-7.md#étape-7--le-readme-de-ton-dépôt), qui vide celui de Vite. Ajoutes-y ce que demande le point 1 ci-dessus, puis envoie.

**Comment tester :** attends la coche verte dans l'onglet **Actions**, puis ouvre ton adresse publique, console ouverte. Bats le premier adversaire, recharge, passe au suivant. Essaie ton hook. Puis fais-le sur ton téléphone, en navigation privée, comme un inconnu.

**Si tu bloques :** tout est dans [« Ça ne marche pas ? »](../07-combat/quete-7.md#ça-ne-marche-pas-), au Chapitre 7. L'ancienne version s'affiche encore ? Attends dix minutes, puis recharge.

### Étape 9 : Et maintenant, le vrai travail

Réponds par écrit :

1. **La garde et le `case`.** `"next"` est refusé à deux endroits : lesquels, et pourquoi pas un seul ? Que se passerait-il, sur un double clic, si la garde acceptait `"next"` dans toutes les phases ?
2. **Ce qu'on sauvegarde.** La force de l'adversaire n'est pas dans l'état, mais sa vie y est. Pourquoi cette différence ? Tu publies demain un tableau plus facile : qu'est-ce qui change pour un joueur arrêté au milieu du deuxième combat, et qu'est-ce qui ne change pas ?
3. **Ton hook, deux fois.** Appelle-le deux fois dans `App`, et joue. Que vois-tu ? Combien y a-t-il d'effets, d'états ou d'écouteurs ? Si rien ne se voit, qui te protège, et est-ce une bonne nouvelle ?
4. **La suite.** Imagine trois écrans. Au **combat**, vaincre rapporte de l'or. À la **taverne**, l'or soigne le héros. Au tableau des **quêtes**, « Vaincre le deuxième adversaire » se coche tout seul. Aujourd'hui, le héros vit dans `useCombat`. Que se passe-t-il si chaque écran appelle `useCombat()` ? Quels champs appartiennent à un combat, et lesquels au héros, d'un écran à l'autre ? Que devrait alors effacer « Rejouer » ? Dessine les composants, et place chaque état : dans un écran, dans leur parent, ou dans un contexte.

**La question 4 prépare le Chapitre 9.** Le combat, la taverne, les quêtes et les récompenses y deviendront un seul jeu. Garde ton dessin.

### Bonus (optionnel)

- **Un troisième joueur.** Dans `combats.js`, écris une stratégie qui te ressemble, et mesure-la. Bat-elle le prudent ? Combien de potions lui reste-t-il à la fin ?
- **Un adversaire à part.** Donne-lui une colonne à lui dans le tableau, par exemple `thorns: 2`, les dégâts que ton héros reçoit quand il le frappe. Attention : ton héros peut maintenant tomber pendant **son** tour. Que devient `phase` ? Mesure à nouveau.
- **Deux pages à la fois.** Ouvre ton jeu dans deux onglets et joue un coup dans chacun. Recharge le premier. Quel combat revient ? Explique-le avec la section 7 du chapitre, sans le réparer.

---

## Validation finale

Tu as fini la Quête 8 quand :

- ✅ Phase 1 : le tour se joue en deux temps, ta règle suit, la partie survit au rechargement, même pendant une attente, et la logique vit dans `save.js`, `useMonsterTurn.js` et `useCombat.js`
- ✅ Phase 2 : les 8 hooks fautifs prédits, expliqués et corrigés, les 6 questions répondues par écrit
- ✅ Phase 3 : les grilles remplies et justifiées, et les questions 1 et 3 du débat discutées ou écrites (ce qui est marqué « si tu as le temps » est facultatif)
- ✅ Phase 4 :
  - au moins trois adversaires à toi se suivent, la fin de l'aventure se voit, et « Rejouer » ramène au premier
  - une partie sans étape, ou avec une étape inconnue, ne casse pas la page
  - tu as mesuré ton équilibre, ta règle comprise : le pressé va au bout moins d'une fois sur dix, le prudent entre 60 et 80 % du temps
  - ton hook sert à quelque chose de visible, et sa justification est dans le README de ton dépôt
  - la console est vide, `npm run lint` ne signale rien, la nouvelle version est en ligne, et les 4 questions de relecture sont répondues

**Bravo, aventurier : ton héros a maintenant des techniques à lui, et une aventure entière pour s'en servir.** Passe le [test rapide](./test-rapide.md), puis garde ce projet au chaud. Au Chapitre 9 *(à venir)*, il deviendra un jeu complet.
