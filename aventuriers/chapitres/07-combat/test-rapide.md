# ✅ Test rapide du Chapitre 7

Fais ce test pour vérifier que tu as **vraiment** compris le Chapitre 7.

Temps : 20 min
Difficultés : Facile → Moyen → Difficile

Essaie de **prédire** chaque résultat avant de le tester dans ton **projet d'essai**, pas dans `mon-rpg`. Les imports sont omis : chaque extrait utilise `useReducer` et `useState`, importés de `react`. La fonction `rollDice` vient de ton fichier `dice.js`.

---

## Question 1 (Facile) : Le bouclier cabossé

```js
function shieldReducer(state, action) {
  switch (action.type) {
    case "hit":
      return {
        ...state,
        hp: Math.max(0, state.hp - action.roll),
        dents: state.dents + 1,
      };
    case "mend":
      return { ...state, hp: Math.min(state.maxHp, state.hp + 5) };
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

const start = { hp: 12, maxHp: 15, dents: 0 };
const afterHit = shieldReducer(start, { type: "hit", roll: 4 });
const afterMend = shieldReducer(afterHit, { type: "mend" });

console.log(afterMend.hp, afterMend.dents, start.hp);
```

Qu'affiche la console ?

**A)** `13 1 13` : les trois états partagent le même objet, et `start` suit chaque changement
**B)** `13 1 12` : chaque appel renvoie un nouvel objet, et `start` garde ses valeurs d'origine
**C)** `15 1 12` : l'action `"mend"` remet toujours le bouclier à son maximum, `maxHp`

---

## Question 2 (Facile) : Deux bûches de suite

```jsx
function brazierReducer(state, action) {
  switch (action.type) {
    case "feed":
      return { logs: state.logs + action.count };
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

function Brazier() {
  const [state, dispatch] = useReducer(brazierReducer, { logs: 4 });

  function handleFeed() {
    dispatch({ type: "feed", count: 2 });
    dispatch({ type: "feed", count: 3 });
    console.log(state.logs);
  }

  return (
    <>
      <p>Bûches : {state.logs}</p>
      <button type="button" onClick={handleFeed}>
        Nourrir le brasero
      </button>
    </>
  );
}
```

Tu cliques **une fois** sur « Nourrir le brasero ». Qu'affiche la console, et que montre l'écran une fois le composant redessiné ?

**A)** `9` dans la console, et `Bûches : 9` : React applique les deux envois, donc `state` est déjà à jour sur la ligne suivante
**B)** `4` dans la console, et `Bûches : 7` : les deux envois partent du même état, et le second remplace le premier
**C)** `4` dans la console, et `Bûches : 9` : le second envoi reçoit le résultat du premier, mais `state` garde la valeur du rendu en cours

---

## Question 3 (Moyen) : La lanterne qui note tout

```jsx
function lanternReducer(state, action) {
  switch (action.type) {
    case "light": {
      const next = { ...state, oil: state.oil - 1 };
      next.log.push("Lanterne allumée");
      return next;
    }
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

function Lantern() {
  const [state, dispatch] = useReducer(lanternReducer, { oil: 5, log: [] });

  return (
    <>
      <p>Huile : {state.oil}</p>
      <p>Allumages notés : {state.log.length}</p>
      <button type="button" onClick={() => dispatch({ type: "light" })}>
        Allumer
      </button>
    </>
  );
}
```

En développement, sous `StrictMode`, tu cliques **une fois** sur « Allumer ». Que montre l'écran ?

**A)** `Huile : 4` et `Allumages notés : 2` : le réducteur est appelé deux fois avec le même état, et les deux appels écrivent dans le même tableau `log`
**B)** `Huile : 3` et `Allumages notés : 2` : le réducteur est appelé deux fois, et le second appel repart du résultat du premier
**C)** `Huile : 4` et `Allumages notés : 1` : la copie `{ ...state }` duplique aussi le tableau `log`, donc chaque appel écrit dans le sien

---

## Question 4 (Moyen) : Le dé de la tour

```jsx
function archerReducer(state, action) {
  switch (action.type) {
    case "shoot":
      return {
        ...state,
        target: Math.max(0, state.target - action.roll),
        arrows: state.arrows - 1,
      };
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

function Tower() {
  const [state, dispatch] = useReducer(archerReducer, { target: 30, arrows: 10 });

  function handleShoot() {
    const roll = rollDice(1, 6);
    console.log("Dé :", roll);
    dispatch({ type: "shoot", roll });
  }

  return (
    <>
      <p>Cible : {state.target} · Flèches : {state.arrows}</p>
      <button type="button" onClick={handleShoot}>
        Tirer
      </button>
    </>
  );
}
```

En développement, sous `StrictMode`, tu cliques **une fois** sur « Tirer ». Que se passe-t-il ?

**A)** La console affiche deux lignes « Dé : » avec deux valeurs différentes, et l'écran garde le dernier dé : `StrictMode` répète aussi les gestionnaires
**B)** La console affiche une ligne « Dé : », et les deux appels du réducteur reçoivent le même `roll` : l'écran montre les mêmes dégâts qu'en production
**C)** La console affiche une ligne « Dé : », mais les dégâts à l'écran peuvent différer du dé affiché : le réducteur est appelé deux fois

---

## Question 5 (Moyen) : Un coup de trop

