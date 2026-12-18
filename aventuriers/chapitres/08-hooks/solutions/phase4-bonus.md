# Phase 4 Solutions : les bonus

> ✋ Ne lis ce fichier qu'**après** avoir essayé les bonus de la [Phase 4](../quete-8.md#bonus-optionnel). Ils sont optionnels.

Tout part du [jeu de la Phase 4](./phase4-create/README.md). Ces ajouts ne sont pas dans ses fichiers, pour qu'il reste court. Ils ont été testés à part. Tes nombres seront différents, si ton jeu l'est.

## Un troisième joueur

Le prudent a un défaut. Au tour du coup puissant, il se protège même quand l'adversaire n'a plus que 2 points de vie. Il boit aussi une tisane alors qu'un seul coup finirait le combat. Or un adversaire à terre ne riposte pas. D'où cette joueuse, à ajouter dans `simulation/combats.js`, sous `playSafe` :

```js
// 🎯 La finisseuse : elle joue comme le prudent, mais ne laisse jamais passer un coup qui achève.
function finishFirst(state) {
  const weakestBlow = 6 + (state.focused ? FOCUS_BONUS : 0); // le plus petit dé du héros, plus le bonus
  if (state.monster.health <= weakestBlow) return { type: "attack", heroRoll: rollHero() };
  return playSafe(state);
}
```

Elle a besoin de `FOCUS_BONUS` : ajoute-le à l'import, en haut du fichier. Ta règle n'est pas « Viser » ? Garde seulement le 6, le plus petit dé du héros.

Pour compter les potions, `measure` gagne un total :

```js
function measure(name, strategy) {
  let finished = 0;
  let potionsLeft = 0;
  const defeats = opponents.map(() => 0); // un compteur par adversaire

  for (let i = 0; i < ADVENTURES; i++) {
    const end = playAdventure(strategy);
    if (end.phase === "won") {
      finished = finished + 1;
      potionsLeft = potionsLeft + end.potions;
    } else {
      defeats[end.stage] = defeats[end.stage] + 1;
    }
  }

  console.log(`${name} : ${percent(finished)} des aventures vont au bout`);
  if (finished > 0) console.log(`  potions restantes, en moyenne : ${(potionsLeft / finished).toFixed(2)}`);
  opponents.forEach((opponent, stage) => {
    console.log(`  battu par ${opponent.name} : ${percent(defeats[stage])}`);
  });
}
```

Enfin, à la dernière ligne : `measure("Finir d'abord", finishFirst);`

| Joueur | Aventures menées au bout | Potions restantes, en moyenne |
|--------|--------------------------|-------------------------------|
| Le pressé | environ 1 % | 4 : il n'en boit jamais |
| Le prudent, avec « Viser » | environ 71 % | presque 0 |
| La finisseuse | environ 98 % | environ 0,4 |

**Oui, elle bat le prudent, et de loin.** Une seule ligne change presque tout : chaque riposte évitée est de la vie gardée pour le combat suivant.

**Ton jeu n'est pas raté.** Est-il trop facile ? Pour une joueuse qui compte, oui. L'objectif de la quête porte sur le prudent, qui ressemble à un joueur ordinaire. C'est la leçon de ce bonus : une mesure ne parle que de la **stratégie** mesurée. Si tes joueurs finissent tous par calculer ainsi, renforce les adversaires.

## Un adversaire à part

Dame Carapace se couvre de piquants. Une colonne de plus dans le tableau, remplie pour **tous**. Un oubli donnerait `undefined`, puis `NaN` dans la vie du héros.

```js
// src/opponents.js
// 👹 Les adversaires, dans l'ordre où on les rencontre. `strength` s'ajoute au dé du monstre.
// `thorns` : les dégâts que le héros reçoit quand il frappe.
export const opponents = [
  { emoji: "🥀", name: "Ronce-Mère", health: 24, strength: 0, thorns: 0 },
  { emoji: "🐌", name: "Traîne-Rouille", health: 28, strength: 1, thorns: 0 },
  { emoji: "🪲", name: "Dame Carapace", health: 36, strength: 2, thorns: 2 },
];
```

Puis le `case "attack"`, en entier :

