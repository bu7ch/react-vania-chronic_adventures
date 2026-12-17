# Phase 2 Solutions — ANALYZE (Analyser)

> ✋ Ne lis ce fichier qu'**après** avoir écrit tes propres prédictions. Le but n'est pas d'avoir juste du premier coup, mais de comprendre pourquoi tu t'es trompé quand c'est le cas.

Chaque extrait a été exécuté dans un projet Vite + React 19, en mode développement (`npm run dev`), avec `<StrictMode>` comme dans `main.jsx`. Les affichages et les messages cités ci-dessous sont ceux observés.

Pour les bugs 1 à 4 : `const heroes = [{ id: 1, name: "A" }, { id: 2, name: "B" }];`

---

## Bug 1 : la `key` oubliée

### Réponse

**Prédiction :** la liste s'affiche normalement (A, B), **mais** la console affiche un avertissement :

```
Each child in a list should have a unique "key" prop.

Check the render method of `HeroList`.
```

**Raison courte :** chaque élément produit par un `.map()` doit porter une `key`. Sans elle, React affiche quand même la liste, mais il ne peut plus savoir quel `<li>` correspond à quel héros quand la liste change. Il te prévient.

### Correction

```jsx
function HeroList() {
  return (
    <ul>
      {heroes.map((hero) => (
        <li key={hero.id}>{hero.name}</li>
      ))}
    </ul>
  );
}
```

Un avertissement n'empêche pas la page de s'afficher. C'est justement pour ça qu'il faut garder la console ouverte (F12) : sinon, tu ne le vois jamais.

---

## Bug 2 : des accolades sans `return`

### Réponse

**Prédiction :** la liste est **vide**. La page affiche un `<ul></ul>` sans rien dedans, et la console ne dit **rien** : ni erreur, ni avertissement.

**Raison courte :** après la flèche `=>`, les accolades `{ }` ouvrent un **bloc de code**. Le `<li>` est bien fabriqué, puis jeté : aucun `return` ne le renvoie. La fonction renvoie donc `undefined` pour chaque héros, et `.map()` produit `[undefined, undefined]`. React n'affiche rien pour `undefined`.

### Démonstration en JavaScript pur

```javascript
[1, 2].map((x) => { x * 2 });   // [undefined, undefined]
[1, 2].map((x) => x * 2);       // [2, 4]
```

### Correction

Deux versions possibles :

```jsx
// ✅ Parenthèses : le résultat est renvoyé automatiquement
{heroes.map((hero) => (
  <li key={hero.id}>{hero.name}</li>
))}

// ✅ Accolades ET return
{heroes.map((hero) => {
  return <li key={hero.id}>{hero.name}</li>;
})}
```

C'est le bug le plus traître des huit : rien ne te prévient. Si une liste reste vide alors que ton tableau est plein, regarde d'abord ce qui suit la flèche.

---

## Bug 3 : la `key` au mauvais endroit

### Réponse

**Prédiction :** la liste s'affiche (A, B), **mais** la console affiche le même avertissement qu'au Bug 1 :

```
Each child in a list should have a unique "key" prop.

Check the render method of `HeroList`.
```

**Raison courte :** la `key` doit être sur l'**élément le plus extérieur renvoyé par le `.map()`**. Ici, le `.map()` renvoie des `<HeroCard />`, et ce sont eux qui n'ont pas de clé. Le `key={name}` écrit à l'intérieur de `HeroCard` ne sert à rien : à cet endroit, il n'y a pas de liste, seulement un `<li>` tout seul.

### Correction

```jsx
function HeroCard({ name }) {
  return <li>{name}</li>;   // plus de key ici
}

function HeroList() {
  return (
    <ul>
      {heroes.map((hero) => (
        <HeroCard key={hero.id} name={hero.name} />
      ))}
    </ul>
  );
}
```

Au passage, on prend `hero.id` plutôt que `name` : un `id` est fait pour être unique, un nom ne l'est pas forcément.

---

## Bug 4 : `key={Math.random()}`

### Réponse

**Prédiction :** la liste s'affiche (A, B) et la console ne montre **aucun avertissement**. Pourtant, c'est un vrai bug.

