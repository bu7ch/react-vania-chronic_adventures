# 🏆 Phase 4 Solution : CREATE libre (Ton univers, ta règle)

> ✋ Ne lis ce dossier qu'**après** avoir ajouté ta propre règle. C'est **une** solution possible, pas **la** seule. Ton univers et ta règle sont différents ? C'est le but. Si ton jeu respecte les sept contraintes de l'étape 2, il est juste.

Ici, Ysaline affronte Ronce-Mère dans une serre suspendue. La règle ajoutée est **Viser** : on perd un tour, et le coup suivant est bien plus fort.

## Pour l'essayer

1. Prends un projet Vite neuf, ou ton projet d'essai. Pas `mon-rpg` : tu écraserais **ton** jeu.
2. Remplace `src/index.css` par [celui du Chapitre 2](../../../02-react-vania/code-demo/index.css).
3. Copie dans `src/` les six fichiers de ce dossier (sauf ce `README.md`).
4. Lance `npm run dev`.

Ce code a tourné dans un projet Vite neuf, avec `StrictMode`. `npm run lint` et `npm run build` passent sans message, la console reste vide pendant le jeu, et chaque contrainte de la consigne est vérifiée par un test.

## Ce qui change par rapport au combat de la Phase 1

Le point de départ est `combat-reducteur`. Trois fichiers n'ont **pas bougé** : `FighterCard.jsx`, `CombatLog.jsx` et `dice.js`.

| Fichier | Pour l'univers | Pour la règle |
|---------|----------------|---------------|
| [`combatReducer.js`](./combatReducer.js) | Les noms, les émojis, la vie du monstre et les phrases du journal | Le champ `focused`, la constante `FOCUS_BONUS`, l'action `"focus"` et le bonus dans `"attack"` |
| [`App.jsx`](./App.jsx) | Le titre, les annonces et « Tisane » | Un gestionnaire, un bouton et une annonce |
| [`App.css`](./App.css) | Le texte du haut de page et le vert | Une marge au-dessus de l'annonce 🎯 |

Les noms du cours sont tous restés : `combatReducer`, `initialState`, `isHeavyTurn`, les six champs de l'état et les quatre actions. Le bouton affiche « Tisane », mais le champ s'appelle toujours `potions`.

## La règle, en une phrase

**« Viser » fait perdre un tour : le monstre riposte, et la prochaine attaque gagne 9 points.**

Les réponses aux questions à se poser avant de coder :

- **Quel champ ?** `focused`, qui vaut `false` au départ. On ne peut pas le calculer : rien d'autre dans l'état ne dit si le joueur a visé.
- **Quelle action ?** `{ type: "focus", monsterRoll }`. Un seul dé, celui de la riposte.
- **Le monstre riposte-t-il ?** Oui, et le tour avance. C'est le prix à payer.
- **Quand est-ce impossible ?** Quand le coup est déjà préparé, et une fois le combat terminé.

Se défendre ou boire une tisane **garde** le coup préparé. C'est ce qui rend la règle intéressante : tu peux viser, laisser passer un coup puissant à l'abri, puis frapper.

## Les choix, et pourquoi

**Le champ est déclaré dans `initialState`.** « Rejouer » le remet donc à `false` sans une ligne de plus.

```js
// phase4-create/combatReducer.js
export const initialState = {
  phase: "fight", // "fight" | "won" | "lost"
  turn: 1,
  hero: { emoji: "🪴", name: "Ysaline", health: 40, maxHealth: 40 },
  monster: { emoji: "🥀", name: "Ronce-Mère", health: 50, maxHealth: 50 },
  potions: 2,
  focused: false, // 🎯 MA RÈGLE : le prochain coup est-il préparé ?
  log: [{ id: 1, text: "Les ronces ont envahi la serre suspendue." }],
};
```

**Viser ressemble à boire une potion.** Un cas refusé, un champ qui change, puis la riposte. `strikeBack` est la même fonction que pour les autres actions : le coup puissant et la défaite marchent donc tout seuls.

```js
// phase4-create/combatReducer.js
    case "focus": {
      // Le coup est déjà préparé : le tour n'est pas joué.
      if (state.focused) return state;
      const damage = monsterDamage(state.turn, action.monsterRoll);
      return strikeBack({ ...state, focused: true }, damage, `${state.hero.name} vise le cœur des ronces.`);
    }
```

