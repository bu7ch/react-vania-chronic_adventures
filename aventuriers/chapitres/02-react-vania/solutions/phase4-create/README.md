# Phase 4 Solution — CREATE libre : le Bestiaire des héros

> ✋ Ne lis ce dossier qu'**après** avoir affiché tes trois fiches et répondu toi-même aux questions de relecture.

C'est **une** solution de référence, pas la seule bonne réponse. Si ta page respecte les contraintes et que ta console est propre, ton défi est réussi.

## Les fichiers

| Fichier | Rôle |
|---------|------|
| [`App.jsx`](./App.jsx) | Assemble tout, dans un Fragment `<>...</>` |
| [`Header.jsx`](./Header.jsx) | L'en-tête de la taverne |
| [`AragornSheet.jsx`](./AragornSheet.jsx) | Les données d'Aragorn + sa fiche |
| [`GandalfSheet.jsx`](./GandalfSheet.jsx) | Les données de Gandalf + sa fiche |
| [`LegolasSheet.jsx`](./LegolasSheet.jsx) | Les données de Legolas + sa fiche |
| [`GollumSheet.jsx`](./GollumSheet.jsx) | Bonus : un monstre, avec un style différent |
| [`Footer.jsx`](./Footer.jsx) | Le pied de page |

**Pour l'essayer :** copie les sept fichiers `.jsx` dans le dossier `src/` de ton projet (ils remplacent `App.jsx`), avec [`code-demo/index.css`](../../code-demo/index.css) dans `src/index.css`. Puis `npm run dev`.

Ce code a été vérifié : `npm run lint` et `npm run build` passent sans erreur ni avertissement, et le rendu (React 19, mode développement, `<StrictMode>`) ne produit aucun message dans la console.

## Les contraintes, une par une

| Contrainte | Où ? |
|------------|------|
| Au moins 3 composants en plus d'`App` | `Header`, `AragornSheet`, `GandalfSheet`, `LegolasSheet`, `GollumSheet`, `Footer` |
| Au moins un ternaire | `État : {healthPercent > 50 ? ... : ...}` dans chaque fiche, et la couleur de la barre |
| Au moins un `&&` | `🌟 Légende` (niveau > 9) et `⚠️ Santé critique !` (santé ≤ 30 %) |
| Un `style={{ ... }}` calculé à partir des données | La barre : `width` vient de `health / maxHealth`, `backgroundColor` vient de `color` |
| Un Fragment | Dans `App` |
| Zéro avertissement | Vérifié |
| Ni props, ni état, ni `.map()` | Chaque fiche lit **son propre** objet, déclaré dans son fichier |

Ce qui s'affiche :

| Fiche | Emoji | Légende | État | Alerte |
|-------|-------|---------|------|--------|
| Aragorn (niv. 5, 25/100) | ⚔️ | non | Blessé 🩹 | oui, barre couleur braise |
| Gandalf (niv. 10, 90/100) | 🔮 | 🌟 oui | En pleine forme 💪 | non |
| Legolas (niv. 7, 60/100) | 🏹 | non | En pleine forme 💪 | non |
| Gollum (niv. 3, 12/40) | 👹 | non | Hostile 😠 | ⚠️ Ne lui tourne pas le dos. |

## Les choix expliqués

**Un objet par héros, dans le fichier de sa fiche.** Sans props, une fiche ne peut lire que des données qu'elle « voit ». Les ranger à côté du composant qui les utilise évite un fichier de données partagé qu'il faudrait importer partout.

**Les calculs avant le `return`.** `healthPercent` et `roleEmoji` sont calculés en JavaScript normal, au-dessus du JSX. Pour l'emoji, il y a trois cas (guerrier, mage, archer) : un `if / else if` avant le `return` est plus lisible que deux ternaires imbriqués dans le JSX.

**La couleur de la barre.** Chaque héros a sa couleur (`color`). Piège découvert en route : un `style` écrit directement sur la balise l'emporte sur les règles du fichier CSS. Le thème colore la barre en braise quand la fiche contient un `.warning`, mais un `backgroundColor` en ligne écrase cette règle. D'où le ternaire : en santé critique, on reprend la couleur braise du thème (`#ff8f7a`), sinon la couleur du héros.

**Un fichier par composant.** C'est le premier bonus (approche C de la Phase 3). Si tu as tout mis dans un seul `App.jsx` (approche B), c'est tout aussi valable : la consigne principale ne l'exige pas. La version « un seul fichier » de cette solution (on retire les `import` et les `export default`, sauf celui d'`App`) a été vérifiée de la même façon.

**Gollum, le monstre.** Deuxième bonus. Sa fiche n'a pas la même forme : pas d'arme mais un trésor, pas d'état de santé mais une attitude (`isHostile`, un booléen, utilisé dans un ternaire et dans un `&&`), un titre vert et un sous-titre en italique grâce à `style`.

> 💡 « Pas de props » veut dire : tu ne passes pas de données à **tes** composants (`<HeroSheet hero={...} />`). Les attributs des balises HTML (`className`, `style`, `src`...) restent permis : tu les utilises depuis le Chapitre 2.

## Les questions de relecture

### 1. Combien de lignes sont quasi identiques d'une fiche à l'autre ?

Ouvre `AragornSheet.jsx` et `GandalfSheet.jsx` côte à côte. La fonction du composant fait **50 lignes**, et elle est **identique** d'un fichier à l'autre, au nom de l'objet près (`aragorn` / `gandalf`). Seules les valeurs de l'objet changent (7 lignes sur 8 propriétés).

Pour trois héros, ça fait 150 lignes de composant là où une cinquantaine suffiraient. Et ces trois copies doivent rester identiques à la main.

### 2. Pour ajouter un 4e héros, que faut-il faire ? Et un 20e ?

Pour un 4e : copier un fichier de fiche, le renommer (`GimliSheet.jsx`), remplacer le nom de l'objet partout dans le composant (une douzaine d'endroits, en oublier un affiche les données d'un autre héros), changer les valeurs, puis ajouter un `import` et une balise `<GimliSheet />` dans `App`. Soit 4 opérations, dont une source d'erreurs.

Pour un 20e : la même chose, 17 fois. Une vingtaine de fichiers presque identiques, 20 `import` et 20 balises dans `App`. Ce n'est plus tenable.

### 3. Pour changer la mise en page de toutes les fiches (le niveau avant le nom), combien d'endroits modifier ?

**Trois** (une fois par fiche de héros), plus Gollum si tu veux qu'il suive. Et il faut faire **exactement** la même modification à chaque fois : la moindre différence et les fiches ne se ressemblent plus. Avec 20 héros, 20 endroits.

### 4. Qu'aimerais-tu pouvoir faire pour ne pas te répéter ?

Écrire **une seule** fiche, `HeroSheet`, et lui **donner** le héros à afficher au moment où on l'utilise. Quelque chose comme :

```jsx
<HeroSheet hero={aragorn} />
<HeroSheet hero={gandalf} />
<HeroSheet hero={legolas} />
```

Comme une fonction à qui on passe des arguments (Chapitre 1). Et, pour 20 héros, ne même pas écrire 20 lignes : ranger les héros dans un tableau et dire « une fiche pour chaque héros du tableau ».

C'est exactement ce que t'apporte le **Chapitre 3** : les **props** (les arguments d'un composant) et l'affichage de **listes**.
