# Solutions du test rapide du Chapitre 6 : Les effets, la mémoire du royaume

> ✋ Ne lis ce fichier qu'**après** avoir passé le [test rapide](../test-rapide.md). Le barème est dans le test lui-même.

Chaque réponse a été vérifiée dans un projet Vite, en développement (avec `StrictMode`) et en production. Pour chaque question : la bonne réponse, pourquoi, puis ce qui cloche dans les deux autres.

## Réponses

### Q1 : B
React appelle `Herald` : c'est le **rendu**. La fonction passée à `useEffect` n'est pas exécutée à sa ligne : React la **garde de côté**. Le rendu continue donc jusqu'au bout (« Avant », puis « Après »). Ensuite React met la page à jour (le **commit**), et seulement après, il exécute l'effet. Quand « Dans l'effet » s'affiche, le titre est déjà à l'écran. Ce sont les trois temps du [chapitre, section 3](../README.md#les-trois-temps) : rendu, commit, effets.

- **A** croit qu'un effet s'exécute là où on l'écrit. Appeler `useEffect`, c'est seulement **confier** une fonction à React.
- **C** a le bon ordre dans la console, mais se trompe de moment : l'effet passe **après** la mise à jour de l'écran, pas juste avant. C'est tout son intérêt : le chroniqueur consigne ce qui est construit, jamais une ébauche.

### Q2 : B
Avec `[swords]`, l'effet s'exécute **au montage** (toujours, quel que soit le tableau), puis après chaque rendu où `swords` a changé. Les trois clics sur le feu provoquent trois rendus, mais `swords` reste à 0 : React compare, ne voit aucun changement, et saute l'effet. Le clic sur « Forger » change `swords` : une seconde ligne. Total : deux ([section 4](../README.md#4-les-dépendances)).

- **A** oublie le montage. Un tableau de dépendances ne dit pas « seulement quand ça change » : il dit « au montage, puis quand ça change ».
- **C** décrit un effet **sans** tableau, qui s'exécute après chaque rendu, quelle qu'en soit la cause. C'est justement ce que `[swords]` évite.

### Q3 : A
L'écouteur a un **nettoyage**, et React l'appelle **avant de relancer l'effet** ([section 5, « Quand React appelle le nettoyage »](../README.md#quand-react-appelle-le-nettoyage)). Le clic change `sound` : React retire l'écouteur de `BONG` (nettoyage du rendu précédent), puis branche celui de `DONG`. À l'appui, un seul écouteur est branché, et il dit `DONG`. La répétition de `StrictMode` au montage ne change rien : elle a branché, retiré, puis rebranché l'écouteur de `BONG`, qui a ensuite été retiré à son tour. À aucun moment deux écouteurs ne vivent ensemble.

- **B** croit que le nettoyage ne sert qu'au démontage. Il sert aussi à chaque relance de l'effet : c'est ce qui permet à chaque son de ranger **son** écouteur, comme le guetteur qui oublie Aria quand Bran arrive.
- **C** applique la fermeture périmée là où elle n'existe pas. Elle guette un effet qui lit une valeur **absente** de son tableau. Ici, `sound` est dans `[sound]` : l'effet est relancé à chaque changement, avec la nouvelle valeur.

### Q4 : A
« Allume, éteint, allume », c'est la **répétition générale** de `StrictMode` : juste après le premier montage, il simule un démontage puis un remontage, et les effets rejouent ([section 5, « `StrictMode` : la répétition générale »](../README.md#strictmode--la-répétition-générale)). Le nettoyage a arrêté le premier minuteur avant que le second ne démarre : un seul minuteur tourne, et l'écran montre `Tours de lumière : 3` après trois secondes. La répétition est **invisible** pour l'utilisateur : c'est la preuve que l'effet est correct.

- **B** se trompe sur l'écran (un seul minuteur tourne, donc 3, pas 6) et sur le remède. Retirer `StrictMode` ne corrige rien : il cacherait seulement un défaut s'il y en avait un. Ici, il n'y en a pas.
- **C** a le bon écran, mais en tire la mauvaise leçon. La règle du chapitre dit l'inverse : **ne cherche pas à empêcher le double passage**. Un effet correct supporte « installer, nettoyer, installer ».