**L'attaque dépense le coup préparé.** Le bonus et le retour à `false` sont dans la même action. L'un ne peut pas partir sans l'autre.

```js
// phase4-create/combatReducer.js
    case "attack": {
      const damage = action.heroRoll + (state.focused ? FOCUS_BONUS : 0);
      const health = Math.max(0, state.monster.health - damage);
      const monster = { ...state.monster, health };
      const move = state.focused ? "taille en plein cœur" : "donne un coup de sécateur";
      const story = `${state.hero.name} ${move} (${damage}).`;
      // Le coup préparé est dépensé, que le combat s'arrête ici ou non.
      const struck = { ...state, monster, focused: false };
  // ...
```

**Le nombre 9 n'est écrit qu'une fois.** `FOCUS_BONUS` est exporté, comme `isHeavyTurn`. Le réducteur s'en sert pour le calcul, et l'écran pour l'annonce. Change-le : les deux restent d'accord.

```jsx
// phase4-create/App.jsx
        {phase === "fight" && focused && (
          <p className="focused">🎯 Coup préparé : ta prochaine attaque gagne {FOCUS_BONUS} points.</p>
        )}
```

**Le gestionnaire ne sait rien de la règle.** Il lance le dé et envoie l'action.

```jsx
// phase4-create/App.jsx
  function handleFocus() {
    dispatch({ type: "focus", monsterRoll: rollMonster() });
  }
```

Le bouton est désactivé quand `canFocus` est faux. La garde et le refus restent quand même dans le réducteur : le bouton informe le joueur, le réducteur protège l'état.

## L'équilibre, mesuré

La consigne demande une règle qui donne envie de s'en servir, sans faire gagner à tous les coups. Pour le savoir, on a fait jouer le vrai réducteur : 100 000 combats simulés par stratégie. Les pourcentages du tableau sont calculés sur **tous** les dés possibles, et la simulation donne les mêmes, à moins d'un point près.

« Bon sens » veut dire : se défendre aux coups puissants, boire une tisane à 16 points de vie ou moins, et sinon attaquer. « En visant », on vise avant chaque attaque.

| Stratégie | Victoires |
|-----------|-----------|
| Toujours attaquer | 9 % |
| Viser et frapper, sans défense ni tisane | 20 % |
| Bon sens, sans viser | 44 % |
| Bon sens, en visant | 71 % |

Sur cinq combats, compte donc en moyenne deux victoires sans la règle, et trois ou quatre avec elle. Cinq combats, c'est peu : tes résultats peuvent s'en écarter.

La règle aide nettement, mais elle n'est **pas obligatoire**. Un joueur parfait, qui calcule toutes les probabilités avant chaque choix, gagne presque toujours, avec ou sans elle. Ces deux nombres sont calculés, pas simulés :

| Stratégie | Victoires |
|-----------|-----------|
| Jeu parfait, sans viser | 95 % |
| Jeu parfait, en visant | 99 % |

**Pourquoi 9 ?** Un coup ordinaire vaut 8 en moyenne. Viser puis frapper prend deux tours, comme deux coups ordinaires. Le bonus doit donc dépasser 8. Un seul point change tout :

| `FOCUS_BONUS` | Bon sens, en visant |
|---------------|---------------------|
| 8 | 28 % |
| 9 | 71 % |
| 10 | 94 % |

À 8, viser est un piège. À 10, on gagne presque à chaque fois.

L'écart vient surtout des 50 points de vie du monstre. Avec 9, trois coups préparés font 51 en moyenne : juste assez. Avec 8, ils font 48, et il faut souvent un coup de plus. Un bonus plus grand que la moyenne ne suffit donc pas : si tu changes la vie du monstre, mesure à nouveau.

Le monstre est aussi passé de 45 à 50 points de vie. Avec 45, le bon sens gagnait déjà 85 % des combats sans viser, et 98 % en visant : la règle n'apportait plus grand-chose.

Retiens la méthode plus que les nombres : change **une** valeur, mesure, recommence. C'est le premier bonus de la quête, plus bas.

## Les contraintes, une par une

