# ✅ Test rapide du Chapitre 8

Fais ce test pour vérifier que tu as **vraiment** compris le Chapitre 8.

Temps : 20 min, plus 15 à 20 min pour le défi bonus
Difficultés : Facile → Moyen → Difficile

Essaie de **prédire** chaque résultat avant de le tester dans ton **projet d'essai**, pas dans `mon-rpg`. Les imports sont omis : importe de `react` les hooks que l'extrait utilise (`useState`, `useEffect`). La fonction `readSave` vient de ton fichier `save.js`.

---

## Question 1 (Facile) : Le carnet du camp

```jsx
function Camp() {
  const [torches, setTorches] = useState(3);
  const [ropes, setRopes] = useState(1);

  useEffect(() => {
    console.log("Torches : " + torches);
  }, [torches]);

  useEffect(() => {
    console.log("Cordes : " + ropes);
  }, [ropes]);

  return (
    <>
      <button type="button" onClick={() => setTorches(torches + 1)}>
        Ajouter une torche
      </button>
      <button type="button" onClick={() => setRopes(ropes + 1)}>
        Ajouter une corde
      </button>
    </>
  );
}
```

Tu veux remplacer les deux effets par un hook `useCampLog`, sans rien changer à ce que la console affiche. Quel hook écris-tu ?

**A)** `useCampLog(torches, ropes)`, appelé une fois : un seul effet écrit les deux lignes, avec les dépendances `[torches, ropes]`
**B)** `useCampLog(count)`, appelé deux fois : seul le nombre change au fil des clics, donc le texte `"Torches : "` reste dans le hook
**C)** `useCampLog(label, count)`, appelé deux fois : le texte et le nombre diffèrent d'une copie à l'autre, donc ce sont les paramètres

---

## Question 2 (Facile) : Deux fonctions à baptiser

```jsx
function functionA(nights, withHorse) {
  return nights * (withHorse ? 7 : 5);
}

function functionB(guestName) {
  useEffect(() => {
    document.title = "Auberge : " + guestName;
  }, [guestName]);
}

function Inn() {
  const [price, setPrice] = useState(0);
  functionB("Maëlle");

  function handleAsk() {
    setPrice(functionA(3, true));
  }

  return (
    <button type="button" onClick={handleAsk}>
      Prix du séjour : {price}
    </button>
  );
}
```

`functionA` et `functionB` sont des noms provisoires. Comment les renommes-tu ?

**A)** `useStayPrice` et `useInnTitle` : toutes les deux servent à un composant, donc toutes les deux commencent par `use`
**B)** `stayPrice` et `useInnTitle` : seule la seconde appelle un hook, donc elle seule commence par `use`
**C)** `stayPrice` et `setInnTitle` : un hook renvoie toujours quelque chose, et la seconde ne renvoie rien

---

## Question 3 (Moyen) : Les cloches du village

```jsx
function useBell() {
  const [rings, setRings] = useState(0);

  function ring() {
    setRings(rings + 1);
  }

  return { rings, ring };
}

function Bell({ name }) {
  const { rings, ring } = useBell();

  return (
    <button type="button" onClick={ring}>
      {name} : {rings}
    </button>
  );
}

function Village() {
  const { rings } = useBell();

  return (
    <>
      <p>Village : {rings}</p>
      <Bell name="Nord" />
      <Bell name="Sud" />
    </>
  );
}
```

Tu cliques **deux fois** sur la cloche « Nord », puis **une fois** sur la cloche « Sud ». Que montre l'écran ?

**A)** `Village : 0`, `Nord : 2`, `Sud : 1` : il y a trois appels à `useBell`, donc trois états séparés
**B)** `Village : 3`, `Nord : 3`, `Sud : 3` : l'état est rangé dans `useBell`, donc tous ceux qui l'appellent lisent le même
**C)** `Village : 3`, `Nord : 2`, `Sud : 1` : chaque cloche a son état, et l'appel du parent réunit ceux de ses enfants

---

## Question 4 (Moyen) : Le corbeau messager

