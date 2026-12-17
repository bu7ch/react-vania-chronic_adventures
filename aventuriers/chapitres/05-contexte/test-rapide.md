# ✅ Test rapide du Chapitre 5

Fais ce test pour vérifier que tu as **vraiment** compris le Chapitre 5.

Temps : 20 min
Difficultés : Facile → Moyen → Difficile

Essaie de **prédire** chaque résultat avant de le tester dans ton projet.

---

## Question 1 (Facile) : Qui ne fait que transporter ?

```jsx
function App() {
  const [gold] = useState(50);
  return <Village gold={gold} />;
}

function Village({ gold }) {
  return <Road gold={gold} />;
}

function Road({ gold }) {
  return <Tavern gold={gold} />;
}

function Tavern({ gold }) {
  return <p>Bourse : {gold} pièces d'or</p>;
}
```

Combien de composants **reçoivent** `gold` en prop **sans s'en servir** pour afficher quoi que ce soit ?

**A)** Aucun : tous ceux qui reçoivent `gold` en ont besoin
**B)** Deux
**C)** Trois : tous ceux qui reçoivent `gold`

---

## Question 2 (Facile) : Le premier réflexe

```jsx
function Frame({ gold }) {
  return (
    <div className="frame">
      <Purse gold={gold} />
    </div>
  );
}

function Purse({ gold }) {
  return <p>Bourse : {gold} pièces d'or</p>;
}
```

`Frame` ne fait que transporter `gold` vers `Purse`. En suivant l'ordre des réflexes du chapitre, que fais-tu **d'abord** ?

**A)** Créer un `GoldContext` et un Provider, tout de suite
**B)** Copier la prop dans un état de `Frame` avec `const [shown] = useState(gold);`
**C)** Faire écrire `<Frame><Purse gold={gold} /></Frame>` par le parent, et laisser `Frame` afficher ses `children`

---

## Question 3 (Moyen) : Quel Provider l'emporte ?

```jsx
const WeatherContext = createContext("soleil");

function Sky() {
  const weather = useContext(WeatherContext);
  return <li>{weather}</li>;
}

function Region({ children }) {
  return <WeatherContext value="pluie">{children}</WeatherContext>;
}

export default function Map() {
  return (
    <ul>
      <WeatherContext value="neige">
        <Region>
          <Sky />
        </Region>
        <Sky />
      </WeatherContext>
    </ul>
  );
}
```

Que montrent les deux lignes de la liste, de haut en bas ?

**A)** `pluie` puis `neige`
**B)** `neige` puis `neige` : le Provider le plus haut a toujours le dernier mot
**C)** `pluie` puis `pluie` : un Provider qui a été rencontré reste actif pour les suivants

---

## Question 4 (Moyen) : Un lecteur sans Provider

```jsx
const LevelContext = createContext(1);

function Badge() {
  const level = useContext(LevelContext);
  return <p>Niveau {level}</p>;
}

function Guild() {
  return (
    <LevelContext value={5}>
      <Badge />
    </LevelContext>
  );
}

export default function Town() {
  return (
    <>
      <Guild />
      <Badge />
    </>
  );
}
```

Que montre `Town` ?

**A)** `Niveau 5` puis `Niveau 5`
**B)** `Niveau 5` puis une erreur, car le deuxième `Badge` n'a pas de Provider
**C)** `Niveau 5` puis `Niveau 1`

---

## Question 5 (Moyen) : La tour qui n'est pas rappelée

```jsx
const AlertContext = createContext("calme");

function AlertProvider({ children }) {
  const [signal, setSignal] = useState("calme");
  return (
    <AlertContext value={signal}>
      <button type="button" onClick={() => setSignal("danger")}>
        Sonner l'alarme
      </button>
      {children}
    </AlertContext>
  );
}

function Wall() {
  return <Watchtower />;
}

function Watchtower() {
  const signal = useContext(AlertContext);
  return <p>Tour : {signal}</p>;
}

export default function Kingdom() {
  return (
    <AlertProvider>
      <Wall />
    </AlertProvider>
  );
}
```

Tu cliques sur « Sonner l'alarme ». Que montre la tour ?

**A)** `Tour : danger` : la tour **lit** le contexte, elle se redessine d'elle-même quand la valeur change
**B)** `Tour : calme` : `Wall` est écrit par `Kingdom`, qui n'a pas changé, donc la tour ne bouge pas
**C)** Une erreur, car `Wall` ne transmet pas `signal` à `Watchtower`

---

## Question 6 (Difficile) : Props, composition ou contexte ?

Voici l'arbre d'une application de guilde. Trois données y circulent :

```
App                    ← possède sortOrder, heroName et la liste de quêtes
 ├─ Toolbar            ← transmet sortOrder à SortButton, son enfant direct
 │   └─ SortButton     ← le seul à utiliser sortOrder
 ├─ Hall
 │   └─ Table
 │       └─ Seat
 │           ├─ Nameplate  ← affiche heroName
 │           └─ Toast      ← affiche heroName
 └─ Frame              ← ne fait que transporter la liste de quêtes vers QuestList
     └─ QuestList      ← le seul à utiliser la liste de quêtes
```

Quelle organisation est la plus raisonnable ?

**A)** Un contexte pour les trois données, pour que tout soit écrit de la même façon partout
**B)** Des props pour les trois : le contexte est une dépendance cachée, donc à éviter, même pour `heroName`
**C)** `sortOrder` en props (un seul niveau à traverser), `heroName` dans un contexte (lu à deux endroits, trois étages plus bas), et la liste de quêtes par composition (`App` écrit `<Frame><QuestList ... /></Frame>`)

---

## 🎯 Défi bonus : le blason du royaume

Écris un petit système de thème :

- un contexte `ThemeContext` dont la valeur est un objet `{ theme, toggleTheme }` ;
- un composant `ThemeProvider` qui retient le thème (`"clair"` au départ) et fournit la valeur à ses `children` ;
- un composant `Crest` qui affiche `Blason clair` ou `Blason sombre` ;
- un composant `ThemeButton` qui bascule entre `"clair"` et `"sombre"` à chaque clic ;
- un `App` qui place `ThemeButton` et `Crest` dans le Provider.

**Tes contraintes :**

- `Crest` et `ThemeButton` ne reçoivent **aucune prop** : ils lisent le contexte.
- Le thème bascule avec la forme fonction (`(current) => ...`).
- Un `Crest` placé **hors** de tout Provider affiche quand même `Blason clair` : donne une **valeur par défaut** à `createContext` qui le permet.

---

## Scoring

- **Questions 1-2 :** 10 pts chacune (basique)
- **Questions 3-5 :** 15 pts chacune (intermédiaire)
- **Question 6 :** 25 pts (réflexion)
- **Défi bonus :** 30 pts (complet)

**Total :** 120 pts

- ✅ 90+ : Tu as compris ! Va au Chapitre 6 *(à venir)*
- ⚠️ 75-89 : Bien, mais relis les sections 4 (« Ce que le contexte fait, et ce qu'il ne fait pas ») et 5 (« Quand ne pas utiliser le contexte »)
- ❌ < 75 : Relis tout le chapitre

---

## Solutions

Pour que le test reste un vrai test, les solutions ne sont pas sur `main`. Une fois que tu as répondu, consulte `chapitres/05-contexte/solutions/test-rapide-solutions.md` sur la branche `solutions-ch5-phase2` (voir [Vérifier tes réponses](../../GETTING_STARTED.md#-vérifier-tes-réponses) pour y accéder).

---

**Prochaine étape :** Chapitre 6 *(à venir)*, `useEffect` et les effets de bord : tes données survivront à un rechargement.
