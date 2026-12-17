# ✅ Test rapide du Chapitre 6

Fais ce test pour vérifier que tu as **vraiment** compris le Chapitre 6.

Temps : 20 min
Difficultés : Facile → Moyen → Difficile

Essaie de **prédire** chaque résultat avant de le tester dans ton projet. Les imports sont omis : chaque extrait utilise `useState` et `useEffect`, importés de `react`.

---

## Question 1 (Facile) : Qui parle en dernier ?

```jsx
function Herald() {
  console.log("Avant useEffect");

  useEffect(() => {
    console.log("Dans l'effet");
  });

  console.log("Après useEffect");

  return <h1>Grand tournoi du royaume</h1>;
}
```

En production (chaque ligne n'apparaît qu'une fois), dans quel ordre la console affiche-t-elle les trois lignes, et où en est l'écran quand « Dans l'effet » s'affiche ?

**A)** `Avant useEffect`, `Dans l'effet`, `Après useEffect` : l'effet s'exécute à sa ligne, avant que le titre n'apparaisse
**B)** `Avant useEffect`, `Après useEffect`, `Dans l'effet` : le titre est déjà à l'écran quand l'effet s'exécute
**C)** `Avant useEffect`, `Après useEffect`, `Dans l'effet` : le titre n'est pas encore à l'écran, l'effet passe juste avant

---

## Question 2 (Facile) : Combien de passages ?

```jsx
function Forge() {
  const [swords, setSwords] = useState(0);
  const [fireLit, setFireLit] = useState(false);

  useEffect(() => {
    console.log(`⚒️ ${swords} épées inscrites au registre`);
    localStorage.setItem("react-vania:swords", JSON.stringify(swords));
  }, [swords]);

  return (
    <>
      <p>Épées forgées : {swords}</p>
      <button type="button" onClick={() => setFireLit(!fireLit)}>
        {fireLit ? "Éteindre le feu" : "Allumer le feu"}
      </button>
      <button type="button" onClick={() => setSwords(swords + 1)}>
        Forger une épée
      </button>
    </>
  );
}
```

En production, tu ouvres la page, tu cliques **trois fois** sur le bouton du feu, puis **une fois** sur « Forger une épée ». Combien de lignes « ⚒️ » la console affiche-t-elle en tout, depuis l'ouverture ?

**A)** Une : après le clic sur « Forger une épée », le seul qui change `swords`
**B)** Deux : une à l'ouverture, puis une après le clic sur « Forger une épée »
**C)** Cinq : une à l'ouverture, puis une après chacun des quatre clics

---

## Question 3 (Moyen) : Le gong qui change de son

```jsx
function Gong({ sound }) {
  useEffect(() => {
    function handleKeyDown() {
      console.log(sound);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sound]);

  return <p>Le gong fait : {sound}</p>;
}

function Temple() {
  const [sound, setSound] = useState("BONG");

  return (
    <>
      <button type="button" onClick={() => setSound("DONG")}>
        Changer le son
      </button>
      <Gong sound={sound} />
    </>
  );
}
```

En développement, sous `StrictMode`, tu cliques sur « Changer le son », puis tu appuies **une fois** sur une touche du clavier. Qu'affiche la console à cet appui ?

**A)** `DONG`, une seule fois : avant de brancher l'écouteur de `DONG`, React a retiré celui de `BONG`
**B)** `BONG` puis `DONG` : chaque son a son écouteur, et le nettoyage ne les retire qu'au démontage
**C)** `BONG`, une seule fois : l'écouteur branché au montage garde la valeur qu'il a vue en premier

---

## Question 4 (Moyen) : Le phare allumé deux fois

```jsx
function Lighthouse() {
  const [turns, setTurns] = useState(0);

  useEffect(() => {
    console.log("💡 Le phare s'allume");
    const timerId = setInterval(() => {
      setTurns((current) => current + 1);
    }, 1000);
    return () => {
      console.log("🌑 Le phare s'éteint");
      clearInterval(timerId);
    };
  }, []);

  return <p>Tours de lumière : {turns}</p>;
}
```

En développement, au chargement, la console affiche « 💡 Le phare s'allume », « 🌑 Le phare s'éteint », puis à nouveau « 💡 Le phare s'allume ». Que montre l'écran trois secondes plus tard, et que faut-il en penser ?

**A)** `Tours de lumière : 3`. C'est la répétition de `StrictMode`, et le nettoyage la rend invisible : rien à corriger
**B)** `Tours de lumière : 6`. Deux phares tournent ensemble : retire `<StrictMode>` pour n'en garder qu'un seul
**C)** `Tours de lumière : 3`, mais le doublon trahit un défaut : ajoute une variable qui empêche l'effet de s'exécuter deux fois

---

## Question 5 (Moyen) : La bourse qui relit le registre

```jsx
function loadGold() {
  console.log("📖 Lecture du registre");
  const saved = localStorage.getItem("react-vania:gold");
  return saved === null ? 100 : JSON.parse(saved);
}

function Treasury() {
  const [gold, setGold] = useState(loadGold());

  useEffect(() => {
    localStorage.setItem("react-vania:gold", JSON.stringify(gold));
  }, [gold]);

  return (
    <button type="button" onClick={() => setGold((current) => current + 10)}>
      Bourse : {gold} pièces d'or
    </button>
  );
}
```

