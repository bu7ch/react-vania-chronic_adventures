# Phase 2 Solutions : ANALYZE (Analyser)

> ✋ Ne lis ce fichier qu'**après** avoir fait tes prédictions et testé les huit extraits toi-même.

Chaque extrait a été exécuté dans un projet Vite neuf, **avec le `StrictMode`** du `main.jsx` par défaut, donc en développement. Quand la production se comporte autrement, c'est précisé. Les messages du linter sont ceux de `npx oxlint src/BugN.jsx`, lancé sur l'extrait seul.

Pour chaque extrait : la **prédiction** (ce qui se passe vraiment), l'**explication**, la **correction** complète, et la section du chapitre qui en parle. Les six questions viennent ensuite, puis des pistes pour la Phase 3.

---

## Bug 1 : écrire dans le registre pendant le rendu

### Réponse

**Prédiction :** au chargement, la console affiche **deux** lignes `📜 Registre : guerrier`. Choisis « Mage » : deux lignes `📜 Registre : mage`. Allume la lanterne : encore deux lignes `📜 Registre : mage`, alors que la classe n'a pas bougé. La clé `react-vania:class` est juste (`mage`). Le linter ne dit rien. En production, une ligne au lieu de deux, mais toujours une pour la lanterne. Et si tu recharges, la liste revient sur « Guerrier » et la clé est réécrite `guerrier` : personne ne relit le registre (c'est le sujet du Bug 4).

