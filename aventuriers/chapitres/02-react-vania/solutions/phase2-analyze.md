# Phase 2 Solutions — ANALYZE (Analyser)

> ✋ Ne lis ce fichier qu'**après** avoir prédit, expliqué et corrigé chaque bug toi-même.

Tous les extraits ci-dessous ont été exécutés dans un projet Vite React (React 19, Vite 8), rendus par `App` sous `<StrictMode>`. Les messages cités sont ceux réellement obtenus. Selon ta version, la formulation exacte peut varier un peu, mais le sens reste le même.

Pour t'y retrouver, il existe trois familles de problèmes :

| Famille | Quand ? | Ce que tu vois |
|---------|---------|----------------|
| **Erreur de syntaxe** | Vite n'arrive pas à transformer ton JSX | Écran d'erreur de Vite dans le navigateur, message dans le terminal. Rien de ta page ne s'affiche. |
| **Erreur au rendu** | React appelle ton composant et ne sait pas quoi faire du résultat | Page blanche, erreur rouge dans la console. |
| **Avertissement / affichage bizarre** | Le code tourne, mais pas comme prévu | La page s'affiche, avec un message dans la console ou un résultat inattendu. |

---

## Bug 1 : deux éléments sans parent

```jsx
function HeroSheet() {
  return (
    <h2>Aragorn</h2>
    <p>Niveau 5</p>
  );
}
```

### Réponse

**Prédiction :** erreur de syntaxe, la page ne s'affiche pas.

**Pourquoi :** règle 1, un composant renvoie **un seul** élément racine. Ici, il y en a deux côte à côte. Vite refuse de transformer le fichier :

```
Adjacent JSX elements must be wrapped in an enclosing tag.
Help: Did you want a JSX fragment `<>...</>`?
```

Pense au JSX comme à une valeur : `return` ne peut renvoyer qu'**une** valeur à la fois, pas deux.

### Correction

```jsx
function HeroSheet() {
  return (
    <>
      <h2>Aragorn</h2>
      <p>Niveau 5</p>
    </>
  );
}
```

Une `<div>` marche aussi. Le Fragment a l'avantage de ne rien ajouter dans la page (voir Q2).

---

## Bug 2 : `class` au lieu de `className`

```jsx
function HeroSheet() {
  return <div class="card">Aragorn</div>;
}
```

### Réponse

**Prédiction :** la page s'affiche correctement, mais la console affiche une erreur en rouge.

**Pourquoi :** règle 3. `class` est un mot réservé de JavaScript, React attend `className`. React est tolérant : il pose quand même la classe sur la `<div>` (la carte a bien son style), mais il te prévient :

```
Invalid DOM property `class`. Did you mean `className`?
```

C'est le piège du bug « qui marche quand même ». Une console propre est une des conditions de validation de la quête : ne laisse jamais ce message.

### Correction

```jsx
function HeroSheet() {
  return <div className="card">Aragorn</div>;
}
```

---

## Bug 3 : balise `<img>` non fermée

```jsx
function HeroSheet() {
  return (
    <div>
      <img src="/hero.png" alt="Aragorn">
      <p>Aragorn</p>
    </div>
  );
}
```

### Réponse

**Prédiction :** erreur de syntaxe, la page ne s'affiche pas.

**Pourquoi :** règle 2, en JSX **toutes** les balises se ferment. En HTML, `<img>` seul est accepté. En JSX, Vite croit que `<img>` est ouverte et cherche son `</img>`. Il trouve `</div>` à la place :

```
Expected corresponding JSX closing tag for 'img'.
```

Le message pointe la ligne du `</div>` : l'erreur se signale souvent **après** l'endroit où elle a été commise. Remonte toujours un peu au-dessus de la ligne indiquée.

### Correction

```jsx
function HeroSheet() {
  return (
    <div>
      <img src="/hero.png" alt="Aragorn" />
      <p>Aragorn</p>
    </div>
  );
}
```

(Si tu n'as pas de fichier `public/hero.png`, le navigateur affiche une image cassée avec le texte « Aragorn » : ce n'est plus un problème de JSX, juste un fichier absent.)

---

## Bug 4 : composant en minuscule

```jsx
function heroCard() {
  return <p>Aragorn</p>;
}

function App() {
  return <div><heroCard /></div>;
}
```

### Réponse

**Prédiction :** la page s'affiche mais « Aragorn » n'apparaît pas. Pas de plantage, mais deux messages en rouge dans la console.

**Pourquoi :** règle de la majuscule. `<heroCard />` commence par une minuscule, donc React le prend pour une **balise HTML** nommée `heroCard`, pas pour ta fonction. Ta fonction n'est jamais appelée. Le navigateur crée une balise inconnue `<herocard>`, vide. La console dit :

```
<heroCard /> is using incorrect casing. Use PascalCase for React components, or lowercase for HTML elements.
The tag <heroCard> is unrecognized in this browser. If you meant to render a React component, start its name with an uppercase letter.
```

Indice bonus : `npm run lint` signale aussi `Function 'heroCard' is declared but never used`. Normal, puisque personne ne l'appelle.

### Correction