**Raison courte :** une bonne clé est **unique** et **stable**. `Math.random()` est unique, mais pas stable : il donne une nouvelle valeur à chaque rendu. À chaque fois que React redessine la liste, il voit des clés qu'il ne connaît pas. Il en conclut que tous les héros sont nouveaux : il **jette** tous les `<li>` de la page et les **recrée** de zéro.

### Démonstration

On a affiché la liste deux fois de suite et comparé le premier `<li>` de la page avant et après :

| Clé | Le premier `<li>` est-il le même élément après le 2e rendu ? |
|-----|-------------------------------------------------------------|
| `key={Math.random()}` | ❌ non : il a été détruit et recréé |
| `key={hero.id}` | ✅ oui : React l'a gardé |

Sur deux lignes de texte, tu ne vois pas la différence. Sur une vraie application, ça coûte cher : une liste plus lente, et surtout, tout ce que l'élément contenait est perdu. Exemple : un champ de saisie dans une fiche se vide à chaque rendu. Tu verras ce genre de dégât dès que tes composants auront un **état** (Chapitre 4).

### Correction

```jsx
{heroes.map((hero) => (
  <li key={hero.id}>{hero.name}</li>
))}
```

> 💡 La console du navigateur ne dit rien, mais le **linter** (un outil qui relit ton code et signale les erreurs probables) le repère. Dans un projet créé avec un Vite récent, `npm run lint` signale `Math.random` comme une « fonction impure » appelée pendant le rendu. Il signale aussi les `key` oubliées des Bugs 1 et 3. Lance-le de temps en temps.

---

## Bug 5 : modifier une prop

### Réponse

**Prédiction :** l'application **plante**. La page reste blanche et la console affiche :

```
TypeError: Cannot assign to read only property 'name' of object '#<Object>'
```

**Raison courte :** les props sont en **lecture seule**. En développement, React « gèle » l'objet `props` qu'il passe à ton composant : toute tentative de modification provoque une erreur. Comme rien ne l'attrape, React abandonne tout l'affichage.

### Attention : en production, ça ne plante pas

Ce gel n'existe qu'en mode développement. Dans la version construite pour la production (`npm run build`), l'objet n'est pas gelé : on a vérifié que la même page affiche alors « Hacked », sans aucune erreur. Le bug est toujours là, il est seulement devenu silencieux. C'est pour ça que la règle est « un composant **ne modifie jamais** ses props », et pas « ça plante, donc on ne le fait pas ».

### Correction

Un composant lit ses props, il ne les réécrit pas :

```jsx
function Card({ name }) {
  return <p>{name}</p>;
}
```

Si tu as besoin d'une valeur transformée, crée une **nouvelle** constante, sans toucher à la prop :

```jsx
function Card({ name }) {
  const shout = name.toUpperCase();
  return <p>{shout}</p>;
}
```

Et si la donnée doit vraiment changer au fil du temps, ce n'est plus une prop : c'est un **état** (Chapitre 4).

---

## Bug 6 : `level="5"`

### Réponse

**Prédiction :** pas d'erreur, pas d'avertissement, mais la page affiche :

```
Niveau suivant : 51
```

**Raison courte :** `level="5"` passe une **chaîne de caractères**, le texte `"5"`. En JavaScript, `"5" + 1` ne fait pas une addition mais une **concaténation** (on colle les deux bouts) : `"51"`.

### Correction

```jsx
function App() {
  return <Level level={5} />;   // affiche : Niveau suivant : 6
}
```

Règle à retenir : **si ce n'est pas du texte, mets des accolades.**

---

## Bug 7 : une prop oubliée

### Réponse

**Prédiction :** pas d'erreur, pas d'avertissement, mais la page affiche :

```
Aragorn (niveau )
```

**Raison courte :** `App` ne passe pas de `level`. Dans `HeroCard`, `level` vaut donc `undefined`, et React n'affiche rien pour `undefined`. Il reste les parenthèses vides.

### Correction

Deux corrections possibles, selon ce que tu veux :

```jsx
// 1. Passer la prop oubliée
<HeroCard name="Aragorn" level={5} />

// 2. Prévoir une valeur par défaut dans la signature
function HeroCard({ name, level = 1 }) {
  return <p>{name} (niveau {level})</p>;
}
// <HeroCard name="Aragorn" /> affiche : Aragorn (niveau 1)
```

La valeur par défaut ne remplace pas la prop : elle sert de filet quand on ne la donne pas. Si tu passes `level={5}`, c'est bien 5 qui s'affiche.