```jsx
function useRaven(village) {
  const [delivered, setDelivered] = useState("nulle part");

  useEffect(() => {
    if (village === null) return;

    const timerId = setTimeout(() => {
      setDelivered(village);
    }, 3000);
    return () => clearTimeout(timerId);
  }, [village]);

  return delivered;
}

function Tower() {
  const [village, setVillage] = useState(null);
  const delivered = useRaven(village);

  return (
    <>
      <p>Message livré : {delivered}</p>
      <button type="button" onClick={() => setVillage("Brumeval")}>
        Vers Brumeval
      </button>
      <button type="button" onClick={() => setVillage("Roncefort")}>
        Vers Roncefort
      </button>
    </>
  );
}
```

Tu cliques sur « Vers Brumeval ». Deux secondes plus tard, tu cliques sur « Vers Roncefort », puis tu ne touches plus à rien. On compte les secondes depuis le **premier** clic. Quels villages s'affichent, et quand ?

**A)** « Brumeval » vers 3 s, puis « Roncefort » vers 5 s : chaque clic lance son minuteur, et le nettoyage attend que `Tower` disparaisse
**B)** Seulement « Roncefort », vers 5 s : quand `village` change, le premier minuteur est annulé, et un nouveau part de zéro
**C)** Seulement « Roncefort », vers 3 s : le premier minuteur continue, et il lit la dernière valeur de `village` au moment où il sonne

---

## Question 5 (Moyen) : Le bateau d'hier

```js
// Hier, l'ancienne version du jeu a rangé cette partie :
localStorage.setItem(
  "essai-08:bateau",
  JSON.stringify({ gold: 30, boat: { name: "La Loutre", sails: 1 } })
);

// Aujourd'hui, le jeu a deux nouveautés : `compass`, et `oars` dans `boat`.
const start = {
  gold: 5,
  compass: true,
  boat: { name: "La Loutre", sails: 2, oars: 4 },
};

const saved = readSave("essai-08:bateau", start);
const game = { ...start, ...saved };

console.log(game.gold, game.compass, game.boat.oars);
```

Qu'affiche la console ?

**A)** `30 true 4` : la fusion complète tout ce qui manque, dans la partie comme à l'intérieur de `boat`
**B)** `30 undefined undefined` : la partie relue remplace `start` en entier, donc les deux nouveautés manquent
**C)** `30 true undefined` : la fusion garde `compass`, mais l'ancien `boat` remplace le nouveau en entier

---

## Question 6 (Difficile) : Faut-il un hook au marché ?

```jsx
function Stall({ hour }) {
  const [coins, setCoins] = useState(50);
  const [rulesOpen, setRulesOpen] = useState(false);
  const price = hour >= 20 ? 8 : 12;

  function handleBuy() {
    if (coins >= price) setCoins(coins - price);
  }

  return (
    <section>
      <button type="button" onClick={handleBuy}>
        Acheter une pomme ({price} pièces)
      </button>
      <button type="button" onClick={() => setRulesOpen(!rulesOpen)}>
        Règles
      </button>
      {rulesOpen && <p>Ni échange, ni crédit.</p>}
    </section>
  );
}

function Sign({ hour }) {
  const price = hour >= 20 ? 8 : 12;
  return <p>Aujourd'hui, la pomme est à {price} pièces.</p>;
}

function Purse() {
  return <p>Bourse : ? pièces</p>;
}

function Market() {
  return (
    <>
      <Purse />
      <Sign hour={21} />
      <Stall hour={21} />
    </>
  );
}
```

Voici ce qu'on veut du marché :

- `Purse` affiche les pièces qui restent, et suit chaque achat fait dans `Stall` ;
- la règle du prix est recopiée dans `Stall` et dans `Sign` : elle doit s'écrire une seule fois ;
- le panneau des règles marche déjà, et ne concerne que `Stall`.

Pose-toi les questions de la section 6, dans l'ordre, pour `coins`, `price` et `rulesOpen`. Quelle organisation choisis-tu ?

