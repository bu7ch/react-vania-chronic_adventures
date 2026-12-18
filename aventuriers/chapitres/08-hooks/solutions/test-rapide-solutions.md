# Solutions du test rapide du Chapitre 8 : Les hooks personnalisés, les techniques de l'aventurier

> ✋ Ne lis ce fichier qu'**après** avoir passé le [test rapide](../test-rapide.md). Le barème est dans le test lui-même.

Chaque extrait a été exécuté tel quel, en développement, sous `StrictMode`. Les mauvaises réponses aussi, quand elles décrivent du code. Pour chaque question : la bonne réponse, pourquoi, puis ce qui cloche dans les deux autres.

## Réponses

### Q1 : C
`useCampLog(label, count)`, appelé deux fois. Compare les deux effets. Ce qui est **identique** devient le corps du hook : un `useEffect` et un `console.log`. Ce qui **change** devient ses paramètres : le texte et le nombre ([section 2, « Le geste, en trois temps »](../README.md#le-geste-en-trois-temps)).

```jsx
function useCampLog(label, count) {
  useEffect(() => {
    console.log(label + count);
  }, [label, count]);
}
```

Et dans `Camp`, à la place des deux effets :

```jsx
  useCampLog("Torches : ", torches);
  useCampLog("Cordes : ", ropes);
```

- **A** change ce que la console affiche. Un seul effet, avec deux dépendances, se relance dès que l'**une** des deux change. Ajoute une torche : la console écrit « Torches : 4 » **et** « Cordes : 1 », alors que les cordes n'ont pas bougé.
- **B** oublie que le texte change aussi, d'une copie à l'autre. Resté dans le hook, il vaut pour les deux appels. Ajoute une corde : la console écrit « Torches : 2 ». Ce ne sont pas les clics qu'il faut regarder, ce sont les deux **copies**.

### Q2 : B
`stayPrice` et `useInnTitle`. Regarde à l'intérieur : y a-t-il un appel à un hook ? La première multiplie deux nombres : c'est une simple fonction. La seconde appelle `useEffect` : c'est un hook ([section 3, « Pourquoi pas `useReadSave` ? »](../README.md#pourquoi-pas-usereadsave-)).

- **A** regarde qui se **sert** de la fonction, au lieu de regarder ce qu'elle contient. Et ce nom t'enlèverait quelque chose : `useStayPrice` est appelée dans `handleAsk`, un gestionnaire. Le linter refuse : `React Hook "useStayPrice" is called in function "handleAsk"`...
- **C** invente une règle. Un hook ne renvoie parfois **rien** : c'est le cas de `useSave` ([section 2](../README.md#il-ne-renvoie-rien-et-cest-normal)). Avec le nom `setInnTitle`, le linter refuse le `useEffect` qui est dedans. Et celui qui lit `setInnTitle("Maëlle")` ne devine pas qu'il faut respecter les règles des hooks.

### Q3 : A
`Village : 0`, `Nord : 2`, `Sud : 1`. Compte les appels à `useBell` : un dans `Village`, un dans chaque cloche. Trois appels, donc trois états ([section 4](../README.md#4-chacun-son-état)).

- **B** range l'état « dans le hook ». Mais un hook est une fonction : elle s'exécute, puis se termine. L'état appartient au **composant** qui l'a appelée.
- **C** croit que l'appel du parent additionne ceux de ses enfants. Rien ne fait ce calcul. `Village` a son propre compteur, et personne n'appelle son `ring` : il reste à 0.

Pour afficher le total, `Village` devrait posséder les deux nombres, et les donner aux cloches en props.

### Q4 : B
Seulement « Roncefort », vers 5 s. Au premier clic, un minuteur part pour 3 secondes. À 2 s, `village` change : React lance d'abord le **nettoyage** de l'ancien effet, et `clearTimeout` annule ce minuteur. Puis le nouvel effet en lance un autre, pour 3 secondes entières. 2 + 3 = 5 ([section 5, « Les dépendances exactes »](../README.md#les-dépendances-exactes)).

- **A** est ce que tu verrais **sans** la ligne `return () => clearTimeout(timerId);`. Le nettoyage n'attend pas que `Tower` disparaisse : il passe aussi avant chaque relance de l'effet.
- **C** se trompe deux fois. Le premier minuteur est annulé, donc il ne sonne pas. Et même sans nettoyage, il livrerait « Brumeval » : sa fonction a gardé le `village` du rendu où elle est née.

### Q5 : C
`30 true undefined`. La fusion `{ ...start, ...saved }` pose `start`, puis écrit par-dessus ce qui a été sauvegardé ([section 3, « Lire n'est pas vérifier »](../README.md#lire-nest-pas-vérifier)).

- `gold` est dans la sauvegarde : 30 remplace 5.
- `compass` n'y est pas : la valeur de départ, `true`, reste.
- `boat` y est. L'ancien bateau remplace le nouveau **en entier**, et il n'avait pas de rames. `oars` vaut donc `undefined`.

Pourquoi pas les autres :

- **A** croit que la fusion descend dans `boat`. Les `...` ne regardent que le **premier niveau**.
- **B** oublie la fusion. Ce serait le résultat de `saved` tout seul.

Le remède du cours, quand la **forme** d'un objet change : changer de clé.

### Q6 : A
Aucun hook à écrire. Pose les questions de la [section 6](../README.md#les-questions-dans-lordre), dans l'ordre, pour chaque sujet.

| Sujet | La question qui tranche | Décision |
|-------|--------------------------|----------|
| `coins` | 3. Est-ce que je cherche à **partager** un état ? Oui : `Purse` le lit, `Stall` le change | Il remonte dans `Market`, puis descend en props |
| `price` | 2. Y a-t-il un hook dedans ? Non, et il sert à deux endroits | Une simple fonction, `applePrice(hour)` |
| `rulesOpen` | 4. Se répète-t-il, ou encombre-t-il ? Deux « non » | Il ne bouge pas |

**B est faux.** Trois appels à `useMarket`, donc trois bourses. Achète deux pommes : `Purse` affiche toujours 50 pièces. C'est le piège de la section 4.

**C marche.** Disons-le franchement : à l'écran, elle fait exactement la même chose que A, clic après clic. Si tu l'as choisie, ton marché n'a pas de bug. Elle est refusée pour une autre raison : la consigne demande de suivre les questions de la section 6, et ses deux hooks n'y résistent pas. Cette section les range même parmi les « [trois hooks de trop](../README.md#trois-hooks-de-trop) ».

- `usePrice(hour)` n'appelle aucun hook : c'est un calcul. Avec ce nom, le linter t'interdirait de l'appeler dans un gestionnaire ou dans un `if`.
- `useRules()` ne fait que renommer `useState(false)`. Il n'est utilisé qu'une fois. Le lecteur ouvre un fichier de plus, et y trouve une ligne qu'il connaissait déjà.

Ce que C a de juste, c'est `coins` remonté dans `Market`.

Voici l'organisation A. La règle du prix :

```jsx
function applePrice(hour) {
  return hour >= 20 ? 8 : 12;
}
```

`Market` possède les pièces :

```jsx
function Market() {
  const [coins, setCoins] = useState(50);
  return (
    <>
      <Purse coins={coins} />
      <Sign hour={21} />
      <Stall hour={21} coins={coins} setCoins={setCoins} />
    </>
  );
}
```

Et `Stall` les reçoit. Le reste de son code ne change pas :

```jsx
function Stall({ hour, coins, setCoins }) {
  const [rulesOpen, setRulesOpen] = useState(false);
  const price = applePrice(hour);
```

Dans `Sign`, `price` vient aussi d'`applePrice(hour)`. `Purse` reçoit `coins`.

### Défi bonus

Les deux marmites ont le même état, le même effet et le même départ. Une seule chose change vraiment : la durée. D'où ce hook :

```js
// src/useCountdown.js
import { useEffect, useState } from "react";

export function useCountdown(seconds) {
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (left === 0) return;
    const timerId = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timerId);
  }, [left]);

  function start() {
    setLeft(seconds);
  }

  return { left, start };
}
```

Et le composant, qui l'appelle **deux fois** :

```jsx
// src/CampKitchen.jsx
import { useState } from "react";
import { useCountdown } from "./useCountdown.js";

function CampKitchen() {
  const soup = useCountdown(8);
  const tea = useCountdown(4);
  const [recipeOpen, setRecipeOpen] = useState(false);

  const isFireFree = soup.left === 0 && tea.left === 0;

  return (
    <section>
      <h1>La cuisine du camp</h1>
      <p>{isFireFree ? "Le feu est libre." : "Ça chauffe !"}</p>
      <p>Soupe : {soup.left} s</p>
      <button type="button" onClick={soup.start}>Chauffer la soupe</button>
      <p>Tisane : {tea.left} s</p>
      <button type="button" onClick={tea.start}>Chauffer la tisane</button>
      <button type="button" onClick={() => setRecipeOpen(!recipeOpen)}>Recette</button>
      {recipeOpen && <p>Des orties, de l'eau, de la patience.</p>}
    </section>
  );
}

export default CampKitchen;
```

Les choix, un par un :

- **Le nom dit ce qu'il fait**, pas où il sert. Un compte à rebours ne sait rien de la soupe.
- **La durée est le paramètre.** Le texte, « Soupe » ou « Tisane », reste dans le JSX : c'est de l'affichage.
- **Il renvoie ce qui manque au composant** : le temps restant, et de quoi démarrer. Pas `setLeft`, car `CampKitchen` n'a pas à choisir n'importe quel nombre.
- **Deux appels, deux états.** Les deux marmites chauffent donc en même temps, chacune à son rythme. Ici, la règle de la section 4 t'aide.
- **Le nettoyage et les dépendances n'ont pas changé.** Extraire, c'est déplacer.

Les deux phrases demandées :

- **`recipeOpen`** reste sur place : c'est une ligne de `useState` déjà claire, ni répétée, ni encombrante.
- **`isFireFree`** reste sur place : c'est un calcul, sans hook dedans, utilisé à un seul endroit. Une valeur dérivée.

Ta version diffère ? C'est **une** solution possible. Sont acceptés aussi : un tableau `[left, start]` à la place de l'objet, d'autres noms, ou une durée donnée au départ, avec `start(8)`.

#### Grille de notation du défi bonus (30 pts)

| Critère | Points |
|---------|--------|
| Un hook nommé `use...`, dans son propre fichier, appelé **deux fois** en haut de `CampKitchen` | 6 |
| L'état, l'effet **et** le départ sont dans le hook : plus aucune **logique** répétée dans le composant. Le JSX, lui, peut rester en double | 6 |
| La durée est un paramètre, soit du hook, soit de la fonction de départ qu'il renvoie. Rien d'inutile à côté | 4 |
| Il renvoie ce qui manque au composant : le temps restant et le départ | 4 |
| `clearTimeout` est toujours là, et les dépendances sont exactes | 4 |
| `recipeOpen` et `isFireFree` sont restés dans `CampKitchen`, avec une phrase pour chacun | 4 |
| L'écran se comporte comme avant, la console est vide et `npm run lint` ne signale rien | 2 |
| **Total** | **30** |

Trois cas fréquents, pour noter juste :

- **`useKitchen()`, avec les deux copies dedans.** La répétition a seulement déménagé. 0 aux deux premiers critères.
- **`useCountdown(left, setLeft)`, qui ne contient que l'effet.** Les états et les départs restent répétés dans le composant : 3 points sur 6 au deuxième critère.
- **Un seul appel pour les deux marmites.** Elles partagent alors le même décompte : 0 au premier critère et au dernier.

Pour vérifier ta solution toi-même :

1. Chauffe la soupe, attends deux secondes, puis chauffe la tisane. Une seconde plus tard, lis : soupe 5 s, tisane 3 s, « Ça chauffe ! ».
2. Attends la fin des deux : tout est à 0, et « Le feu est libre. »
3. Pendant que la soupe chauffe, clique de nouveau sur « Chauffer la soupe » : elle repart de 8.
4. Ouvre la recette pendant un décompte : il continue sans sursaut.
5. Retire `clearTimeout`, lance la soupe et attends : tout semble marcher. Relance-la maintenant au milieu du décompte : l'ancien minuteur sonne quand même, et le décompte trébuche. Remets la ligne.