---

## Bug 8 : `.sort()` sur le tableau d'origine

### Réponse

**Prédiction :** pas d'erreur, pas d'avertissement. La liste triée est juste (Gandalf, Aragorn, Frodon), mais la dernière ligne est fausse :

```
1. Gandalf
2. Aragorn
3. Frodon
Premier de la liste d'origine : Gandalf
```

On attendait « Aragorn », le premier du tableau tel qu'il est écrit.

**Raison courte :** `.sort()` **modifie le tableau sur lequel on l'appelle**, puis le renvoie. `sorted` et `heroes` sont donc **le même tableau**, et l'original a été réordonné. Tout le reste du code qui utilise `heroes` voit désormais l'ordre trié.

### Démonstration en JavaScript pur

```javascript
const sorted = heroes.sort((a, b) => b.level - a.level);
console.log(sorted === heroes);   // true : c'est le même tableau
console.log(heroes[0].name);      // "Gandalf"
```

### Correction

On trie une **copie** :

```jsx
function App() {
  const sorted = [...heroes].sort((a, b) => b.level - a.level);
  return (
    <>
      <ol>{sorted.map((h) => <li key={h.id}>{h.name}</li>)}</ol>
      <p>Premier de la liste d'origine : {heroes[0].name}</p>
    </>
  );
}
// La dernière ligne affiche maintenant : Premier de la liste d'origine : Aragorn
```

`[...heroes]` fabrique un nouveau tableau avec les mêmes héros dedans. `.sort()` réordonne ce nouveau tableau et laisse `heroes` intact.

---

## Bilan des huit bugs

| Bug | Ce qu'on voit à l'écran | Ce que dit la console |
|-----|-------------------------|-----------------------|
| 1 | La liste | ⚠️ avertissement `key` |
| 2 | Une liste vide | Rien |
| 3 | La liste | ⚠️ avertissement `key` |
| 4 | La liste | Rien (mais `npm run lint` le signale) |
| 5 | Page blanche | ❌ `TypeError` (en développement) |
| 6 | `Niveau suivant : 51` | Rien |
| 7 | `Aragorn (niveau )` | Rien |
| 8 | Liste juste, « Premier » faux | Rien |

Six bugs sur huit ne laissent **aucune trace** dans la console du navigateur. La console aide, mais elle ne remplace pas la lecture attentive de ton code et de ce qui s'affiche.

---

## Q1 : Que reçoit réellement un composant quand on écrit `<HeroCard name="Aragorn" level={5} />` ?

### Réponse

**Un seul argument : un objet** qui contient toutes les props. React appelle ta fonction à peu près comme ceci :

```jsx
HeroCard({ name: "Aragorn", level: 5 });
```

C'est le Chapitre 1 : une fonction qui reçoit un objet en paramètre. La signature `function HeroCard({ name, level })` est simplement du **destructuring** appliqué à cet objet. Ces deux versions font exactement la même chose :

```jsx
function HeroCard(props) {
  return <p>{props.name}, niveau {props.level}</p>;
}

function HeroCard({ name, level }) {
  return <p>{name}, niveau {level}</p>;
}
```

Deux détails :

- `key` n'arrive **pas** dans cet objet. C'est une information pour React, pas pour ton composant.
- Ce qu'on écrit entre `<HeroCard>` et `</HeroCard>` arrive dans le même objet, sous le nom `children`.

---

## Q2 : Quelle différence entre `level="5"` et `level={5}` ?

### Réponse

- `level="5"` : des guillemets, donc une **chaîne de caractères** : le texte `"5"`.
- `level={5}` : des accolades, donc une **expression JavaScript** : le nombre `5`.

**La différence se voit dès qu'on calcule avec la valeur.** Afficher `{level}` donne « 5 » dans les deux cas. Mais :

```javascript
"5" + 1     // "51" (concaténation de texte)
5 + 1       // 6    (addition)
"5" === 5   // false (un texte n'est pas un nombre)
```

C'est exactement le Bug 6. Elle se voit aussi dans une comparaison stricte (`level === 5` est faux si `level` vaut `"5"`).

---

## Q3 : À quoi sert `key` ? Qu'est-ce qui rend une clé « bonne » ?

### Réponse