Le registre est vide. En production, tu ouvres la page et tu cliques **trois fois** sur la bourse. Combien de lignes « 📖 » la console affiche-t-elle en tout, et que montre la bourse ?

**A)** Une ligne, et `Bourse : 130 pièces d'or` : la valeur de départ ne sert qu'au premier rendu, donc `loadGold` ne s'exécute qu'une fois
**B)** Quatre lignes, et `Bourse : 130 pièces d'or` : `loadGold()` s'exécute à chaque appel du composant, et React jette le résultat
**C)** Quatre lignes, et `Bourse : 100 pièces d'or` : à chaque rendu, `useState` reprend la valeur que lui renvoie `loadGold()`

---

## Question 6 (Difficile) : Quels effets garder ?

```jsx
function Expedition({ heroCount, startDay }) {
  const [day, setDay] = useState(startDay);
  const [rations, setRations] = useState(0);
  const [journal, setJournal] = useState("");

  // Effet 1
  useEffect(() => {
    setRations(heroCount * 3 * day);
  }, [heroCount, day]);

  // Effet 2
  useEffect(() => {
    document.title = `Expédition : jour ${day}`;
  }, [day]);

  // Effet 3
  useEffect(() => {
    if (day > 0) {
      setJournal(`Jour ${day} : le camp est levé.`);
    }
  }, [day]);

  return (
    <section>
      <p>Jour {day} · Rations consommées : {rations}</p>
      <button type="button" onClick={() => setDay(day + 1)}>
        Lever le camp
      </button>
      <p>{journal}</p>
    </section>
  );
}
```

L'application affiche `<Expedition heroCount={4} startDay={3} />` : une expédition de quatre héros, reprise au jour 3. Voici ce qu'on attend d'elle :

- l'onglet du navigateur montre le jour en cours, dès l'ouverture de la page ;
- les rations consommées (3 par héros et par jour) sont justes à chaque affichage ;
- le journal annonce un nouveau jour **seulement** quand on clique sur « Lever le camp ».

Quels effets ont leur place dans un `useEffect` ? Pour les autres, le code va ailleurs.

**A)** Les trois : chacun remet une valeur d'accord avec `day` quand il change, c'est justement le rôle d'un effet
**B)** Les effets 2 et 3 : le titre et le journal réagissent au jour qui passe, et les rations se calculent pendant le rendu
**C)** Seulement l'effet 2 : les rations se calculent pendant le rendu, et le journal s'écrit dans le gestionnaire du clic

---

## 🎯 Défi bonus : la garde de nuit

Écris un composant `NightWatch` :

- il affiche « Torches allumées : N » et un bouton « Allumer une torche » qui ajoute 1 à N ;
- N **survit au rechargement** : range-le dans le registre sous la clé `"react-vania:torches"`. Si la clé est absente, si son texte est illisible ou si la valeur relue n'est pas un nombre, N repart de 0 (`typeof valeur === "number"` vaut `true` seulement si `valeur` est un nombre) ;
- le titre de l'onglet affiche « 🔥 N torches », dès l'ouverture de la page ;
- un bouton « Monter la garde » / « Quitter la garde » affiche ou masque un composant `Guard`, qui montre « Garde depuis X s ». X part de 0 chaque fois qu'on monte la garde, et augmente d'une seconde par seconde.

**Tes contraintes :**

- Le registre est **relu** par initialisation paresseuse et **écrit** dans un effet.
- Chaque `useEffect` a un commentaire juste au-dessus : avec quoi il synchronise le composant, pourquoi ce tableau de dépendances, et ce que défait son nettoyage (ou pourquoi il n'en a pas).
- Aucun `setState` appelé directement dans le corps d'un effet.
- En développement aussi, X augmente d'**une** seule seconde par seconde, et quitter la garde arrête le minuteur.
- Zéro avertissement dans la console, et `npm run lint` sans message.

---

## Scoring

- **Questions 1-2 :** 10 pts chacune (basique)
- **Questions 3-5 :** 15 pts chacune (intermédiaire)
- **Question 6 :** 25 pts (réflexion)
- **Défi bonus :** 30 pts (complet)

**Total :** 120 pts

- ✅ 90+ : Tu as compris ! Va à la passe sur l'interface, puis au Chapitre 7 *(à venir)*
- ⚠️ 75-89 : Bien, mais relis les sections 5 (« Le nettoyage et `StrictMode` ») et 6 (« Quand **ne pas** utiliser d'effet »)
- ❌ < 75 : Relis tout le chapitre

---

## Solutions

Pour que le test reste un vrai test, les solutions ne sont pas sur `main`. Une fois que tu as répondu, consulte `chapitres/06-effets/solutions/test-rapide-solutions.md` sur la branche `solutions-ch6-phase2` (voir [Vérifier tes réponses](../../GETTING_STARTED.md#-vérifier-tes-réponses) pour y accéder).

---

**Prochaine étape :** une passe sur l'interface pour donner fière allure à ton Carnet, puis le Chapitre 7 *(à venir)*.
