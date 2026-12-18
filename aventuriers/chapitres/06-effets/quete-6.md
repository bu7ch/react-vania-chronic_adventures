# 🗡️ Quête 6 : Le Carnet qui se souvient

## Objectif global

Donner une mémoire au Carnet de quêtes : il doit survivre au rechargement de la page, et afficher l'heure de la taverne. Ensuite traquer des effets fautifs, décider quand un effet a sa place et quand il n'en a pas, et ajouter seul au Carnet un défi chronométré qui s'arrête toujours proprement.

**Durée estimée :** 4-5 heures
**Difficulté :** Facile → Moyen → Moyen → Difficile
**Prérequis :** avoir lu le [Chapitre 6](./README.md) et terminé la [Quête 5](../05-contexte/quete-5.md).

> 🎯 **Règle d'or :** tape le code toi-même. Tu as lu le chemin dans le README : en Phase 1, refais-le **sans regarder** [`projets-exemples/carnet-memoire/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/06-effets/projets-exemples/carnet-memoire) ni les extraits de la section 7. Compare seulement une fois la Phase 1 finie.

---

## Phase 1 : CREATE (Créer) — 60-75 min

Ton point de départ est le Carnet oublieux, [`projets-exemples/carnet-oublieux/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/06-effets/projets-exemples/carnet-oublieux) : le Carnet d'arrivée du Chapitre 5. Tu vas le rendre persistant, étape par étape, puis lui ajouter une horloge.

### Étape 1 : Installer le Carnet oublieux et constater l'oubli

Crée un nouveau projet Vite (comme au Chapitre 2) et remplace son `src/index.css` par [celui du cours](../02-react-vania/code-demo/index.css). Copie ensuite les onze fichiers de `carnet-oublieux/` dans `src/` (son `App.jsx` et son `App.css` remplacent ceux du gabarit). Lance `npm run dev`.

Ajoute une quête, termine-en une autre, puis recharge la page (F5). Tout est revenu comme au départ.

Ouvre maintenant les outils de développement du navigateur (F12). Dans Chrome ou Edge, onglet **Application**, puis **Local Storage** ; dans Firefox, onglet **Stockage**, puis **Stockage local**. Clique sur l'adresse de ton projet : le registre est vide. Garde cet onglet sous la main, il te servira à chaque étape.

### Étape 2 : Écrire le registre

Dans `QuestsProvider.jsx` :

1. Au-dessus du composant, déclare une constante `STORAGE_KEY` qui vaut `"react-vania:quests"`.
2. Dans `QuestsProvider`, ajoute un `useEffect` qui écrit les quêtes dans le registre, avec `localStorage.setItem`, la clé et `JSON.stringify(quests)`.
3. Choisis son tableau de dépendances avec la règle du chapitre : toute valeur du composant que l'effet lit.
4. Au-dessus de l'effet, écris en commentaire pourquoi c'est un effet, et pas une ligne dans le corps du composant.

**Comment tester :** dans l'onglet Application, la clé `react-vania:quests` apparaît, avec tes trois quêtes écrites en JSON. Ajoute, termine, supprime : le texte suit chaque changement.

Puis ajoute une quête et recharge la page. La quête est perdue, et le texte de la clé est redevenu celui des trois quêtes de départ. Au rechargement, l'état repart de `initialQuests`, et ton effet l'écrit aussitôt dans le registre, par-dessus ta sauvegarde. Écrire ne suffit pas : il faut aussi relire.

### Étape 3 : Relire le registre au démarrage

1. Toujours dans `QuestsProvider.jsx`, **en dehors** du composant, écris une fonction `loadQuests()` qui renvoie les quêtes à afficher au démarrage :
   - si la clé n'existe pas (`getItem` renvoie `null`) : les quêtes de départ ;
   - sinon, le texte relu avec `JSON.parse` ;
   - si ce texte est illisible (`JSON.parse` lance une erreur) : les quêtes de départ, grâce à un `try` / `catch` ;
   - si ce texte se lit, mais ne donne pas un tableau (`Array.isArray`) : les quêtes de départ.
2. Donne-la à `useState` par **initialisation paresseuse** : la fonction elle-même, pas son résultat.

**Rappel :** lire le registre n'est pas un effet. Un effet arriverait après le premier affichage (section 7 du chapitre).

**Comment tester :** ajoute une quête, termine-en une autre, supprime-en une troisième, et recharge : tout est là. Puis abîme le registre de trois façons, en rechargeant après chacune : supprime la clé ; remplace sa valeur par `n'importe quoi` ; remplace-la par `{"a":1}`. Les trois fois, les quêtes de départ reviennent, sans erreur dans la console.

### Étape 4 : Vérifier la paresse

1. Ajoute provisoirement `console.log("lecture du registre");` en première ligne de `loadQuests`.
2. Recharge, puis termine une quête. Compte les lignes dans la console.
3. Remplace `useState(loadQuests)` par `useState(loadQuests())` et recommence.

**Comment tester :** avec `useState(loadQuests)`, deux lignes au chargement (le double appel de `StrictMode`), puis plus rien quand tu cliques. Avec `useState(loadQuests())`, deux lignes de plus à **chaque** clic : le registre est relu à chaque rendu, et le résultat jeté aussitôt. Remets `useState(loadQuests)` et retire le `console.log`.

### Étape 5 : L'horloge de la taverne

1. Crée `src/TavernClock.jsx` : un composant qui affiche l'heure à la française (`toLocaleTimeString("fr-FR")`), mise à jour chaque seconde. L'heure est un état, initialisé paresseusement. Un effet installe un minuteur avec `setInterval`, et son **nettoyage** l'arrête avec `clearInterval`. Choisis son tableau de dépendances, et écris en commentaire pourquoi.
2. Dans `Carnet`, affiche `<TavernClock />` dans l'en-tête, avec un bouton qui la masque et la réaffiche. Son texte : « Masquer l'horloge » quand elle est visible, « Afficher l'horloge » sinon.

**Comment tester :** l'heure avance d'une seconde à chaque seconde. Ajoute provisoirement `console.log("tic");` dans la fonction du minuteur : un seul « tic » par seconde, même en développement. Masque l'horloge : les « tic » s'arrêtent. Réaffiche-la : un seul « tic » par seconde, de nouveau. Retire ensuite provisoirement le nettoyage et recommence : deux « tic » par seconde dès le chargement, qui continuent après le masquage. Remets le nettoyage et retire le `console.log`.

### Critère de fin

- Recharger la page, ou fermer l'onglet et rouvrir le Carnet, rend exactement l'état du dernier affichage.
- Un registre vide ou abîmé donne les quêtes de départ, sans erreur.
- `localStorage.setItem` n'apparaît que dans un effet, et `localStorage.getItem` que dans `loadQuests`.
- L'horloge bat une fois par seconde, et s'arrête quand on la masque.
- La console n'affiche aucun avertissement, et `npm run lint` ne signale rien.

Une fois fini, et seulement alors, compare avec [`projets-exemples/carnet-memoire/`](https://github.com/bu7ch/react-vania-chronic_adventures/tree/main/aventuriers/chapitres/06-effets/projets-exemples/carnet-memoire). Les noms et les commentaires peuvent différer : ce qui compte, c'est **où** sont la lecture et l'écriture, et le nettoyage de l'horloge.

---

## Phase 2 : ANALYZE (Analyser) — 60-75 min

Voici huit extraits qui se comportent mal, ou qui marchent en cachant un défaut. Chacun est **complet** : il n'a pas besoin de ton Carnet. Crée un fichier `src/Bug1.jsx`, `src/Bug2.jsx`... colle l'extrait, importe-le dans `App.jsx` et remplace provisoirement le `return (...)` de `App` par `return <Bug1 />;`. Garde la console ouverte.

Quand une question te demande ce que dit le linter, lance-le **sur l'extrait seul** : `npx oxlint src/Bug1.jsx` (avec le bon numéro). Un `npm run lint` sur tout le projet afficherait aussi deux avertissements sur `App.jsx` (`QuestsProvider` et `Carnet` ne servent plus pendant le test) : ils sont normaux, et disparaîtront quand tu remettras le `return` d'origine.

**Teste un seul extrait à la fois et recharge la page entre deux.** L'un d'eux tourne en boucle sans fin. D'autres laissent derrière eux des minuteurs ou des écouteurs qui survivent quand tu passes à l'extrait suivant : sans rechargement, ils fausseraient ton test. Pour chacun, **avant** de le tester :

1. **Prédis** ce qui va s'afficher, à l'écran et dans la console, au chargement puis quand tu agis.
2. **Explique** pourquoi.
3. **Corrige**, puis vérifie que le symptôme a disparu.

### Bug 1

```jsx
import { useState } from "react";

export default function Bug1() {
  const [heroClass, setHeroClass] = useState("guerrier");
  const [lanternOn, setLanternOn] = useState(false);

  localStorage.setItem("react-vania:class", heroClass);
  console.log(`📜 Registre : ${heroClass}`);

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

*(Combien de lignes « 📜 » dans la console au chargement ? Quand tu choisis « Mage » ? Quand tu allumes la lanterne ? Regarde la clé `react-vania:class` dans l'onglet Application : est-elle juste ? Que dit le linter ? Ici, seule l'écriture est en cause : relire la classe au démarrage, c'est le sujet du Bug 4.)*

### Bug 2

```jsx
import { useEffect, useState } from "react";

export default function Bug2() {
  const [seconds, setSeconds] = useState(10);

  useEffect(() => {
    const timerId = setInterval(() => {
      setSeconds(seconds - 1);
    }, 1000);
    return () => clearInterval(timerId);
  }, []);

  return <p>Le pont s'effondre dans {seconds} secondes !</p>;
}
```

*(Que montre l'écran après une seconde ? Après cinq ? Le minuteur tourne-t-il encore ? Que dit le linter ? Il propose d'ajouter `seconds` au tableau : essaie, ça défile, mais que devient le minuteur à chaque seconde ? Existe-t-il une façon d'écrire `setSeconds` qui n'a pas besoin de lire `seconds` ? Ne cherche pas à arrêter le compte à 0 : la Phase 4 s'en chargera.)*

### Bug 3

```jsx
import { useEffect, useState } from "react";

function Torch() {
  const [oil, setOil] = useState(100);

  useEffect(() => {
    setInterval(() => {
      console.log("🔥 La torche brûle");
      setOil((current) => current - 1);
    }, 1000);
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

*(De combien l'huile baisse-t-elle chaque seconde ? Combien de « 🔥 » par seconde dans la console ? Range la torche : les « 🔥 » s'arrêtent-ils ? Ressors-la : combien de « 🔥 » par seconde, maintenant ? Le linter t'aide-t-il ?)*

### Bug 4

```jsx
import { useEffect, useState } from "react";

export default function Bug4() {
  const [hero, setHero] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("react-vania:hero");
    setHero(saved === null ? { name: "Aria", level: 1 } : JSON.parse(saved));
  });

  if (hero === null) return <p>Ouverture du registre...</p>;
  return <p>Fiche : {hero.name}, niveau {hero.level}</p>;
}
```

*(La fiche s'affiche-t-elle ? Que dit la console ? Que fabrique `{ name: "Aria", level: 1 }` à chaque exécution de l'effet ? Ajouter `[]` arrête la boucle : est-ce pour autant la bonne correction ? Avec `[]`, que montre le tout premier affichage ? Corrige avec une fonction `loadHero` qui lit le registre. Relis la section 7 du chapitre.)*

### Bug 5

```jsx
import { useEffect, useState } from "react";

export default function Bug5() {
  const [potions, setPotions] = useState(2);
  const [value, setValue] = useState(0);

  useEffect(() => {
    setValue(potions * 25);
  }, [potions]);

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

*(Lis les lignes « 🎒 » au chargement : quelle valeur du sac apparaît d'abord ? Et après un achat ? Combien de rendus pour un seul clic ? Que dit le linter ?)*

### Bug 6

```jsx
import { useEffect, useState } from "react";

export default function Bug6() {
  const [strikes, setStrikes] = useState(0);

  useEffect(() => {
    function handleKeyDown() {
      setStrikes((current) => current + 1);
    }
    window.addEventListener("keydown", handleKeyDown);
  }, []);

  return <p>⚔️ Appuie sur une touche pour frapper. Coups portés : {strikes}</p>;
}
```

*(Clique d'abord dans la page, puis appuie une fois sur une touche. De combien le compteur monte-t-il ? Pourquoi ? Que se passerait-il en production ? Le linter dit-il quelque chose ?)*

### Bug 7

```jsx
import { useEffect, useState } from "react";

export default function Bug7() {
  const [gold, setGold] = useState(100);
  const [swords, setSwords] = useState(0);

  useEffect(() => {
    setGold((current) => current - 30);
  }, [swords]);

  return (
    <section>
      <p>Bourse : {gold} pièces d'or · Épées : {swords}</p>
      <button type="button" onClick={() => setSwords(swords + 1)}>
        Acheter une épée (30 pièces)
      </button>
    </section>
  );
}
```

*(Que montre la bourse au chargement, avant tout achat ? Et après un achat ? Que montrerait-elle en production ? Que dit le linter ?)*

### Bug 8

```jsx
import { useEffect, useState } from "react";

const quests = [
  { id: 1, title: "Escorter la caravane", reward: 120 },
  { id: 2, title: "Chasser le dragon", reward: 900 },
];

function QuestDetail({ quest }) {
  const [title, setTitle] = useState(quest.title);

  useEffect(() => {
    setTitle(quest.title);
  }, [quest.title]);

  console.log(`📋 Détail : ${title}, ${quest.reward} pièces d'or`);
  return <p>📋 {title} : {quest.reward} pièces d'or</p>;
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

*(Clique sur « Chasser le dragon » et lis les lignes « 📋 » : en vois-tu une où le titre et la récompense ne vont pas ensemble ? Cette ligne correspond-elle à un vrai affichage, ou seulement à un calcul ? Que dit le linter ?)*

### Questions de compréhension

**Q1.** Appuie-toi sur les Bugs 2 et 4. Quand s'exécute un effet sans tableau, avec `[]`, avec `[seconds]` ? Pourquoi le compte à rebours du Bug 2 reste-t-il bloqué alors que son minuteur tourne ?

**Q2.** Bugs 3 et 6 : pourquoi le défaut se voit-il dès le chargement en développement, et pas en production ? Un camarade propose de retirer `<StrictMode>` de `main.jsx` « pour que ça marche ». Que lui réponds-tu ?

**Q3.** Le Bug 1 laisse un registre juste. Pourquoi est-ce quand même une faute ? Le linter ne dit rien : qui doit la repérer, et comment ?

**Q4.** Bugs 5, 7 et 8 : le linter affiche le même avertissement. Que signifie-t-il ? Par quoi as-tu remplacé l'effet dans chacun ? Quelle question te poses-tu désormais avant d'écrire un effet ?

**Q5.** Bug 4 : pourquoi lire le registre dans un effet est-il une mauvaise idée, même avec `[]` ? Où le lis-tu, et pourquoi écrire `useState(loadHero)` plutôt que `useState(loadHero())` ?

**Q6.** Un camarade : « Pour que le Carnet se souvienne, pas besoin d'effet. J'appelle `localStorage.setItem` à la fin de `addQuest`, `toggleQuest` et `removeQuest`. » Que lui réponds-tu ? Donne au moins deux arguments. Sa version a-t-elle quand même un avantage ? (Indice : regarde comment ces trois fonctions calculent la nouvelle liste.)

> ✍️ Réponds par écrit. Les solutions sont sur la branche `solutions-ch6-phase2` (à consulter **après** avoir essayé).

**Avant la Phase 4 :** supprime tes fichiers `Bug1.jsx`, `Bug2.jsx`... et remets le `return` d'origine dans `App`. Dans l'onglet Application, supprime aussi la clé `react-vania:class` laissée par le Bug 1. Recharge : la console doit rester vide. La Phase 4 repart du même projet et demande un `npm run lint` sans message.

---

## Phase 3 : EVALUATE (Évaluer) — 45-60 min

### Partie A : trois façons de sauvegarder le mode d'affichage

Imagine que le Carnet doive aussi se souvenir du mode d'affichage (normal ou compact). Voici trois façons d'écrire le registre, sur un petit composant à part. La lecture au démarrage est laissée de côté : seule l'écriture compte ici.

**Approche 1 : dans le gestionnaire du clic**

```jsx
import { useState } from "react";

const DISPLAY_KEY = "react-vania:display";

export default function DisplaySwitch() {
  const [display, setDisplay] = useState("normal");

  function toggleDisplay() {
    const next = display === "normal" ? "compact" : "normal";
    setDisplay(next);
    localStorage.setItem(DISPLAY_KEY, next);
  }

  return (
    <button type="button" onClick={toggleDisplay}>
      {display === "normal" ? "Affichage compact" : "Affichage normal"}
    </button>
  );
}
```

**Approche 2 : dans un effet**

```jsx
import { useEffect, useState } from "react";

const DISPLAY_KEY = "react-vania:display";

export default function DisplaySwitch() {
  const [display, setDisplay] = useState("normal");

  useEffect(() => {
    localStorage.setItem(DISPLAY_KEY, display);
  }, [display]);

  return (
    <button type="button" onClick={() => setDisplay(display === "normal" ? "compact" : "normal")}>
      {display === "normal" ? "Affichage compact" : "Affichage normal"}
    </button>
  );
}
```

**Approche 3 : pendant le rendu**

```jsx
import { useState } from "react";

const DISPLAY_KEY = "react-vania:display";

export default function DisplaySwitch() {
  const [display, setDisplay] = useState("normal");
  localStorage.setItem(DISPLAY_KEY, display);

  return (
    <button type="button" onClick={() => setDisplay(display === "normal" ? "compact" : "normal")}>
      {display === "normal" ? "Affichage compact" : "Affichage normal"}
    </button>
  );
}
```

Note chaque approche de **1 à 5** pour chaque critère (5 = le mieux), puis justifie en une phrase.

| Critère (5 = le mieux) | 1 | 2 | 3 |
|------------------------|---|---|---|
| Le rendu reste pur | | | |
| Le registre suit **tout** changement de `display`, même par un bouton ajouté demain | | | |
| Aucune écriture inutile dans le registre | | | |
| Le registre reçoit ce que l'écran montre vraiment, pas une ébauche | | | |
| Facile à comprendre pour un camarade qui découvre le code | | | |
| **Total** | | | |

### Partie B : effet ou pas effet ?

Pour chaque situation, réponds **effet** ou **pas d'effet**, puis dis où va le code : un effet (avec quel tableau, et quel nettoyage), le rendu (une valeur dérivée), un gestionnaire d'événements, ou la valeur de départ de `useState`. Justifie en une phrase.

| Situation | Effet ? | Où va le code, et pourquoi ? |
|-----------|---------|------------------------------|
| Afficher dans le titre de l'onglet le nombre de quêtes à accomplir | | |
| Compter les quêtes de difficulté 5 | | |
| Afficher « Quête ajoutée ! » quand on envoie le formulaire | | |
| Relire le mode d'affichage sauvegardé à l'ouverture de la page | | |
| Faire baisser chaque seconde le temps restant d'un défi | | |
| Remettre le filtre sur « Toutes » après l'ajout d'une quête | | |
| Fermer un panneau d'aide quand on appuie sur Échap, où que soit le focus | | |
| Retirer 30 pièces d'or quand on achète une épée | | |
| Garder dans un état de `QuestCard` une copie du titre reçu en prop | | |
| Écrire dans le registre la date de la dernière visite, à l'ouverture du Carnet | | |

### Partie C : garder, corriger ou remplacer ?

Un camarade a écrit un Carnet avec sept effets. Pour chacun, décide : **garder** tel quel, **corriger** (quoi ?), ou **remplacer** (par quoi ?). Justifie.

| Ce que fait l'effet | Son tableau | Garder, corriger ou remplacer ? | Pourquoi ? |
|---------------------|-------------|---------------------------------|------------|
| `localStorage.setItem("react-vania:quests", JSON.stringify(quests));` | `[quests]` | | |
| `setTodoCount(quests.filter((quest) => !quest.done).length);` | `[quests]` | | |
| `setInterval(() => setNow(new Date()), 1000);`, sans `return` | `[]` | | |
| `` document.title = `${todo.length} quêtes à accomplir`; `` | `[]` | | |
| `setQuests(loadQuests());` | `[]` | | |
| `if (justAdded) setMessage("Quête ajoutée !");` | `[justAdded]` | | |
| `window.addEventListener("keydown", handleKeyDown);` (fonction définie dans l'effet), avec `return () => window.removeEventListener("keydown", handleKeyDown);` | `[]` | | |

### Débat

1. Dans la Partie A, l'approche 1 écrit moins souvent que l'approche 2. Dans quel cas la choisirais-tu quand même ? Qu'est-ce qui fait préférer l'effet pour les quêtes du Carnet ?
2. Le linter repère les Bugs 2, 4, 5, 7 et 8, mais pas les Bugs 1, 3 et 6. Que peux-tu lui confier, et que dois-tu vérifier toi-même ? Avec quels outils (la console, l'onglet Application, `StrictMode`) ?
3. « Un effet, c'est : quand X change, fais Y. » Trouve dans les Parties B et C deux situations où cette lecture mène à une erreur, et une où elle tombe juste.

**Il n'y a pas de réponse unique** pour la Partie A. Les Parties B et C ont, en revanche, des réponses nettement meilleures que d'autres : sauras-tu les défendre ?

---

## Phase 4 : CREATE libre (Défi) — 75-90 min

### Le défi chronométré

Les aventuriers s'ennuient : ils veulent des défis. À toi d'ajouter, entièrement seul, un **défi chronométré** : on lance un compte à rebours sur une quête, et il faut la terminer avant la fin.

Pars de **ton** Carnet de la Phase 1. Le schéma des quêtes ne change pas : le défi est un état d'interface, il n'est jamais sauvegardé.

**Ce que doit permettre la page :**

1. Sur chaque quête **à accomplir**, un bouton **« Lancer le défi (30 s) »**. Les quêtes terminées n'en ont pas.
2. Pendant le défi, la carte affiche le temps restant (« ⏳ 30 s », « ⏳ 29 s »...), qui baisse d'**une** seconde par seconde, en développement comme en production. Un bouton **« Abandonner »** remplace le bouton de lancement.
3. **Abandonner** fait disparaître le temps restant et arrête le défi.
4. **À 0**, le défi s'arrête et la carte affiche **une seule fois** « 💀 Temps écoulé : défi échoué ! ». La quête reste à accomplir : l'échec n'est pas enregistré dans les quêtes. Un bouton **« Relancer le défi »** efface le message et repart de 30 s.
5. **Terminer** ou **supprimer** la quête pendant le défi l'arrête aussitôt, sans message d'échec.
6. Plusieurs quêtes peuvent avoir chacune leur défi en même temps, chacun avec son propre temps.
7. Le temps restant **n'est pas sauvegardé** : après un rechargement, aucun défi n'est en cours. Les quêtes, elles, sont toujours là.
8. Tout ce que faisait ton Carnet marche encore : ajouter, terminer, rouvrir, supprimer, filtrer, mode compact, mémoire, horloge.

Un défi « arrêté », c'est un défi dont plus aucun minuteur ne tourne. Pour le vérifier, ajoute provisoirement un `console.log` dans la fonction de ton minuteur : après un abandon, un échec, une quête terminée ou supprimée, plus aucune ligne ne doit apparaître.

**Contraintes :**

- chaque `useEffect` a un **commentaire** juste au-dessus : avec quoi il synchronise le composant (quel système hors de React), pourquoi ce tableau de dépendances, et ce que défait son nettoyage ;
- tout ce qu'un effet installe est **nettoyé** ;
- **aucun état dérivé** : le message d'échec, ou le fait qu'un défi tourne, se calculent à partir du temps restant, ne les stocke pas ;
- aucun `setState` appelé directement dans le corps d'un effet : seulement dans les fonctions appelées plus tard, comme celle du minuteur ou d'un écouteur (le linter y veille) ;
- **aucune modification en place** de l'état ;
- une `key` correcte partout, **zéro avertissement** dans la console, et `npm run lint` sans message.

**Pièges à anticiper :**

- **Où vit le temps restant ?** Dans la carte, dans `Carnet`, dans le Provider ? Pour chaque choix, demande-toi qui arrête le minuteur quand la quête est terminée ou supprimée.
- **`StrictMode` ne t'aidera peut-être pas.** Il ne rejoue « installer, nettoyer, installer » qu'au **montage** d'un composant. Si ton minuteur démarre plus tard, sur un clic, dans une carte déjà affichée, un nettoyage oublié peut passer inaperçu au premier défi. Teste exprès ce scénario : lance un défi, abandonne, relance. Le temps doit toujours baisser d'une seule seconde par seconde.
- **Le compte à rebours du Bug 2.** Ton minuteur a besoin du temps restant le plus récent.

### Idées de libertés

- « 🏆 Défi réussi ! » quand on termine la quête à temps. (Attention : en changeant de colonne, la carte est démontée.)
- Le temps restant en rouge sous 10 secondes, avec une classe CSS calculée pendant le rendu.
- Une durée au choix : 30 s, 1 min ou 2 min.

### Et maintenant, le vrai travail

Quand ça marche, réponds par écrit :

1. **Recharge la page** pendant un défi. Que reste-t-il du défi ? Et des quêtes ? Pourquoi est-il raisonnable de ne pas sauvegarder le temps restant ? Si tu voulais le faire, que faudrait-il ranger dans le registre pour que le temps continue de s'écouler pendant que la page est fermée ?
2. Lance un défi, clique sur le filtre « Terminées », puis reviens à « Toutes ». Que devient le défi ? Explique avec les mots **montage** et **démontage**. Où faudrait-il ranger le temps restant pour qu'il survive au filtre ? Et qui arrêterait alors le minuteur d'une quête supprimée ?
3. Lance deux défis, l'horloge affichée. Combien de minuteurs tournent ? Comment l'as-tu vérifié ? Et après un abandon ?
4. **Regarde ton Carnet comme un joueur.** Le temps qui défile attire-t-il l'œil ? Le message d'échec se remarque-t-il ? Les boutons de la carte bougent-ils quand le compte à rebours apparaît ou disparaît ? Note trois choses qui te gênent à l'écran, et une idée pour chacune.

**Ces questions annoncent la suite du cours.** Les 1 et 2 montrent qu'un état vit dans un composant précis et disparaît avec lui : choisir où il vit, c'est choisir combien de temps il dure. La 3 vérifie que tu sais compter ce que tes effets laissent en marche. La 4 t'apprend à regarder ton Carnet comme un joueur : une application qui marche doit aussi être agréable à lire. Garde tes réponses.

### Bonus (optionnel)

- **Le Carnet se souvient de tout.** Sauvegarde aussi le **filtre** (clé `"react-vania:filter"`) et l'**aventurier actif** de la Quête 5 (clé `"react-vania:adventurer"`). Pour l'aventurier, ramène d'abord dans ce Carnet ce que tu as écrit en Phase 4 de la Quête 5 : la liste déroulante, son contexte, les `assignee` et le bouton « Prendre » / « Rendre ». Puis la même recette que pour les quêtes : la lecture au démarrage par initialisation paresseuse, l'écriture dans un effet, un effet par donnée. Ces deux valeurs sont déjà du texte : pas besoin de JSON. Une valeur absente ou inconnue (un filtre qui n'existe pas, un aventurier qui n'est pas dans la liste) ramène la valeur par défaut. Pour le vérifier, `liste.includes(valeur)` vaut `true` si la valeur est dans le tableau `liste`, `false` sinon. Les attributions, elles, sont déjà sauvegardées : elles font partie des quêtes. Attention, les quêtes déjà rangées dans ton registre n'ont pas d'`assignee` : supprime une fois la clé `react-vania:quests` pour repartir des nouvelles quêtes de départ.
- **Échap pour abandonner.** La touche Échap abandonne tous les défis en cours. Il te faut un écouteur `keydown` sur `window`, branché seulement pendant un défi, avec son nettoyage. La fonction de l'écouteur reçoit un objet `event` : `event.key` est le nom de la touche pressée, `"Escape"` pour Échap.

---

## Validation finale

Tu as fini la Quête 6 quand :

- ✅ Phase 1 : le Carnet survit au rechargement et à un registre vide ou abîmé, lit le registre par initialisation paresseuse et l'écrit dans un effet ; l'horloge bat une fois par seconde et s'arrête quand on la masque
- ✅ Phase 2 : les 8 extraits prédits, expliqués et corrigés, les 6 questions répondues par écrit
- ✅ Phase 3 : les trois grilles remplies et justifiées
- ✅ Phase 4 : le défi chronométré respecte toutes les contraintes, s'arrête proprement dans les quatre cas (abandon, échec, quête terminée, quête supprimée), et les 4 questions de relecture sont répondues

**Bravo, aventurier : ton Carnet a une mémoire, et tes effets rangent derrière eux.** Et tu sais quand t'en passer : calcule pendant le rendu, agis dans les gestionnaires, et garde les effets pour parler au monde hors de React.
