# Solutions du test rapide du Chapitre 5 : Le contexte, la voix du royaume

> ✋ Ne lis ce fichier qu'**après** avoir passé le [test rapide](../test-rapide.md). Le barème est dans le test lui-même.

## Réponses

### Q1 : B
`Village` et `Road` reçoivent `gold` et le transmettent tel quel, sans l'afficher : ce sont deux messagers, c'est le *prop drilling*. `Tavern` s'en sert (elle l'affiche). `App` ne le reçoit pas : il le **possède**, dans son état.

### Q2 : C
L'ordre des réflexes du chapitre : **props d'abord, composition ensuite, contexte en dernier**. Avec C, le parent écrit lui-même `<Purse gold={gold} />` et le glisse dans `Frame`, qui affiche ses `children` : `Frame` n'a plus rien à transporter. A marcherait aussi, mais c'est le dernier recours, quand la composition ne suffit plus : ici, elle suffit. B ne change que le **nom** de la prop : `Frame` la transporte toujours.

### Q3 : A
Chaque lecteur entend le Provider **le plus proche au-dessus de lui**. Le premier `Sky` est dans `Region`, dont le Provider (`pluie`) est plus proche que celui de `WeatherMap` (`neige`). Le second `Sky` est hors de `Region` : il n'entend que `neige`. Un Provider ne vaut que pour ce qu'il enveloppe, pas pour les composants écrits après lui.

### Q4 : C
Le premier `Badge` est dans le Provider de `Guild` : `Niveau 5`. Le second n'a aucun Provider au-dessus de lui : il reçoit la **valeur par défaut**, celle donnée à `createContext(1)`. Pas d'erreur : un lecteur sans Provider n'est pas une faute pour React. Seul un hook de lecture comme `useQuests()` lance une erreur, parce que **tu** l'as écrit pour ça.

### Q5 : A
`Watchtower` **lit** le contexte : quand la `value` du Provider change, elle se redessine d'elle-même, où qu'elle soit. B décrit bien `Wall` : il est écrit par `Kingdom` et arrive dans `AlertProvider` en `children`, donc il n'est **pas** rappelé quand seul l'état du Provider change. Mais ça n'empêche pas la tour, qui lit le contexte, de se redessiner (Chapitre 5, section 4, Règle 2). C oublie que le contexte sert justement à se passer des props.

### Q6 : C
Chaque donnée a son outil :

- `sortOrder` ne traverse qu'**un** niveau (`Toolbar` vers son enfant direct) : une prop est claire et ne coûte rien.
- `heroName` est lu à **deux** endroits, loin de `App`, en traversant trois composants (`Hall`, `Table`, `Seat`), et la composition ne peut pas l'atteindre (`App` ne peut pas écrire le contenu de `Hall`, `Table` et `Seat`) : c'est le cas du contexte.
- La liste de quêtes ne fait que **traverser** `Frame` : le parent écrit `<Frame><QuestList ... /></Frame>`, et `Frame` n'a plus rien à porter.

A met tout dans des contextes : dépendances cachées, composants liés à leur Provider, sans aucun gain pour `sortOrder` ni pour `Frame`. B fait porter `heroName` par `Hall`, `Table` et `Seat`, trois messagers qui n'en font rien : c'est exactement le *prop drilling* que le contexte évite.

### Défi bonus

```jsx
import { createContext, useContext, useState } from "react";

// La valeur par défaut a la MÊME forme que la vraie valeur : { theme, toggleTheme }.
// Hors de tout Provider, Crest lit donc "clair", et le bouton ne fait rien sans planter.
const ThemeContext = createContext({ theme: "clair", toggleTheme: () => {} });

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("clair");

  function toggleTheme() {
    // Forme fonction : le nouveau thème dépend de l'ancien.
    setTheme((current) => (current === "clair" ? "sombre" : "clair"));
  }

  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}

// Aucune prop : Crest et ThemeButton vont chercher ce qu'il leur faut dans le contexte.
export function Crest() {
  const { theme } = useContext(ThemeContext);
  return <p>Blason {theme}</p>;
}

export function ThemeButton() {
  const { toggleTheme } = useContext(ThemeContext);
  return (
    <button type="button" onClick={toggleTheme}>
      Changer de blason
    </button>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ThemeButton />
      <Crest />
    </ThemeProvider>
  );
}
```

Pourquoi cette valeur par défaut ? Un `Crest` hors de tout Provider doit afficher `Blason clair`. Avec `createContext(null)`, il lirait `null`, et `const { theme } = null` planterait. Ici, aucun oubli à détecter : la valeur par défaut est **utile**, comme pour le `DisplayContext` du Carnet. Une valeur par défaut `{ theme: "clair" }`, sans `toggleTheme`, est acceptable aussi : hors du Provider, le bouton recevrait `undefined` comme `onClick` et ne ferait simplement rien. Par contre, un hook de lecture qui lance une erreur sans Provider ne respecte pas la dernière contrainte.

#### Grille de notation du défi bonus (30 pts)

| Critère | Points |
|---------|--------|
| `ThemeContext` est créé **hors** de tout composant, avec une valeur par défaut qui permet à un `Crest` sans Provider d'afficher `Blason clair` | 6 |
| `ThemeProvider` retient le thème dans un état (`"clair"` au départ) et fournit `{ theme, toggleTheme }` à ses `children` | 8 |
| `toggleTheme` utilise la forme fonction `(current) => ...` | 4 |
| `Crest` et `ThemeButton` n'ont **aucune** prop : ils lisent le contexte avec `useContext` | 6 |
| `App` place `ThemeButton` et `Crest` dans le Provider ; le blason passe de clair à sombre, puis revient à clair ; la console reste vide | 6 |
| **Total** | **30** |

Pour vérifier ta solution toi-même : clique deux fois (clair, sombre, clair), puis affiche un `<Crest />` seul, en dehors de `<ThemeProvider>` (il doit dire `Blason clair`).