```js
// src/combatReducer.js
    case "attack": {
      const damage = action.heroRoll + (state.focused ? FOCUS_BONUS : 0);
      const health = Math.max(0, state.monster.health - damage);
      const monster = { ...state.monster, health };
      const move = state.focused ? "taille en plein cœur" : "donne un coup de sécateur";
      const story = `${state.hero.name} ${move} (${damage}).`;
      // Le coup préparé est dépensé, que le combat s'arrête ici ou non.
      const struck = { ...state, monster, focused: false };

      // MA DÉCISION : la victoire d'abord. Un adversaire à terre ne pique plus, et ne riposte pas.
      if (health === 0) {
        const text = `Tour ${state.turn} : ${story} ${monster.name} ne bouge plus, victoire !`;
        return { ...struck, phase: "won", log: addEntry(state.log, text) };
      }

      // 🌵 Les piquants, lus dans le tableau, comme la force.
      const { thorns } = opponents[state.stage];
      if (thorns === 0) return waitForMonster(struck, story);

      const hero = { ...state.hero, health: Math.max(0, state.hero.health - thorns) };
      const pricked = `${story} Les piquants blessent ${hero.name} (${thorns}).`;
      // Le héros tombe pendant SON tour : c'est fini tout de suite, sans passer par "riposte".
      if (hero.health === 0) {
        const text = `Tour ${state.turn} : ${pricked} ${hero.name} tombe, défaite.`;
        return { ...struck, hero, phase: "lost", log: addEntry(state.log, text) };
      }
      return waitForMonster({ ...struck, hero }, pricked);
    }
```

Un commentaire du réducteur ment maintenant. Au-dessus de `strikeBack`, il disait : « C'est le SEUL endroit où le héros perd de la vie ». Corrige-le :

```js
// src/combatReducer.js
// 👊 Temps 2 : le monstre frappe. Le héros perd de la vie ici, ou en attaquant un adversaire à piquants.
```

**Que devient `phase` ?** Le héros peut tomber pendant son propre tour. Elle passe alors **directement** à `"lost"`. Avec `waitForMonster`, l'écran annoncerait une riposte contre un héros à 0 point de vie, et le combat ne finirait qu'une seconde plus tard.

**Et si les deux tombaient en même temps ?** Il fallait décider. Ici, **la victoire passe d'abord** : un adversaire à terre ne pique plus. Le dernier coup est donc toujours sans danger, même avec 1 point de vie. Deux raisons :

- C'est la même règle que pour la riposte : un vaincu ne fait plus mal. Le joueur n'a qu'une chose à retenir.
- L'état impossible n'existe pas : un héros à 0 point de vie avec `phase: "won"`. Avec ce tableau, Dame Carapace est la dernière, et l'écran annoncerait la fin de l'aventure avec un héros à terre. S'il reste un adversaire après elle, ce serait pire : « Adversaire suivant » ressusciterait le héros, avec 20 points.

L'autre décision se défend aussi : les piquants blessent toujours, et un double K.O. est une **défaite**. Il faut alors calculer la vie du héros avant de tester la victoire, et tester la défaite en premier. La seule mauvaise réponse est de ne pas choisir.

Les piquants ne touchent ni « Se défendre », ni « Viser », ni la tisane : on ne se pique qu'en frappant. La règle « Viser » y gagne de l'intérêt, car elle fait le même travail en moins de coups.

**La nouvelle mesure**, avec 2 dégâts par coup :

| Vie de Dame Carapace | Le pressé | Le prudent, avec « Viser » |
|----------------------|-----------|----------------------------|
| 36, sans piquants | environ 1 % | environ 71 % |
| 36, avec piquants | moins de 1 % | environ 59 % : un peu trop dur |
| 34, avec piquants | moins de 1 % | environ 77 % : réglé |

Deux points de vie en moins suffisent à revenir entre 60 et 80 %.

## Deux pages à la fois

**Quel combat revient ?** Celui du **dernier onglet qui a écrit**, pas celui de l'onglet que tu recharges. Tu attaques dans le premier, tu te défends dans le second, tu attends les ripostes, puis tu recharges le premier : ton attaque a disparu, et le journal raconte la défense.

Pourquoi ? C'est la troisième expérience de la [section 7](../README.md#trois-expériences), avec deux pages au lieu de deux composants :

- **Deux états.** Chaque onglet a son `useCombat()`, en mémoire. Ils ne se voient pas. Avant le rechargement, chacun affiche son propre combat, et les deux semblent justes.
- **Un seul tiroir.** Les deux pages ont la même adresse, donc le même registre et la même clé `mon-rpg:combat`. Chaque changement y écrit la partie **entière**.
- **Une seule lecture.** Le registre n'est relu qu'au chargement. Le premier onglet n'a donc jamais su qu'il avait été écrasé.

Attention à un détail : la riposte écrit aussi. Si tu changes d'onglet sans attendre, le dernier qui écrit n'est pas forcément celui où tu as cliqué en dernier.

Il n'y a rien à réparer ici. Retiens l'idée : un registre partagé n'est pas un état partagé.