```js
const start = { phase: "duel", hp: 6, strikes: 0 };

function duelReducer(state, action) {
  if (state.phase !== "duel" && action.type !== "rematch") return state;

  switch (action.type) {
    case "strike": {
      const hp = Math.max(0, state.hp - action.roll);
      return {
        ...state,
        hp,
        strikes: state.strikes + 1,
        phase: hp === 0 ? "won" : "duel",
      };
    }
    case "rematch":
      return start;
    default:
      throw new Error("Action inconnue : " + action.type);
  }
}

const s1 = duelReducer(start, { type: "strike", roll: 4 });
const s2 = duelReducer(s1, { type: "strike", roll: 5 });
const s3 = duelReducer(s2, { type: "strike", roll: 3 });

console.log(s3.strikes, s3 === s2);
```

L'opérateur `===` vaut `true` seulement quand les deux côtés sont le même objet. Qu'affiche la console ?

**A)** `2 true` : la garde renvoie l'état reçu, sans le copier
**B)** `2 false` : la garde renvoie une copie identique de l'état reçu
**C)** `3 false` : le coup est compté, mais la vie reste à 0 grâce à `Math.max`

---

## Question 6 (Difficile) : Quelle organisation pour la taverne ?

```jsx
function Tavern() {
  const [search, setSearch] = useState("");
  const [rulesOpen, setRulesOpen] = useState(false);
  const [phase, setPhase] = useState("play");
  const [tries, setTries] = useState(3);
  const [score, setScore] = useState(0);

  function handleRoll() {
    const roll = rollDice(1, 6);
    if (roll === 1) {
      setScore(0);
      setPhase("busted");
    } else {
      setScore(score + roll);
      setTries(tries - 1);
      if (tries === 1) setPhase("done");
    }
  }

  function handleStop() {
    setPhase("done");
  }

  function handleReplay() {
    setPhase("play");
    setTries(3);
    setScore(0);
  }

  return (
    <section>
      <input value={search} onChange={(event) => setSearch(event.target.value)} />
      <button type="button" onClick={() => setRulesOpen(!rulesOpen)}>
        Règles
      </button>
      {rulesOpen && <p>Trois essais. Un 1 fait tout perdre.</p>}
      <p>Score : {score} · Essais : {tries} · Partie : {phase}</p>
      <button type="button" onClick={handleRoll}>Lancer</button>
      <button type="button" onClick={handleStop}>S'arrêter</button>
      <button type="button" onClick={handleReplay}>Rejouer</button>
    </section>
  );
}
```

Voici ce qu'on veut de la taverne :

- une partie terminée (`"busted"` ou `"done"`) ne bouge plus, quel que soit le bouton cliqué, sauf avec « Rejouer » ;
- cette règle manque déjà dans deux de tes gestionnaires, et tu vas ajouter un bouton « Doubler la mise » qui suit les mêmes règles ;
- la recherche et le panneau des règles ne concernent pas la partie.

Quelle organisation choisis-tu ?

**A)** Cinq `useState`, sans rien changer : un réducteur ajouterait une fonction et un `switch` sans changer le comportement
**B)** Un seul `useReducer` pour les cinq valeurs : la taverne n'a ainsi qu'un état, et toutes ses règles sont au même endroit
**C)** Un `useReducer` pour `phase`, `tries` et `score`, et deux `useState` pour `search` et `rulesOpen` : la règle de fin de partie ne s'écrit qu'une fois

---

## 🎯 Défi bonus : le totem de mousse

Écris un composant `MossTotem` et son réducteur `totemReducer`. L'état de départ est `{ phase: "standing", health: 12, mortar: 2 }`.

- Il affiche « Totem : N / 12 », « Mortier : M » et une phrase : « Le totem tient. » ou « Le totem s'est effondré. ».
- « Frapper » lance un dé de 1 à 4 et envoie l'action `{ type: "strike", roll }`. La vie baisse du dé, sans passer sous 0. À 0, `phase` vaut `"fallen"`.
- « Réparer » rend 3 points de vie, sans dépasser 12, et coûte 1 mortier. Sans mortier, ou à pleine vie, l'état est renvoyé tel quel.
- « Rejouer » remet l'état de départ.
- Une fois le totem effondré, « Frapper » et « Réparer » ne changent plus rien, même si du code les déclenche. Seul « Rejouer » passe encore. Les deux boutons sont aussi désactivés.
- Un bouton « Règles » affiche ou masque une phrase de règles.
- Tant que le totem tient, une action inconnue lance une erreur.

**Tes contraintes :**

- Le réducteur est pur : il ne modifie pas l'état reçu, et le dé est lancé dans le gestionnaire du clic, jamais dans le réducteur.
- Chaque valeur est rangée dans le hook qui lui convient.
- En développement aussi, un clic sur « Frapper » enlève la valeur d'**un** seul dé.
- Zéro avertissement dans la console, et `npm run lint` sans message.

---

## Scoring

- **Questions 1-2 :** 10 pts chacune (basique)
- **Questions 3-5 :** 15 pts chacune (intermédiaire)
- **Question 6 :** 25 pts (réflexion)
- **Défi bonus :** 30 pts (complet)

**Total :** 120 pts

- ✅ 90+ : Tu as compris ! Va au [Chapitre 8](../08-hooks/README.md)
- ⚠️ 75-89 : Bien, mais relis les sections 2 (« Un réducteur est pur »), 4 (« Le hasard reste dehors »), 5 (« Les états impossibles ») et 6 (« Quand garder `useState` »)
- ❌ < 75 : Relis tout le chapitre

---

## Solutions

Pour que le test reste un vrai test, les solutions ne sont pas sur `main`. Une fois que tu as répondu, consulte `chapitres/07-combat/solutions/test-rapide-solutions.md` sur la branche `solutions-ch7-phase2` (voir [Vérifier tes réponses](../../GETTING_STARTED.md#-vérifier-tes-réponses) pour y accéder).

---

**Prochaine étape :** [Chapitre 8](../08-hooks/README.md), les hooks personnalisés : ton jeu apprend à se souvenir.