**Raison courte :** `localStorage.setItem` est dans le **corps** du composant : il s'exécute à chaque rendu, et le rendu doit rester pur. `StrictMode` appelle le composant deux fois pour un seul affichage, et un rendu provoqué par la lanterne réécrit la classe pour rien. Le registre est juste par chance : rien ne garantit qu'un rendu sera vraiment affiché, et ce composant grave chaque ébauche dans la pierre ([section 2, « Pourquoi écrire pendant le rendu est une faute »](../README.md#pourquoi-écrire-pendant-le-rendu-est-une-faute)).

### Correction

L'écriture va dans un effet, avec la seule valeur qu'il lit dans son tableau.

```jsx
import { useEffect, useState } from "react";

export default function Bug1() {
  const [heroClass, setHeroClass] = useState("guerrier");
  const [lanternOn, setLanternOn] = useState(false);

  // ✅ Écrire dans le registre est un effet de bord : après l'affichage, et seulement
  // quand la classe a changé.
  useEffect(() => {
    localStorage.setItem("react-vania:class", heroClass);
    console.log(`📜 Registre : ${heroClass}`);
  }, [heroClass]);

  return (
    <section>
      <label htmlFor="hero-class">Classe</label>
      <select id="hero-class" value={heroClass} onChange={(event) => setHeroClass(event.target.value)}>
        <option value="guerrier">Guerrier</option>
        <option value="mage">Mage</option>
        <option value="voleur">Voleur</option>
      </select>
      <button type="button" onClick={() => setLanternOn(!lanternOn)}>
        {lanternOn ? "Éteindre la lanterne" : "Allumer la lanterne"}
      </button>
    </section>
  );
}
```

Au chargement : deux lignes `📜` (la répétition de `StrictMode`, une seule en production). Puis une par changement de classe, et plus aucune pour la lanterne.

---

## Bug 2 : la dépendance oubliée

### Réponse

**Prédiction :** `10`, puis `9` après une seconde, puis l'écran reste **bloqué à 9**. Le minuteur tourne pourtant toujours (un seul). Le linter signale : *« React Hook useEffect has a missing dependency: 'seconds' »* (`exhaustive-deps`).

**Raison courte :** avec `[]`, l'effet s'exécute au montage, et la fonction du minuteur est créée à ce moment-là. Elle voit le `seconds` du premier rendu, `10`, **pour toujours** : c'est une **fermeture périmée** ([section 4, « La dépendance oubliée »](../README.md#la-dépendance-oubliée)). Chaque seconde, elle demande `setSeconds(10 - 1)`, soit 9. La première fois, l'état passe de 10 à 9. Les fois suivantes, il vaut déjà 9 : rien ne change.

### Correction

La **forme fonction** de `setSeconds` reçoit la valeur la plus récente. L'effet ne lit plus `seconds` : `[]` est complet, et le linter se tait.

```jsx
import { useEffect, useState } from "react";

export default function Bug2() {
  const [seconds, setSeconds] = useState(10);

  useEffect(() => {
    const timerId = setInterval(() => {
      // ✅ La forme fonction reçoit la valeur la plus récente : l'effet ne lit plus `seconds`,
      // le tableau [] est donc complet, et le minuteur n'est installé qu'une fois.
      setSeconds((current) => current - 1);
    }, 1000);
    return () => clearInterval(timerId);
  }, []);

  return <p>Le pont s'effondre dans {seconds} secondes !</p>;
}
```

L'écran défile : 10, 9, 8... avec un seul minuteur. Il passe sous 0 : ce n'est pas demandé ici, la Phase 4 s'en charge.

La correction proposée par le linter marche aussi, mais elle coûte plus cher :

```jsx
import { useEffect, useState } from "react";

export default function Bug2() {
  const [seconds, setSeconds] = useState(10);

  useEffect(() => {
    const timerId = setInterval(() => {
      setSeconds(seconds - 1);
    }, 1000);
    return () => clearInterval(timerId);
  }, [seconds]);

  return <p>Le pont s'effondre dans {seconds} secondes !</p>;
}
```

Avec `[seconds]`, chaque seconde change `seconds`, donc React nettoie l'effet (`clearInterval`) et le relance (`setInterval`) : un minuteur neuf **à chaque seconde**. Ça défile, mais on démonte et remonte l'horloge à chaque battement. Quand une dépendance relance l'effet trop souvent, la bonne question est : l'effet a-t-il vraiment besoin de la lire ? Ici, non.

---

## Bug 3 : le minuteur sans nettoyage

### Réponse

**Prédiction :** l'huile baisse de **2** par seconde, et la console affiche **deux** « 🔥 La torche brûle » par seconde. Range la torche : elle disparaît, mais les « 🔥 » continuent, deux par seconde, pour une torche qui n'existe plus. Ressors-la : elle repart de 100, et la console affiche maintenant **quatre** « 🔥 » par seconde (les deux anciens minuteurs, plus deux nouveaux). L'huile affichée baisse toujours de 2 : les anciens minuteurs travaillent pour une torche démontée. Le linter ne dit rien.

**Raison courte :** l'effet **installe** un minuteur, mais ne renvoie aucun nettoyage. Au montage, la répétition de `StrictMode` joue « installer, nettoyer, installer » : comme rien n'est nettoyé, deux minuteurs tournent. Au démontage, rien ne les arrête ([section 5, « La fonction de nettoyage »](../README.md#la-fonction-de-nettoyage)). En production, un seul minuteur au départ, mais chaque « Ranger » puis « Sortir » en ajoute un : le bug existe aussi, `StrictMode` le montre tout de suite.

### Correction

```jsx
import { useEffect, useState } from "react";

function Torch() {
  const [oil, setOil] = useState(100);

  useEffect(() => {
    const timerId = setInterval(() => {
      console.log("🔥 La torche brûle");
      setOil((current) => current - 1);
    }, 1000);
    // ✅ Le nettoyage éteint la torche : au démontage simulé de StrictMode, et quand on la range.
    return () => clearInterval(timerId);
  }, []);

  return <p>🔥 Huile restante : {oil}</p>;
}

export default function Bug3() {
  const [carried, setCarried] = useState(true);

  return (
    <section>
      <button type="button" onClick={() => setCarried(!carried)}>
        {carried ? "Ranger la torche" : "Sortir la torche"}
      </button>
      {carried && <Torch />}
    </section>
  );
}
```

L'huile baisse d'une unité par seconde, un « 🔥 » par seconde, et plus rien une fois la torche rangée.

---

## Bug 4 : la boucle infinie

### Réponse

**Prédiction :** la fiche `Fiche : Aria, niveau 1` s'affiche, mais la console se remplit de *« Maximum update depth exceeded »*, et la page peut ralentir. Le composant se redessine des centaines de fois. Le linter avait prévenu : `exhaustive-deps` (un effet sans tableau qui appelle un `setState`) et `set-state-in-effect`.

**Raison courte :** l'effet n'a **pas de tableau** : il s'exécute après chaque rendu. Il appelle `setHero` avec `{ name: "Aria", level: 1 }`, et ces accolades **fabriquent un objet neuf** à chaque exécution. Pour React, un nouvel objet est un changement, même avec le même contenu : nouveau rendu, donc effet, donc nouvel objet... ([section 4, « La boucle infinie »](../README.md#la-boucle-infinie)).

**Et avec `[]` ?** La boucle s'arrête, mais le tout premier affichage est `Ouverture du registre...`, puis la fiche arrive au second : un effet s'exécute **après** l'affichage. En plus, rien ne protège `JSON.parse` : un texte illisible dans le registre lancerait une erreur. Ce n'est pas la bonne correction : lire le registre n'est pas un effet.

### Correction

La lecture devient la **valeur de départ** de l'état, par **initialisation paresseuse** ([section 7, « Lire le registre : pas un effet »](../README.md#lire-le-registre--pas-un-effet)).

```jsx
import { useState } from "react";

const defaultHero = { name: "Aria", level: 1 };

// ✅ Lire le registre n'est pas un effet : c'est la valeur de DÉPART de l'état.
// On la calcule une seule fois, avec l'initialisation paresseuse.
function loadHero() {
  try {
    const saved = localStorage.getItem("react-vania:hero");
    if (saved === null) return defaultHero; // première visite
    const parsed = JSON.parse(saved);
    // Il faut un objet : `5` ou `null` ne sont pas des fiches. typeof null vaut aussi
    // "object", d'où le second test.
    return typeof parsed === "object" && parsed !== null ? parsed : defaultHero;
  } catch {
    return defaultHero; // texte illisible
  }
}

export default function Bug4() {
  const [hero] = useState(loadHero);

  return <p>Fiche : {hero.name}, niveau {hero.level}</p>;
}
```

Un seul affichage, juste dès le début : `Fiche : Aria, niveau 1`. Une fiche sauvegardée (par exemple `{"name":"Bran","level":4}`) est relue ; un texte illisible, ou une valeur qui n'est pas un objet, ramène Aria, sans erreur. Plus d'état `null`, plus de message d'attente, plus d'effet.

Le test `typeof parsed === "object" && parsed !== null` compte. Sans lui, un registre qui contient `null` ferait **planter** la fiche : `JSON.parse("null")` renvoie `null`, et lire `hero.name` sur `null` lance une erreur. Avec lui, `null` ou `5` ramènent Aria. Le test reste léger : un tableau passerait (`typeof [1, 2]` vaut aussi `"object"`) et afficherait une fiche vide, sans planter. Le `loadQuests` du Carnet, lui, vérifie la forme exacte avec `Array.isArray`.

---

## Bug 5 : un effet pour une valeur calculable

### Réponse

**Prédiction :** au chargement, deux lignes `🎒 Rendu : 2 potions, 0 pièces d'or`, puis deux lignes `🎒 Rendu : 2 potions, 50 pièces d'or`. La page a **vraiment** affiché `valeur 0`, le temps d'un éclair. Un achat : deux lignes avec `3 potions, 50`, puis deux avec `3 potions, 75`. Deux rendus pour un seul clic (chacun doublé par `StrictMode`). Le linter : *« Calling setState synchronously within an effect can trigger cascading renders »* (`set-state-in-effect`).

**Raison courte :** `value` se calcule entièrement à partir de `potions` : c'est une **valeur dérivée**. L'effet arrive après l'affichage : la page montre d'abord l'ancienne valeur, puis l'effet corrige, et React recommence ([section 6, Piège 1](../README.md#piège-1--stocker-une-valeur-quon-peut-calculer)).

### Correction

```jsx
import { useState } from "react";

export default function Bug5() {
  const [potions, setPotions] = useState(2);
  const value = potions * 25; // ✅ valeur dérivée, calculée pendant le rendu

  console.log(`🎒 Rendu : ${potions} potions, ${value} pièces d'or`);

  return (
    <section>
      <p>Sac : {potions} potions, valeur {value} pièces d'or</p>
      <button type="button" onClick={() => setPotions(potions + 1)}>
        Acheter une potion
      </button>
    </section>
  );
}
```

Un seul rendu (doublé en développement), juste tout de suite : `2 potions, 50 pièces d'or`, puis `3 potions, 75` après un achat.

---

## Bug 6 : l'écouteur sans nettoyage

### Réponse

**Prédiction :** une touche, et le compteur monte de **2**. En production, il monterait de 1. Le linter ne dit rien.

**Raison courte :** comme au Bug 3, mais avec un écouteur. La répétition de `StrictMode` branche l'écouteur, ne le retire pas (pas de nettoyage), et le branche encore : deux fonctions `handleKeyDown` répondent à chaque touche. En production, un seul au départ, mais chaque démontage laisserait le sien branché, et chaque remontage en ajouterait un ([section 5](../README.md#5-le-nettoyage-et-strictmode)).

### Correction

```jsx
import { useEffect, useState } from "react";

export default function Bug6() {
  const [strikes, setStrikes] = useState(0);

  useEffect(() => {
    function handleKeyDown() {
      setStrikes((current) => current + 1);
    }
    window.addEventListener("keydown", handleKeyDown);
    // ✅ On retire la MÊME fonction : un seul écouteur reste branché.
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return <p>⚔️ Appuie sur une touche pour frapper. Coups portés : {strikes}</p>;
}
```

Un coup par touche. `removeEventListener` doit recevoir **la même** fonction que `addEventListener` : c'est pour ça qu'elle est définie dans l'effet, et que le nettoyage la voit.

---

## Bug 7 : un effet pour réagir à un clic

### Réponse

**Prédiction :** au chargement, **avant tout achat**, la bourse affiche `40` (et 0 épée). Après un achat : `10`. En production, elle afficherait `70` au chargement, puis `40`. Le linter : `set-state-in-effect`.

**Raison courte :** l'effet dit « après chaque affichage où `swords` a changé, retire 30 pièces ». Mais un effet s'exécute **toujours au montage** : on paie une épée que personne n'a achetée. En développement, la répétition de `StrictMode` le rejoue : on paie deux fois. Le paiement a une **cause**, le clic : il va dans le gestionnaire du clic ([section 6, Piège 2](../README.md#piège-2--réagir-à-un-clic-dans-un-effet)).

### Correction

```jsx
import { useState } from "react";

export default function Bug7() {
  const [gold, setGold] = useState(100);
  const [swords, setSwords] = useState(0);

  // ✅ L'achat est la cause : on paie dans le gestionnaire du clic.
  function buySword() {
    setSwords(swords + 1);
    setGold(gold - 30);
  }

  return (
    <section>
      <p>Bourse : {gold} pièces d'or · Épées : {swords}</p>
      <button type="button" onClick={buySword}>
        Acheter une épée (30 pièces)
      </button>
    </section>
  );
}
```

`100` au chargement, `70` après un achat, en développement comme en production.

---

## Bug 8 : une prop copiée dans l'état

### Réponse

**Prédiction :** clique sur « Chasser le dragon ». La console affiche d'abord `📋 Détail : Escorter la caravane, 900 pièces d'or` (deux fois), puis `📋 Détail : Chasser le dragon, 900 pièces d'or` (deux fois). La première ligne mélange l'**ancien** titre et la **nouvelle** récompense. Et ce n'est pas qu'un calcul : la page a **vraiment** affiché `📋 Escorter la caravane : 900 pièces d'or`, le temps d'un éclair, avant que l'effet ne corrige. Le linter : `set-state-in-effect`.

**Raison courte :** `title` est une copie de `quest.title`, et la valeur donnée à `useState` ne sert qu'au premier rendu. Quand la prop change, l'état garde l'ancien titre jusqu'à ce que l'effet le recopie, **après** l'affichage. Deux sources de vérité, et un affichage faux entre les deux ([section 6, Piège 3](../README.md#piège-3--copier-une-prop-dans-létat)).

### Correction

```jsx
import { useState } from "react";

const quests = [
  { id: 1, title: "Escorter la caravane", reward: 120 },
  { id: 2, title: "Chasser le dragon", reward: 900 },
];

// ✅ Plus de copie : la prop est déjà à jour à chaque rendu.
function QuestDetail({ quest }) {
  console.log(`📋 Détail : ${quest.title}, ${quest.reward} pièces d'or`);
  return <p>📋 {quest.title} : {quest.reward} pièces d'or</p>;
}

export default function Bug8() {
  const [selected, setSelected] = useState(0);

  return (
    <section>
      {quests.map((quest, index) => (
        <button key={quest.id} type="button" onClick={() => setSelected(index)}>
          {quest.title}
        </button>
      ))}
      <QuestDetail quest={quests[selected]} />
    </section>
  );
}
```

Un seul affichage, juste : `📋 Chasser le dragon : 900 pièces d'or`.

---

## Récapitulatif

| Bug | Ce qu'on voit | Cause | Correction | Le linter le voit ? |
|-----|---------------|-------|------------|---------------------|
| 1 | Deux écritures par rendu, même pour la lanterne | Écriture pendant le rendu | Un effet `[heroClass]` | Non |
| 2 | Bloqué à 9 | Dépendance oubliée, fermeture périmée | La forme fonction `(current) => current - 1` | Oui (`exhaustive-deps`) |
| 3 | Huile −2/s, « 🔥 » après le rangement | Minuteur sans nettoyage | `return () => clearInterval(timerId)` | Non |
| 4 | « Maximum update depth exceeded » | Effet sans tableau, objet neuf à chaque fois | Initialisation paresseuse `useState(loadHero)` | Oui (`exhaustive-deps`, `set-state-in-effect`) |
| 5 | Un affichage avec `0`, deux rendus par clic | Effet pour une valeur dérivée | Calcul pendant le rendu | Oui (`set-state-in-effect`) |
| 6 | Deux coups par touche | Écouteur sans nettoyage | `removeEventListener` avec la même fonction | Non |
| 7 | La bourse paie au chargement | Effet pour réagir à un clic | Payer dans le gestionnaire | Oui (`set-state-in-effect`) |
| 8 | Un affichage avec l'ancien titre | Prop copiée dans l'état | Lire la prop | Oui (`set-state-in-effect`) |

Morale : le linter repère les dépendances et les `setState` dans un effet. Les écritures pendant le rendu et les nettoyages oubliés, c'est **toi** qui les repères : la console, l'onglet Application et la répétition de `StrictMode` sont tes outils.

---

## Q1 : Sans tableau, `[]`, `[seconds]` : quand s'exécute l'effet ?

### Réponse

**Raison courte :**

- **Sans tableau :** après **chaque** rendu, quelle qu'en soit la cause. C'est ce qui fait tourner le Bug 4 en boucle : l'effet appelle `setHero` avec un objet neuf, donc un rendu, donc l'effet, sans fin.
- **`[]` :** seulement au **montage** (deux fois en développement, à cause de la répétition de `StrictMode`).
- **`[seconds]` :** au montage, puis après chaque rendu où `seconds` a changé (avant chaque relance, le nettoyage de la précédente).

Le Bug 2 reste bloqué parce que la fonction du minuteur a été créée **au premier rendu**, avec `seconds = 10`, et n'a jamais été remplacée : `[]` ne relance pas l'effet. Elle demande `setSeconds(9)` chaque seconde. La première fois, l'état change ; ensuite, il vaut déjà 9 et rien ne bouge. La forme fonction, `setSeconds((current) => current - 1)`, reçoit la valeur la plus récente : l'effet n'a plus besoin de lire `seconds`, et `[]` devient complet.

---

## Q2 : Pourquoi le défaut se voit-il tout de suite en développement ?

### Réponse

**Raison courte :** juste après le premier montage, `StrictMode` simule un démontage puis un remontage : « installer, nettoyer, installer ». Sans nettoyage, la deuxième installation **s'ajoute** à la première : deux minuteurs (Bug 3), deux écouteurs (Bug 6). En production, il n'y en a qu'un au chargement, mais chaque vrai démontage suivi d'un remontage (ranger puis ressortir la torche, masquer puis réafficher un panneau) en laisse un de plus. **Le bug existe dans les deux cas** : `StrictMode` le montre tout de suite, au lieu de le laisser apparaître chez tes utilisateurs.

Au camarade qui veut retirer `<StrictMode>` : ça cacherait le symptôme au chargement, pas le bug. Le minuteur fuirait toujours au premier rangement. Écris le nettoyage qui manque : un effet correct supporte « installer, nettoyer, installer » sans que personne ne voie la différence. C'est la règle du chapitre : ne cherche pas à empêcher le double passage.

---

## Q3 : Le registre du Bug 1 est juste. Pourquoi est-ce une faute ?

### Réponse

**Raison courte :** parce que le rendu doit rester **pur**. Ce composant :

- **écrit plus souvent que prévu :** deux fois par affichage en développement, et à chaque rendu, même provoqué par la lanterne, qui n'a rien à voir ;
- **écrit une ébauche :** le rendu n'est qu'une proposition. Si React ne l'utilise pas, le registre a quand même été modifié ;
- **n'est plus prévisible :** un rendu pur peut être appelé, jeté, rappelé sans danger. Celui-là laisse une trace à chaque appel.

Que le résultat soit juste aujourd'hui ne prouve rien : il l'est par chance. Le linter ne voit pas ce genre de faute. C'est **toi** qui la repères, avec la règle « dans le corps d'un composant, on calcule, on n'agit pas ». Pour la vérifier : compte les lignes dans la console (une écriture pour un clic sans rapport, c'est suspect), et regarde la clé dans l'onglet Application.

---

## Q4 : Bugs 5, 7 et 8 : que signifie l'avertissement ?

### Réponse

**Raison courte :** `set-state-in-effect` signale un `setState` appelé **directement** dans le corps d'un effet. Il provoque un second rendu juste après le premier : l'écran affiche d'abord une valeur fausse, puis la bonne. C'est presque toujours le signe que l'effet est inutile.

- **Bug 5 :** la valeur du sac se calcule pendant le rendu, `potions * 25` : une **valeur dérivée**.
- **Bug 7 :** le paiement a une cause, le clic : il va dans le **gestionnaire** `buySword`.
- **Bug 8 :** le titre est déjà dans la prop : on **lit la prop** `quest.title`.

La question à se poser avant d'écrire un effet : **« est-ce que je parle à quelque chose en dehors de React ? »** Pour le sac, l'achat et le détail, la réponse est non. Un minuteur ou un écouteur appellent eux aussi un `setState`, mais dans leur propre fonction, plus tard : le linter les laisse tranquilles, à raison.

---

## Q5 : Pourquoi ne pas lire le registre dans un effet ?

### Réponse

**Raison courte :** un effet s'exécute **après** le premier affichage. Avec `[]`, l'écran montre d'abord `Ouverture du registre...` (ou une valeur par défaut), puis la vraie fiche, au second rendu. Sans tableau, c'est la boucle du Bug 4. Or la fiche lue est la **valeur de départ** de l'état : on en a besoin pour le **premier** rendu.

On la lit donc dans la fonction qui calcule cette valeur de départ, `loadHero`, donnée à `useState`. C'est la seule place où lire le monde extérieur pendant le rendu est permis, car elle n'est appelée qu'une fois.

- `useState(loadHero)` donne **la fonction** à React, qui ne l'appelle qu'au premier rendu (deux fois en développement) : c'est l'**initialisation paresseuse**.
- `useState(loadHero())` exécute `loadHero()` **avant** d'appeler `useState`, à **chaque** rendu. React ignore le résultat après le premier : on relit le registre pour **jeter le résultat** aussitôt.

---

## Q6 : `setItem` à la fin de chaque fonction, plutôt qu'un effet ?

### Réponse

**Raison courte :** ça peut marcher, mais c'est fragile. Arguments :

1. **Trois endroits à tenir à jour, et tous ceux de demain.** Le jour où tu ajoutes `assignQuest` ou une fonction « Tout effacer », il faut penser à y ajouter l'écriture. Un oubli, et le registre décroche de l'écran, sans aucun message. Avec l'effet `[quests]`, n'importe quelle nouvelle fonction est sauvegardée sans rien ajouter.
2. **La vraie règle est une synchronisation.** « Le registre doit toujours refléter l'état, quelle que soit la cause » : c'est la définition d'un effet. Les fonctions disent ce qui change, l'effet dit comment le monde extérieur suit.
3. **La nouvelle liste n'existe pas à la fin de la fonction.** Regarde `addQuest` : la nouvelle liste est calculée **dans** `setQuests((current) => ...)`, et `quests` contient encore l'ancienne à la ligne suivante. Pour l'écrire, il faudrait soit appeler `setItem` **dans** la fonction de mise à jour (qui doit rester pure : `StrictMode` l'appelle deux fois), soit refaire le calcul une seconde fois à côté.

**Un avantage quand même :** sa version n'écrit que lorsqu'une quête change vraiment. L'effet, lui, écrit aussi au montage (deux fois en développement), alors que le registre contient déjà ces quêtes. Pour le Carnet, cette écriture de trop ne coûte presque rien : la sûreté de l'effet vaut bien plus.

---

## Pistes pour la Phase 3

La Phase 3 n'a pas de corrigé unique : ces pistes te servent à comparer ton raisonnement, pas à le remplacer. Les comportements cités ont été vérifiés.

### Partie A : trois façons de sauvegarder le mode d'affichage

Une grille possible (5 = le mieux) :

| Critère | 1 (gestionnaire) | 2 (effet) | 3 (rendu) |
|---------|------------------|-----------|-----------|
| Le rendu reste pur | 5 | 5 | 1 : écrit pendant le rendu |
| Le registre suit **tout** changement | 2 : seulement ce bouton ; chaque nouveau bouton doit répéter la ligne | 5 | 5 |
| Aucune écriture inutile | 5 : aucune au chargement, une par clic | 4 : écrit aussi au montage (deux fois en développement), puis une par clic | 1 : à chaque appel, deux au chargement et deux par clic en développement |
| Reçoit ce que l'écran montre vraiment | 4 : `next` est calculé à part, avant que l'écran ne change | 5 : après le commit | 2 : peut écrire un rendu jeté |
| Facile à comprendre | 4 | 4 | 3 : l'air simple, mais cache la faute |
| **Total** | **20** | **23** | **12** |

Ta grille peut différer, et c'est normal. Ce qui compte : l'approche 3 est clairement la dernière, et tu sais dire pourquoi.

### Partie B : effet ou pas effet ?

| Situation | Effet ? | Où va le code |
|-----------|---------|---------------|
| Titre de l'onglet avec le nombre de quêtes à accomplir | Effet | `useEffect(..., [todo.length])`, sans nettoyage : `document.title` est hors de React |
| Compter les quêtes de difficulté 5 | Pas d'effet | Valeur dérivée, pendant le rendu |
| « Quête ajoutée ! » à l'envoi du formulaire | Pas d'effet | Le gestionnaire de l'envoi |
| Relire le mode d'affichage sauvegardé | Pas d'effet | `useState(loadDisplay)`, initialisation paresseuse |
| Faire baisser le temps restant d'un défi | Effet | `setInterval` dans un effet, `clearInterval` en nettoyage |
| Remettre le filtre sur « Toutes » après un ajout | Pas d'effet | La fonction appelée à l'ajout (le gestionnaire) |
| Fermer un panneau avec Échap, où que soit le focus | Effet | `addEventListener` sur `window`, `removeEventListener` avec la même fonction en nettoyage |
| Retirer 30 pièces à l'achat d'une épée | Pas d'effet | Le gestionnaire du clic (Bug 7) |
| Copier le titre reçu en prop dans un état de `QuestCard` | Pas d'effet | Lire la prop (Bug 8) |
| Écrire la date de la dernière visite à l'ouverture | Effet | `useEffect(..., [])`, sans nettoyage : rejoué en développement, mais le résultat est le même |

### Partie C : garder, corriger ou remplacer ?

| Ce que fait l'effet | Décision |
|---------------------|----------|
| `localStorage.setItem(...)` avec `[quests]` | **Garder** : c'est la synchronisation du Carnet |
| `setTodoCount(...)` avec `[quests]` | **Remplacer** par une valeur dérivée (Bug 5) |
| `setInterval(...)` sans `return`, avec `[]` | **Corriger** : `return () => clearInterval(timerId)`, avec le numéro gardé dans une constante (Bug 3) |
| `document.title = ...` avec `[]` | **Corriger** le tableau : `[todo.length]`. Avec `[]`, le titre reste figé sur sa première valeur, et le linter le signale (`exhaustive-deps`) |
| `setQuests(loadQuests())` avec `[]` | **Remplacer** par `useState(loadQuests)` : sinon, un premier affichage faux et un rendu de plus (Bug 4) |
| `if (justAdded) setMessage(...)` avec `[justAdded]` | **Remplacer** : le message s'écrit dans le gestionnaire de l'envoi (Bug 7) |
| `addEventListener` avec son `removeEventListener`, `[]` | **Garder** : il installe, il nettoie, avec la même fonction |

### Débat

1. L'approche 1 se défend quand la valeur n'a **qu'une seule cause**, stable, et que l'écriture au chargement gêne. Les quêtes du Carnet changent par au moins trois chemins (ajouter, terminer, supprimer), et d'autres viendront : seul l'effet les suit tous (Q6).
2. Au linter : les dépendances (`exhaustive-deps`) et les `setState` directs dans un effet (`set-state-in-effect`). À toi : les écritures pendant le rendu et les nettoyages oubliés. Tes outils : compter les lignes de la console, regarder l'onglet Application, et lire la répétition de `StrictMode` comme un test de tes nettoyages.
3. La lecture « quand X change, fais Y » mène à l'erreur pour la copie d'une prop (B), le compteur `todoCount` (C), le message sur `justAdded` (C) ou l'achat d'une épée (B). Elle tombe juste pour le titre de l'onglet (B) ou la sauvegarde des quêtes (C) : là, Y parle vraiment au monde hors de React.