```jsx
function HeroCard() {
  return <p>Aragorn</p>;
}

function App() {
  return <div><HeroCard /></div>;
}
```

Il faut renommer **la fonction et la balise**.

---

## Bug 5 : un `if` dans les accolades

```jsx
const hero = { health: 20 };

function HeroSheet() {
  return (
    <div>
      {if (hero.health < 30) { <p>Blessé</p> }}
    </div>
  );
}
```

### Réponse

**Prédiction :** erreur de syntaxe, la page ne s'affiche pas.

**Pourquoi :** règle 5, les accolades du JSX acceptent une **expression** (quelque chose qui produit une valeur), pas une **instruction**. `if` est une instruction. Vite bloque sur le mot `if` :

```
Unexpected token
```

Le message est vague, mais il pointe exactement le `if`.

### Correction

Ici, on veut « afficher quelque chose OU rien » : c'est le travail de `&&`.

```jsx
function HeroSheet() {
  return (
    <div>
      {hero.health < 30 && <p>Blessé</p>}
    </div>
  );
}
```

Autre correction possible : garder le `if`, mais **avant** le `return`, là où on écrit du JavaScript normal.

```jsx
function HeroSheet() {
  let status = null;
  if (hero.health < 30) {
    status = <p>Blessé</p>;
  }

  return <div>{status}</div>;
}
```

Les deux affichent `<p>Blessé</p>` avec `health: 20`.

---

## Bug 6 : `style` écrit comme une chaîne

```jsx
function HeroSheet() {
  return <div style="color: red">Aragorn</div>;
}
```

### Réponse

**Prédiction :** pas d'erreur de syntaxe, mais une erreur au rendu : page blanche.

**Pourquoi :** règle 6, en JSX l'attribut `style` prend un **objet**, pas une chaîne comme en HTML. Le fichier se transforme sans souci (une chaîne est une valeur valide), mais React plante en essayant de l'appliquer :

```
The `style` prop expects a mapping from style properties to values, not a string.
For example, style={{marginRight: spacing + 'em'}} when using JSX.
```

L'application entière disparaît de l'écran, pas seulement cette `<div>`.

### Correction

```jsx
function HeroSheet() {
  return <div style={{ color: "red" }}>Aragorn</div>;
}
```

---

## Bug 7 : afficher un objet entier

```jsx
const hero = { name: "Aragorn", level: 5 };

function HeroSheet() {
  return <p>Nom : {hero}</p>;
}
```

### Réponse

**Prédiction :** erreur au rendu, page blanche.

**Pourquoi :** règle 4. React sait afficher du texte, des nombres et des éléments JSX. Un objet, non : faut-il afficher le nom ? le niveau ? les deux ? dans quel ordre ? React refuse de deviner :

```
Objects are not valid as a React child (found: object with keys {name, level}).
```

Le message est utile : il liste les clés de l'objet, donc les propriétés que tu peux afficher.

### Correction

```jsx
function HeroSheet() {
  return <p>Nom : {hero.name}</p>;
}
```

---

## Bug 8 : le `0` orphelin

```jsx
const potions = 0;

function Inventory() {
  return <div>{potions && <p>Tu as des potions</p>}</div>;
}
```

### Réponse

**Prédiction :** aucune erreur, aucun avertissement. Mais la page affiche un **« 0 »** tout seul.

**Pourquoi :** `a && b` renvoie `a` si `a` est « falsy » (`false`, `0`, `""`, `null`, `undefined`), sinon `b`. Ici `potions && ...` vaut donc `0`. Et React sait afficher le nombre `0` : il l'affiche. Le HTML obtenu est `<div>0</div>`.