### Q5 : B
`useState(loadGold())` : les parenthèses font exécuter `loadGold()` **avant** d'appeler `useState`, à **chaque** appel du composant. React n'utilise la valeur de départ qu'au premier rendu, et **jette le résultat** des appels suivants. En production : un rendu à l'ouverture, puis un par clic, soit quatre lectures. La bourse, elle, est juste : `100`, puis `110`, `120`, `130` ([section 7, « L'initialisation paresseuse »](../README.md#linitialisation-paresseuse)).

- **A** a le bon écran, mais croit que `useState(loadGold())` est paresseux. Ce serait vrai avec `useState(loadGold)`, sans les parenthèses : React recevrait la **fonction**, et ne l'appellerait qu'au premier rendu.
- **C** croit que `useState` reprend sa valeur de départ à chaque rendu. Non : elle ne sert qu'au premier. Le résultat de `loadGold()` est calculé pour rien, puis jeté, mais il n'écrase pas l'état.

La version paresseuse ne lit qu'une fois (deux en développement, à cause du double rendu de `StrictMode`) :

```jsx
import { useEffect, useState } from "react";

function loadGold() {
  console.log("📖 Lecture du registre");
  const saved = localStorage.getItem("react-vania:gold");
  return saved === null ? 100 : JSON.parse(saved);
}

function TreasuryLazy() {
  const [gold, setGold] = useState(loadGold);

  useEffect(() => {
    localStorage.setItem("react-vania:gold", JSON.stringify(gold));
  }, [gold]);

  return (
    <button type="button" onClick={() => setGold((current) => current + 10)}>
      Bourse : {gold} pièces d'or
    </button>
  );
}

export default TreasuryLazy;
```

### Q6 : C
Pour chaque effet, une seule question : **est-ce que je parle à quelque chose en dehors de React ?** ([section 6](../README.md#6-quand-ne-pas-utiliser-deffet))

- **Effet 1 (rations) : non.** `heroCount * 3 * day` se calcule à partir des props et de l'état : c'est une **valeur dérivée**, calculée pendant le rendu. Avec l'effet, la page montre d'abord `Rations consommées : 0`, puis l'effet corrige, et React recommence : un rendu de plus, et un affichage faux (Piège 1).
- **Effet 2 (titre) : oui.** `document.title` est hors de React. Il doit être juste dès l'ouverture, puis suivre le jour : un effet `[day]`, sans nettoyage (rien ne reste en marche).
- **Effet 3 (journal) : non.** La cause est un **clic**. L'effet, lui, dit « chaque fois que l'écran montre un jour plus grand que 0 ». Au chargement, `day` vaut déjà 3 : le journal annonce « Jour 3 : le camp est levé. » sans que personne ait cliqué. C'est exactement le Piège 2 (les cloches qui sonnent au rechargement). Le code va dans le gestionnaire du clic.

Pourquoi pas les autres :

- **A** lit chaque effet comme « quand X change, fais Y ». Les effets 1 et 3 marchent à peu près, mais au prix d'un affichage faux (effet 1) et d'un journal écrit sans clic (effet 3), ce que l'énoncé interdit.
- **B** garde l'effet 3 : au chargement, le journal annonce un jour alors qu'on n'a pas cliqué. La troisième exigence n'est pas tenue.

Ton linter va dans le même sens : oxlint signale `set-state-in-effect` sur les effets 1 et 3, pas sur l'effet 2. Voici le composant corrigé :

```jsx
// Q6, réponse C : seul l'effet 2 reste un effet.
import { useEffect, useState } from "react";

function ExpeditionCorrigee({ heroCount, startDay }) {
  const [day, setDay] = useState(startDay);
  const [journal, setJournal] = useState("");

  // Valeur dérivée : calculée pendant le rendu.
  const rations = heroCount * 3 * day;

  // Synchronise le titre de l'onglet (hors de React) avec le jour affiché.
  // [day] : seule valeur lue. Rien ne reste en marche : pas de nettoyage.
  useEffect(() => {
    document.title = `Expédition : jour ${day}`;
  }, [day]);

  // Le clic est la cause : le journal s'écrit dans le gestionnaire.
  function handleBreakCamp() {
    const next = day + 1;
    setDay(next);
    setJournal(`Jour ${next} : le camp est levé.`);
  }

  return (
    <section>
      <p>Jour {day} · Rations consommées : {rations}</p>
      <button type="button" onClick={handleBreakCamp}>
        Lever le camp
      </button>
      <p>{journal}</p>
    </section>
  );
}

export default ExpeditionCorrigee;
```

Au chargement : `Jour 3 · Rations consommées : 36`, un seul affichage, juste, et aucun journal. Un clic : `Jour 4 · Rations consommées : 48`, et « Jour 4 : le camp est levé. ».

### Défi bonus

```jsx
// 🎯 Défi bonus, solution de référence : la garde de nuit.
import { useEffect, useState } from "react";

const STORAGE_KEY = "react-vania:torches";

function loadTorches() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return 0;
    const parsed = JSON.parse(saved);
    return typeof parsed === "number" ? parsed : 0;
  } catch {
    return 0;
  }
}

function Guard() {
  const [seconds, setSeconds] = useState(0);

  // Synchronise avec un minuteur du navigateur. [] : l'effet ne lit aucune valeur du composant.
  // Nettoyage : clearInterval arrête le minuteur quand la garde est quittée.
  useEffect(() => {
    const timerId = setInterval(() => {
      setSeconds((current) => current + 1);
    }, 1000);
    return () => clearInterval(timerId);
  }, []);

  return <p>Garde depuis {seconds} s</p>;
}

function NightWatch() {
  const [torches, setTorches] = useState(loadTorches);
  const [onGuard, setOnGuard] = useState(false);

  // Synchronise le registre du navigateur avec le compteur. [torches] : seule valeur lue.
  // Rien ne reste en marche : pas de nettoyage.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(torches));
  }, [torches]);

  // Synchronise le titre de l'onglet avec le compteur. [torches] : seule valeur lue.
  // Rien ne reste en marche : pas de nettoyage.
  useEffect(() => {
    document.title = `🔥 ${torches} torches`;
  }, [torches]);

  return (
    <section>
      <p>Torches allumées : {torches}</p>
      <button type="button" onClick={() => setTorches((current) => current + 1)}>
        Allumer une torche
      </button>
      <button type="button" onClick={() => setOnGuard(!onGuard)}>
        {onGuard ? "Quitter la garde" : "Monter la garde"}
      </button>
      {onGuard && <Guard />}
    </section>
  );
}

export default NightWatch;
```

Les choix, un par un :

- **Lire** le registre n'est pas un effet : c'est la valeur de départ du compteur. `useState(loadTorches)` est une **initialisation paresseuse** : React n'appelle `loadTorches` qu'au premier rendu. `loadTorches` se méfie de tout, comme le `loadQuests` du Carnet : une clé absente, un texte illisible (le `catch`), ou une valeur qui n'est pas un nombre (`typeof`) ramènent 0.
- **Écrire** le registre est un effet `[torches]` : on parle au navigateur, après chaque affichage où `torches` a changé.
- **Le titre** de l'onglet aussi : il est juste dès l'ouverture, car l'effet s'exécute après le premier affichage. Il est ici dans un effet à part, pour qu'un effet ne fasse qu'une chose. Le fusionner avec l'écriture du registre est accepté aussi : même tableau, même moment.
- **La garde** a son propre état, dans `Guard`. Quitter la garde **démonte** `Guard` : son état disparaît (X repart de 0 au prochain montage), et son nettoyage arrête le minuteur. `setSeconds((current) => current + 1)` lit la valeur la plus récente : l'effet ne lit aucune valeur du composant, et `[]` est complet. En développement, la répétition de `StrictMode` installe, nettoie, réinstalle : un seul minuteur tourne.

#### Grille de notation du défi bonus (30 pts)

| Critère | Points |
|---------|--------|
| Le compteur et le bouton « Allumer une torche » marchent (avec ou sans la forme fonction, les deux sont acceptés) | 3 |
| L'écriture est dans un `useEffect` avec `[torches]`. 0 si `setItem` est appelé pendant le rendu ; 2 s'il est seulement dans le gestionnaire du clic (ça marche, mais ce n'est pas une synchronisation) | 5 |
| La lecture est une initialisation paresseuse : `useState(loadTorches)` ou `useState(() => ...)`. 0 pour `useState(loadTorches())`, 0 pour une lecture dans un effet | 4 |
| La lecture est robuste : clé absente → 0, texte illisible (`try` / `catch` autour de `JSON.parse`) → 0, valeur qui n'est pas un nombre (`typeof`) → 0. 1 point de moins par cas oublié (minimum 0) | 4 |
| Le titre « 🔥 N torches » est écrit dans un effet `[torches]`, juste dès le premier affichage (effet à part ou fusionné avec l'écriture : les deux sont acceptés) | 3 |
| `Guard` a son propre état ; `setInterval` dans un effet `[]` avec `return () => clearInterval(...)` ; `setSeconds((current) => current + 1)`. 3 points de moins pour `setSeconds(seconds + 1)` avec `[seconds]` (le minuteur est réinstallé à chaque seconde) ; 4 de moins sans nettoyage | 6 |
| Observé : X augmente d'une seconde par seconde en développement, s'arrête quand on quitte la garde, et repart de 0 quand on la remonte | 3 |
| Chaque effet a le commentaire demandé : avec quoi il synchronise, pourquoi ce tableau, ce que défait son nettoyage (ou pourquoi il n'en a pas) | 2 |
| **Total** | **30** |

Trois règles valent pour toute la grille. Un `setState` appelé directement dans le corps d'un effet fait perdre la ligne concernée. Un avertissement dans la console, ou un message de `npm run lint`, aussi. Enfin, **l'accord de « torches » n'est pas noté** : l'énoncé demande « 🔥 N torches » tel quel, et la solution de référence l'écrit ainsi, donc `🔥 1 torches` est juste. Si tu as écrit `🔥 1 torche` au singulier (avec un calcul pendant le rendu, comme les « quêtes restantes » du Carnet), c'est juste aussi.

Pour vérifier ta solution toi-même :

1. Allume deux torches, recharge : `Torches allumées : 2`, et l'onglet dit `🔥 2 torches`.
2. Dans l'onglet Application (F12), remplace la valeur de `react-vania:torches` par `n'importe quoi`, puis par `"douze"`, puis supprime la clé, en rechargeant à chaque fois : toujours 0, sans erreur.
3. Monte la garde, attends trois secondes (`Garde depuis 3 s`), quitte-la, remonte-la : elle repart de 0, et avance d'une seule seconde par seconde. Avec un `console.log` dans la fonction du minuteur, plus aucune ligne n'apparaît une fois la garde quittée.