| Contrainte | Où la vérifier |
|------------|----------------|
| 1. La règle est dans `combatReducer.js`, et nulle part ailleurs | `App.jsx` ne calcule aucun dégât, et il affiche `FOCUS_BONUS` sans recopier le 9 |
| 2. Le réducteur reste pur | Ni dé, ni `console.log`. Chaque `return` renvoie un nouvel objet, ou l'état reçu intact |
| 3. L'effet se voit | Le bouton « Viser », l'annonce 🎯, et le journal : « taille en plein cœur (17) » |
| 4. La riposte n'est pas recopiée | `strikeBack` est écrite une fois, et `"focus"` l'appelle |
| 5. Un choix impossible renvoie `state` | `if (state.focused) return state;`, et le bouton est désactivé |
| 6. Plus rien après la fin, et « Rejouer » remet le champ | La garde en haut du réducteur, et `focused: false` dans `initialState` |
| 7. Les règles du cours marchent toujours | Les étapes 3 à 5 de la Phase 1 restent vraies, avec les nombres de ce monstre |

## Un exemple de README pour ton dépôt

L'étape 7 te demande d'écrire le tien, **avec tes mots**. Voici à quoi il pourrait ressembler pour ce jeu. Ne le recopie pas : un recruteur voit vite un texte qui ne parle pas de toi.

```markdown
# La serre suspendue

**[Jouer en ligne](https://TON-PSEUDO.github.io/mon-rpg/)**

Ysaline, jardinière, affronte Ronce-Mère, la plante qui a envahi sa serre.
À chaque tour, tu attaques, tu te défends, tu bois une tisane ou tu vises.
Un tour sur trois, Ronce-Mère frappe deux fois plus fort. Le jeu te prévient avant.

## Ma règle : viser

Viser fait perdre un tour, mais le coup suivant gagne 9 points.
On peut garder ce coup prêt pendant qu'on se défend.
Toutes les règles sont dans `src/combatReducer.js`.

## Ce que j'ai appris

Ma règle était d'abord trop forte : je gagnais toujours en visant.
J'ai fait jouer des milliers de combats par un petit programme, puis réglé le bonus.

## D'où vient ce projet

Le combat de base vient du cours React-Vania, qui apprend React avec `useReducer`.
L'univers, les textes, les couleurs et la règle « Viser » sont de moi.
```

Il répond aux cinq questions de la quête : le jeu, le lien (tout en haut), la règle et son fichier, un problème précis, et l'origine du projet. « Ce que j'ai appris » est la partie la plus personnelle. Raconte **ton** problème, même petit.

---

## Les 4 questions de relecture

### 1. Ta règle

### Réponse

**L'état impossible :** un coup préparé qui resterait prêt après avoir servi. Toutes les attaques suivantes auraient alors le bonus. Ce qui l'empêche : `"attack"` remet `focused` à `false` dans le **même objet** que la vie du monstre, victoire ou non.

**Après une victoire**, l'action `"focus"` ne fait rien. La garde en haut du réducteur renvoie l'état reçu, tel quel.

Un détail honnête : si tu tombes avec un coup encore préparé, `focused` reste à `true` dans l'état final. Ce n'est pas gênant. La garde bloque toute attaque, l'annonce ne s'affiche que pendant le combat, et « Rejouer » remet `false`.

Pour une autre règle, cherche de la même façon. Une armure ou un stock de bombes peut passer sous 0. Un poison peut tuer le monstre sans que `phase` devienne `"won"`.

### 2. Ton univers

### Réponse

**Pour les textes, deux fichiers :** `combatReducer.js` et `App.jsx`. Ajoute `App.css` pour la couleur et la petite ligne du haut, puis `index.html` pour le titre de l'onglet. **Pour la règle, deux aussi :** `combatReducer.js` pour la règle elle-même, et `App.jsx` pour la montrer.

**Les phrases dans le réducteur** sont acceptables pour ce jeu. Elles gêneraient une traduction : chaque langue demanderait de toucher au fichier des règles. Et un combat commencé en français garderait ses lignes françaises. La solution serait de ranger des **faits** dans le journal, par exemple `{ id: 2, type: "attack", damage: 8 }`. `CombatLog` en ferait alors des phrases, dans la langue choisie. Les règles d'un côté, les mots de l'autre.

### 3. En ligne

### Réponse

**Pourquoi rester pur ?** `StrictMode` ne crée pas la faute, il la **révèle**. Un réducteur impur reste fragile en production. React a le droit de refaire un calcul et de jeter un résultat. Et surtout, des règles pures se vérifient avec Node : mêmes entrées, même résultat. Sans cela, impossible de mesurer l'équilibre du jeu comme plus haut.