Avec `potions = 3`, tout semble marcher (`<p>Tu as des potions</p>` s'affiche). C'est pour ça que ce bug est sournois : il n'apparaît que quand la valeur tombe à zéro.

### Correction

Donne à `&&` un vrai booléen à gauche :

```jsx
function Inventory() {
  return <div>{potions > 0 && <p>Tu as des potions</p>}</div>;
}
```

Avec `potions = 0`, la `<div>` est maintenant vide. Si tu veux un message dans les deux cas, c'est un ternaire :

```jsx
function Inventory() {
  return (
    <div>
      {potions > 0 ? <p>Tu as {potions} potions</p> : <p>Plus aucune potion</p>}
    </div>
  );
}
```

---

## Questions de compréhension

### Q1 : Pourquoi un composant doit-il commencer par une majuscule ? Que se passe-t-il sinon ?

#### Réponse

**Raison courte :** c'est le seul indice qu'a React pour distinguer **ta fonction** d'une **balise HTML**. Minuscule = balise HTML. Majuscule = composant à appeler.

Sinon, React crée une balise HTML portant ce nom et n'appelle jamais ta fonction (voir Bug 4) : rien ne s'affiche à sa place, et la console signale « incorrect casing ».

L'inverse est aussi vrai. Si ton composant s'appelle `Header`, alors `<header />` et `<Header />` ne font pas la même chose :

```jsx
function Header() {
  return <p>Mon composant Header</p>;
}

function App() {
  return (
    <>
      {/* une balise HTML <header>, vide */}
      <header />
      {/* ta fonction : affiche le paragraphe */}
      <Header />
    </>
  );
}
```

Résultat dans la page : `<header></header><p>Mon composant Header</p>`.

---

### Q2 : Quelle est la différence entre `<div>...</div>` et `<>...</>` comme parent ? Dans quel cas préférer le second ?

#### Réponse

**Raison courte :** les deux satisfont la règle « un seul parent ». Mais la `<div>` **existe** dans la page, le Fragment **disparaît** : ses enfants sont posés directement dans le parent du composant.

```jsx
function WithDiv() {
  return (
    <div>
      <h2>Aragorn</h2>
      <p>Niveau 5</p>
    </div>
  );
}

function WithFragment() {
  return (
    <>
      <h2>Aragorn</h2>
      <p>Niveau 5</p>
    </>
  );
}
```

HTML obtenu :

```html
<!-- WithDiv -->
<div><h2>Aragorn</h2><p>Niveau 5</p></div>

<!-- WithFragment -->
<h2>Aragorn</h2><p>Niveau 5</p>
```

**Préfère le Fragment** quand le parent ne sert qu'à respecter la règle : `App` qui assemble `Header`, `HeroSheet` et `Footer`, par exemple. Tu évites d'empiler des `<div>` inutiles qui compliquent le HTML et peuvent casser une mise en page CSS.

**Garde une vraie balise** quand tu as besoin d'une boîte : pour lui donner une classe (`<section className="card">`), un style, ou un sens (`<header>`, `<footer>`). Un Fragment ne peut pas recevoir de `className`.

---

### Q3 : Qu'est-ce que le navigateur reçoit réellement : du JSX ou autre chose ? Qui fait la conversion ?

#### Réponse

**Raison courte :** le navigateur ne reçoit **jamais** de JSX : il ne le comprend pas. **Vite** (avec le plugin React) transforme chaque balise JSX en un **appel de fonction** JavaScript, avant d'envoyer le fichier au navigateur.

Ce JSX :

```jsx
const el = (
  <section className="card">
    <h2>{hero.name}</h2>
  </section>
);
```

devient, une fois transformé par Vite (sortie réelle, mise en forme) :

```javascript
import { jsx as _jsx } from "react/jsx-runtime";

const el = _jsx("section", {
  className: "card",
  children: _jsx("h2", { children: hero.name }),
});
```

Tu vois au passage pourquoi le JSX a ses règles :

- **un seul parent** : un `return` renvoie **un** appel de fonction, donc une seule valeur ;
- **`className`** : les attributs deviennent les clés d'un objet JavaScript ;
- **les accolades** : `{hero.name}` est recopié tel quel, c'est du JavaScript ;
- **la majuscule** : `<h2>` devient la chaîne `"h2"`, alors que `<Header />` deviendrait `_jsx(Header, {})`, avec ta fonction elle-même.

---

### Q4 : Dans `style={{ width: "25%" }}`, que représente chaque paire d'accolades ?

#### Réponse

**Raison courte :** les accolades **extérieures** ouvrent la fenêtre JavaScript du JSX (règle 4). Les accolades **intérieures** sont la syntaxe d'un **objet** JavaScript (Chapitre 1).

```jsx
//   ┌── 1res accolades : « je passe en JavaScript »
//   │┌─ 2es accolades : « voici un objet »
<div style={{ width: "25%" }} />
```

La preuve : tu peux sortir l'objet dans une variable. Il ne reste alors qu'une paire d'accolades.

```jsx
const barStyle = { width: "25%" };

<div style={barStyle} />
```

Ce n'est donc pas une syntaxe spéciale « double accolade » : c'est un objet passé dans une fenêtre JavaScript.

---

### Q5 : Pourquoi ne peut-on pas écrire un `if` entre accolades dans le JSX ? Quelles sont les deux alternatives ?

#### Réponse

**Raison courte :** les accolades attendent une **expression**, c'est-à-dire quelque chose qui **produit une valeur**. `if` est une **instruction** : elle fait quelque chose, mais ne vaut rien. Souviens-toi de Q3 : `{...}` devient la valeur d'une propriété (`children: ...`). On ne peut pas écrire `children: if (...) {...}` en JavaScript, donc on ne peut pas l'écrire en JSX (voir Bug 5).

Les deux alternatives sont des **expressions** :

```jsx
// 1. Le ternaire : choisir entre DEUX affichages
<p>État : {hero.health > 50 ? "En pleine forme 💪" : "Blessé 🩹"}</p>

// 2. && : afficher quelque chose OU rien
{hero.health <= 30 && <p className="warning">⚠️ Santé critique !</p>}
```

Et n'oublie pas : le `if` reste permis **avant** le `return`, pour préparer une valeur qu'on affiche ensuite entre accolades (voir la deuxième correction du Bug 5).

---

## Conclusion

Retiens le réflexe : **erreur de syntaxe** (écran Vite, rien ne s'affiche), **erreur au rendu** (page blanche, console rouge) ou **comportement bizarre** (ça s'affiche, mais mal). Savoir dans quelle famille tombe un bug, c'est déjà savoir où chercher. 🗡️