**A)** `coins` remonte dans `Market`, le prix devient une fonction `applePrice(hour)`, et `rulesOpen` ne bouge pas : aucun hook à écrire
**B)** Un hook `useMarket(hour)` réunit `coins`, `price` et `rulesOpen`, et les trois composants l'appellent : le marché n'a qu'une logique
**C)** `coins` remonte dans `Market`, le prix devient un hook `usePrice(hour)`, et `rulesOpen` un hook `useRules()` : chaque sujet a son nom

---

## 🎯 Défi bonus : la cuisine du camp

Ce composant marche. Copie-le dans ton projet d'essai, et joue avec avant d'y toucher.

```jsx
function CampKitchen() {
  const [soupLeft, setSoupLeft] = useState(0);
  const [teaLeft, setTeaLeft] = useState(0);
  const [recipeOpen, setRecipeOpen] = useState(false);

  useEffect(() => {
    if (soupLeft === 0) return;
    const timerId = setTimeout(() => setSoupLeft(soupLeft - 1), 1000);
    return () => clearTimeout(timerId);
  }, [soupLeft]);

  useEffect(() => {
    if (teaLeft === 0) return;
    const timerId = setTimeout(() => setTeaLeft(teaLeft - 1), 1000);
    return () => clearTimeout(timerId);
  }, [teaLeft]);

  function startSoup() {
    setSoupLeft(8);
  }

  function startTea() {
    setTeaLeft(4);
  }

  const isFireFree = soupLeft === 0 && teaLeft === 0;

  return (
    <section>
      <h1>La cuisine du camp</h1>
      <p>{isFireFree ? "Le feu est libre." : "Ça chauffe !"}</p>
      <p>Soupe : {soupLeft} s</p>
      <button type="button" onClick={startSoup}>Chauffer la soupe</button>
      <p>Tisane : {teaLeft} s</p>
      <button type="button" onClick={startTea}>Chauffer la tisane</button>
      <button type="button" onClick={() => setRecipeOpen(!recipeOpen)}>Recette</button>
      {recipeOpen && <p>Des orties, de l'eau, de la patience.</p>}
    </section>
  );
}
```

Extrais-en **un seul** hook, celui qui est utile. À toi de trouver son nom, ses paramètres et ce qu'il renvoie.

**Tes contraintes :**

- Le hook a son propre fichier, et `CampKitchen` l'utilise à la place de toute la **logique** répétée : les états, les effets et les fonctions de départ.
- L'écran et les boutons font exactement la même chose qu'avant. La soupe et la tisane peuvent chauffer en même temps, chacune à son rythme.
- Ce qui ne mérite pas de hook reste dans `CampKitchen`. Écris en une phrase, pour `recipeOpen` puis pour `isFireFree`, pourquoi tu n'y as pas touché.
- Zéro avertissement dans la console, et `npm run lint` sans message.

---

## Scoring

- **Questions 1-2 :** 10 pts chacune (basique)
- **Questions 3-5 :** 15 pts chacune (intermédiaire)
- **Question 6 :** 25 pts (réflexion)
- **Défi bonus :** 30 pts (complet)

**Total :** 120 pts

- ✅ 90+ : Tu as compris ! Va au Chapitre 9 *(à venir)*
- ⚠️ 75-89 : Bien, mais relis les sections 2 (« Extraire son premier hook : `useSave` »), 3 (« Un hook ou une simple fonction ? »), 4 (« Chacun son état »), 5 (« Le tour du monstre : un effet dans un hook ») et 6 (« Quand ne pas écrire de hook »)
- ❌ < 75 : Relis tout le chapitre

---

## Solutions

Pour que le test reste un vrai test, les solutions ne sont pas sur `main`. Une fois que tu as répondu, consulte `chapitres/08-hooks/solutions/test-rapide-solutions.md` sur la branche `solutions-ch8-phase2` (voir [Vérifier tes réponses](../../GETTING_STARTED.md#-vérifier-tes-réponses) pour y accéder).

---

**Prochaine étape :** le Chapitre 9, le jeu complet *(à venir)*.