**À quoi elle sert :** quand une liste change (ajout, suppression, nouvel ordre), React doit savoir **quel élément de la page correspond à quelle donnée**, pour ne mettre à jour que ce qui a changé. La `key` est l'identifiant qui fait ce lien d'un rendu à l'autre.

**Une bonne clé est :**

1. **unique** parmi les éléments de la même liste (deux frères n'ont pas la même clé) ;
2. **stable** : la même donnée garde la même clé à chaque rendu.

Le meilleur choix est presque toujours un `id` qui vient de tes données (`key={hero.id}`).

| Clé | Unique ? | Stable ? | Verdict |
|-----|----------|----------|---------|
| `hero.id` | ✅ | ✅ | Le bon choix |
| `hero.name` | ⚠️ tant que deux héros n'ont pas le même nom | ✅ | Fragile |
| `index` | ✅ | ⚠️ seulement si la liste ne change jamais d'ordre ni de taille | Acceptable dans ce seul cas |
| `Math.random()` | ✅ | ❌ change à chaque rendu | Jamais (Bug 4) |

---

## Q4 : Pourquoi `.map()` ne pose-t-il pas le même problème que `.sort()` sur le tableau d'origine ?

### Réponse

Parce que `.map()` **ne modifie pas** le tableau sur lequel on l'appelle : il **fabrique un nouveau tableau** avec les résultats. `.filter()` fait pareil. `.sort()`, lui, réordonne le tableau d'origine **sur place** et le renvoie.

```javascript
const names = heroes.map((hero) => hero.name);
console.log(names === heroes);   // false : un nouveau tableau
console.log(heroes[0].name);     // "Aragorn" : l'original n'a pas bougé

const sorted = heroes.sort((a, b) => b.level - a.level);
console.log(sorted === heroes);  // true : le même tableau, réordonné
```

D'où l'habitude : `[...heroes].sort(...)`. On copie d'abord, on trie la copie.

Petite astuce : si tu tries **juste après** un `.filter()`, la copie est déjà faite, puisque `.filter()` renvoie un nouveau tableau. `heroes.filter(...).sort(...)` ne touche donc pas à `heroes`.

---

## Q5 : Un enfant (`HeroCard`) peut-il modifier la donnée de son parent (`App`) ? Pourquoi est-ce voulu ?

### Réponse

**Non.** Les données descendent du parent vers l'enfant, par les props, et les props sont en **lecture seule** (Bug 5). L'enfant peut les lire et les afficher, pas les changer.

**Pourquoi c'est voulu :**

- **On sait toujours d'où vient une donnée.** Elle appartient au composant qui la crée (ici `App`). Si elle est fausse, il n'y a qu'un seul endroit à regarder.
- **Un composant reste prévisible.** Avec les mêmes props, `HeroCard` affiche toujours la même chose. Il ne peut pas abîmer en douce la donnée utilisée par trois autres composants.
- **React sait quand redessiner.** Si n'importe quel enfant pouvait modifier les données dans son coin, React ne saurait pas qu'il faut mettre l'écran à jour.

Comment un enfant fera-t-il, alors, pour demander un changement (par exemple via un bouton « Terminer ») ? Le parent gardera la donnée dans un **état** et passera à l'enfant une **fonction** à appeler. C'est le Chapitre 4.

---

## Q6 : Dans `{heroes.map((hero) => ( ... ))}`, que se passe-t-il si tu remplaces les `( )` par des `{ }` sans ajouter de `return` ?

### Réponse

**Rien ne s'affiche**, et sans le moindre message dans la console. C'est le Bug 2.

**Raison courte :** avec des parenthèses, la flèche renvoie automatiquement ce qu'il y a dedans (retour implicite). Avec des accolades, elle ouvre un bloc de code, et un bloc ne renvoie rien sans `return` explicite. La fonction renvoie `undefined` pour chaque élément, `.map()` produit un tableau de `undefined`, et React n'affiche rien pour `undefined`.

```jsx
(hero) => ( <li key={hero.id}>{hero.name}</li> )            // ✅ renvoie le <li>
(hero) => { <li key={hero.id}>{hero.name}</li>; }           // ❌ renvoie undefined
(hero) => { return <li key={hero.id}>{hero.name}</li>; }    // ✅ renvoie le <li>
```

La version avec accolades et `return` est utile quand tu veux préparer quelque chose avant de renvoyer l'élément (une constante, un calcul).