**Pourquoi ne pas envoyer ces deux dossiers ?** Parce qu'ils se **refabriquent**. La machine de GitHub lance `npm ci`, qui recrée `node_modules` à partir de `package-lock.json`. Puis `npm run build` recrée `dist` à partir de ton code. Les envoyer alourdirait le dépôt, et `dist` pourrait dater d'une vieille version du code.

### 4. La suite

### Réponse

Les lignes à retrouver sont dans [`QuestsProvider.jsx`](../../../06-effets/projets-exemples/carnet-memoire/QuestsProvider.jsx), au Chapitre 6.

- **Telles quelles :** le `try` / `catch`, le `getItem`, le test de `null`, le `JSON.parse`, et l'effet qui appelle `setItem` avec `JSON.stringify`.
- **Ce qui change :** la clé du registre, la valeur de départ (`initialState`), la valeur sauvegardée (`state` au lieu de `quests`) et sa dépendance. La vérification change aussi : `Array.isArray` ne convient plus, car l'état du combat est un objet.

**La fonction imaginée** recevrait une **clé** et une **valeur de départ**. Elle rendrait la **valeur** actuelle et de quoi la **changer**, comme `useState`. Elle contiendrait un état et un effet : ce serait donc un hook, écrit par toi. C'est le sujet du Chapitre 8.

Il reste un point à éclaircir : `useReducer` range lui-même son état. Comment lui donner la valeur relue au démarrage ? Garde la question, le Chapitre 8 en repartira.

---

## Les bonus de la quête

Ils ne sont pas dans les fichiers du dossier, pour que le jeu reste court. Tu peux les ajouter à ta version.

### Mille combats en une seconde

Crée ce fichier à côté de `combatReducer.js`, puis lance `node src/combats.js` :

```js
// src/combats.js
import { combatReducer, initialState, isHeavyTurn } from "./combatReducer.js";
import { rollDice } from "./dice.js";

// Une stratégie reçoit l'état et renvoie le type de l'action à jouer.
function alwaysAttack() {
  return "attack";
}

function careful(state) {
  if (isHeavyTurn(state.turn)) return "defend";
  if (state.hero.health <= 16 && state.potions > 0) return "potion";
  return "attack";
}

function carefulWithFocus(state) {
  const choice = careful(state);
  return choice === "attack" && !state.focused ? "focus" : choice;
}

function countWins(choose) {
  let wins = 0;
  for (let i = 0; i < 1000; i++) {
    let state = initialState;
    while (state.phase === "fight") {
      // Les mêmes dés que dans App.jsx. Une action ignore ceux dont elle n'a pas besoin.
      const heroRoll = rollDice(6, 10);
      const monsterRoll = rollDice(5, 9);
      state = combatReducer(state, { type: choose(state), heroRoll, monsterRoll });
    }
    if (state.phase === "won") wins = wins + 1;
  }
  return wins;
}

console.log("Toujours attaquer :", countWins(alwaysAttack));
console.log("Bon sens, sans viser :", countWins(careful));
console.log("Bon sens, en visant :", countWins(carefulWithFocus));
```

Attends-toi à des nombres proches de 90, 440 et 710. Ils changent à chaque lancement : ce sont des dés.

Si le programme ne s'arrête pas, une stratégie choisit un coup refusé. L'état ne change plus, et la boucle `while` tourne sans fin. Annule avec Ctrl+C.

### Le clavier

Dans `App.jsx`, importe aussi `useEffect` depuis `react`. Puis ajoute cet effet dans `App`, sous la ligne du `useReducer` :

```jsx
  // EFFET : un écouteur sur toute la page. [] : `dispatch` ne change jamais.
  // 🧹 Le nettoyage retire la MÊME fonction handleKeyDown.
  useEffect(() => {
    function handleKeyDown(event) {
      // Touche maintenue, ou raccourci du navigateur comme Ctrl+P : on ne joue pas.
      if (event.repeat || event.ctrlKey || event.metaKey) return;

      const key = event.key.toLowerCase();
      if (key === "a") dispatch({ type: "attack", heroRoll: rollHero(), monsterRoll: rollMonster() });
      if (key === "d") dispatch({ type: "defend", monsterRoll: rollMonster() });
      if (key === "p") dispatch({ type: "potion", monsterRoll: rollMonster() });
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
```

Finis un combat, puis appuie sur A : rien ne bouge. Aucun bouton désactivé ne t'a protégé, c'est la garde du réducteur qui a travaillé. De même, P à pleine vie ne fait rien.
