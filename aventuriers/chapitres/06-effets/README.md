# Chapitre 6 : Les effets, la mémoire du royaume

À la fin de la Quête 4, puis de la Quête 5, une question de relecture t'a demandé de recharger la page. Tu as vu tes quêtes ajoutées disparaître, et la question t'a demandé où il faudrait les ranger pour qu'elles survivent, et **à quel moment** les y écrire. Ce chapitre y répond. Tu vas apprendre à faire sortir ton composant de React pour agir sur le monde autour de lui : écrire dans la **mémoire du navigateur**, régler une **horloge**, changer le titre de l'onglet. Ce sont les **effets de bord**, et React leur réserve un endroit précis : le hook `useEffect`. Tu apprendras enfin, et ce n'est pas le moins important, **quand ne pas** t'en servir.

**Durée :** 2 h de lecture et de pratique, puis la quête (4-5 h).
**Prérequis :** le [Chapitre 4.5](../04-5-forge-reactomancien/README.md) (le rendu doit être pur, `StrictMode` appelle tes composants deux fois en développement, monter et démonter), le [Chapitre 5](../05-contexte/README.md) (le Carnet à contexte), et la Quête 5 terminée.

> ⚠️ **Finis la Quête 5 avant d'ouvrir `projets-exemples/`.** Le Carnet de départ de ce chapitre est le Carnet d'arrivée du Chapitre 5, c'est-à-dire la réponse de la Phase 1 de la Quête 5. Si tu le lis avant d'avoir écrit le tien, tu te prives de l'exercice. Ce chapitre cite ce code dès la section 1 : même règle, finis la quête avant de continuer.

---

## 1. Le constat : le Carnet oublie

Le dossier [`projets-exemples/carnet-oublieux/`](./projets-exemples/carnet-oublieux/) contient le Carnet de quêtes du Chapitre 5, sans aucun changement. Fais-le tourner, ajoute une quête, termine-en une autre. Puis **recharge la page** (F5). Tout est revenu comme au premier jour : trois quêtes, les mêmes que toujours.

La raison tient en deux lignes :

```jsx
// carnet-oublieux/QuestsProvider.jsx
// 🧠 Le PROVIDER : il détient l'état et le diffuse à tout ce qu'il enveloppe.
// L'état et les trois fonctions sont ceux du Carnet de départ, sans aucun changement.
export function QuestsProvider({ children }) {
  const [quests, setQuests] = useState(initialQuests);
```

L'état vit dans la **mémoire de la page**, celle que JavaScript utilise pendant que l'onglet tourne. Recharger la page, c'est tout effacer et repartir de zéro : React rappelle `QuestsProvider` pour la première fois, et `useState` reçoit à nouveau `initialQuests`. Ton carnet est un barde qui raconte très bien, mais qui oublie tout dès qu'il s'endort.

Il lui faut un **registre** : un endroit qui survit au sommeil. Le navigateur en fournit un.

### `localStorage` : le registre du navigateur

`localStorage` est un petit espace de rangement offert par le navigateur à chaque site. Il range du **texte**, sous forme de paires **clé → valeur**, comme des tiroirs étiquetés. Ce qu'on y met reste après un rechargement, et même après la fermeture de l'onglet ou du navigateur. Deux fonctions suffisent :

- `localStorage.setItem("clé", "texte")` **écrit** le texte dans le tiroir `"clé"` (et remplace ce qui s'y trouvait) ;
- `localStorage.getItem("clé")` **lit** le tiroir, et renvoie `null` s'il n'existe pas.

Un détail compte : `localStorage` ne garde **que du texte**, et tes quêtes sont un tableau d'objets. Il faut donc les traduire :

- `JSON.stringify(valeur)` transforme un tableau ou un objet JavaScript en **texte** (au format JSON, une écriture standard des données) ;
- `JSON.parse(texte)` fait l'inverse : il relit ce texte et reconstruit le tableau.

Tu as maintenant la moitié de la réponse à la question de la Quête 5 : **où** ranger les quêtes. Reste le **quand**. C'est là que tout se joue.

---

## 2. Le rendu reste pur

### Ce qu'est un effet de bord

Au Chapitre 4.5, tu as appris que le **rendu** (l'appel de ton composant par React) doit être **pur** : mêmes props et même état, même résultat, et rien d'autre. Un composant est un **cartographe** : il dessine le plan du château, il ne pose pas les pierres.

Un **effet de bord** (*side effect*), c'est justement tout ce qui change quelque chose **en dehors** du calcul : écrire dans `localStorage`, changer le titre de l'onglet, lancer un minuteur, modifier une variable globale. Lire une valeur n'en est pas un ; écrire, installer ou modifier, si.

### Pourquoi écrire pendant le rendu est une faute

L'idée la plus simple serait d'écrire dans le registre directement dans le composant, à chaque rendu. Prenons un petit composant pour l'essayer :

```jsx
function Scribe({ quests }) {
  // 🐛 On écrit dans le navigateur PENDANT le rendu
  localStorage.setItem("react-vania:quests", JSON.stringify(quests));

  return <p>{quests.length} quêtes dans le registre</p>;
}
```

Ça a l'air de marcher : le registre est bien rempli. Mais c'est une faute, pour trois raisons :

- **React peut appeler ton composant plus souvent que tu ne le crois.** En développement, `StrictMode` l'appelle deux fois : pour **un seul** affichage, `setItem` est appelé **deux fois**. Et un parent qui se redessine rappelle ses enfants (Chapitre 4.5) : le scribe réécrit le registre alors que rien n'a changé.
- **Le rendu n'est qu'une proposition.** Le composant décrit ce qu'il **voudrait** afficher. Tant que React n'a pas mis l'écran à jour, rien ne garantit que cette description sera utilisée. Écrire dans le registre à ce moment-là, c'est graver dans la pierre une ébauche.
- **Le composant n'est plus prévisible.** Un rendu pur peut être appelé, jeté, rappelé sans danger. Un rendu qui écrit ailleurs laisse des traces à chaque appel.

Le linter ne dit rien sur ce code. C'est à toi de reconnaître la faute : **dans le corps d'un composant, on calcule, on n'agit pas.**

### Deux endroits pour agir

Tu connais déjà un endroit où les effets de bord sont permis : les **gestionnaires d'événements** (Chapitre 4), comme `onClick`. Ils s'exécutent quand l'utilisateur **fait** quelque chose, jamais pendant le rendu. Mais pour sauvegarder le carnet, aucun clic ne convient : les quêtes changent par trois chemins (ajouter, terminer, supprimer), et le registre doit suivre dans **tous** les cas.

Il faut un second endroit : un code qui s'exécute **après** l'affichage, chaque fois que l'écran montre de nouvelles données. C'est l'**effet**.

---

## 3. `useEffect` et son moment

### La syntaxe

`useEffect` est un hook (Chapitre 4) : on l'importe de `react`, et on l'appelle au niveau le plus haut du composant. On lui donne une **fonction** : c'est l'**effet**. React ne l'exécute pas pendant le rendu, il la garde de côté, et l'appelle **après** avoir mis l'écran à jour.

Pour le voir, place un `console.log` à chaque moment :

```jsx
import { useEffect } from "react";

function Chronicler() {
  console.log("1. Rendu : je décris l'écran");

  useEffect(() => {
    console.log("2. Effet : l'écran est à jour, j'écris dans le registre");
  });

  return <p>Le chroniqueur veille sur le royaume.</p>;
}
```

Dans la console, en développement :

```
1. Rendu : je décris l'écran
1. Rendu : je décris l'écran
2. Effet : l'écran est à jour, j'écris dans le registre
2. Effet : l'écran est à jour, j'écris dans le registre
```

Les deux rendus d'abord (le doublon de `StrictMode`, que tu connais depuis le Chapitre 4.5), puis les deux effets. Le doublon de l'effet a une autre raison, et une bonne : la section 5 l'explique. En production, chaque ligne n'apparaît qu'une fois.

### Les trois temps

Le Chapitre 4.5 t'a montré comment React rend, compare, puis applique les différences à la page (le **commit**). Les effets viennent juste après :

1. **Le rendu** : React appelle ton composant, qui **décrit** l'écran. Calcul pur.
2. **Le commit** : React applique les différences au vrai DOM. L'écran est à jour.
3. **Les effets** : React appelle les fonctions passées à `useEffect`. Le texte du composant est déjà à l'écran.

Le cartographe dessine le plan, les maçons bâtissent, et seulement ensuite le **chroniqueur** passe consigner dans le registre ce qui a été construit. Il ne consigne jamais une ébauche.

### Le scribe, corrigé

Le scribe de la section 2 n'a qu'à déplacer son écriture dans un effet :

```jsx
function Scribe({ quests }) {
  useEffect(() => {
    localStorage.setItem("react-vania:quests", JSON.stringify(quests));
  });

  return <p>{quests.length} quêtes dans le registre</p>;
}
```

Le rendu redevient pur. L'effet est écrit **dans** le composant : il voit les props et l'état de **ce** rendu (ici `quests`), comme un gestionnaire d'événements.

Retiens la mission d'un effet : **synchroniser** ton composant avec quelque chose qui vit **en dehors** de React (le registre du navigateur, le titre de l'onglet, un minuteur). « Après chaque affichage, mets le monde extérieur d'accord avec ce que montre l'écran. »

Un défaut demeure : ce scribe réécrit le registre après **chaque** rendu, même quand `quests` n'a pas changé. Pour lui dire **quand** se relancer, il faut un second argument.

---

## 4. Les dépendances

### Le tableau de dépendances

Le second argument de `useEffect` est un **tableau de dépendances** : la liste des valeurs dont l'effet a besoin. Après chaque rendu, React compare chacune avec sa valeur du rendu précédent. Si **aucune** n'a changé, il saute l'effet.

Pour l'observer, voici une taverne avec deux boutons. L'effet recopie l'or gagné dans le titre de l'onglet. `document.title` est le texte affiché dans l'onglet du navigateur : le modifier est un effet de bord, la page est hors de React.

```jsx
import { useEffect, useState } from "react";

function Tavern() {
  const [gold, setGold] = useState(0);
  const [lampLit, setLampLit] = useState(false);

  useEffect(() => {
    console.log(`Effet : ${gold} pièces d'or`);
    document.title = `${gold} pièces d'or`;
  }, [gold]);

  return (
    <>
      <button type="button" onClick={() => setGold((current) => current + 10)}>
        Gagner 10 pièces
      </button>
      <button type="button" onClick={() => setLampLit(!lampLit)}>
        {lampLit ? "Éteindre la lanterne" : "Allumer la lanterne"}
      </button>
    </>
  );
}
```

Trois formes sont possibles. Change seulement la ligne `}, [gold]);` et observe la console :

```jsx
useEffect(() => { /* ... */ });         // 1. sans tableau
useEffect(() => { /* ... */ }, []);     // 2. tableau vide
useEffect(() => { /* ... */ }, [gold]); // 3. une dépendance
```

| Forme | Au premier affichage | Clic sur la lanterne | Clic sur « Gagner » |
|-------|---------------------|----------------------|---------------------|
| Sans tableau | l'effet s'exécute | il s'exécute | il s'exécute |
| `[]` | l'effet s'exécute | rien | rien |
| `[gold]` | l'effet s'exécute | rien | il s'exécute |

Au premier affichage, l'effet s'exécute toujours (deux fois en développement, section 5). Ensuite :

- **Sans tableau** : après **chaque** rendu, quelle qu'en soit la cause. La lanterne n'a rien à voir avec l'or, et pourtant l'effet repart.
- **`[]`** : aucune dépendance, donc rien ne peut changer : l'effet ne s'exécute qu'au **montage** (le moment où le composant apparaît, Chapitre 4.5).
- **`[gold]`** : après le premier rendu, puis après chaque rendu où `gold` a changé. C'est la forme juste ici.

### La règle : toute valeur lue va dans le tableau

Le tableau n'est pas un réglage que tu choisis à ton goût. Il se **déduit** du code de l'effet : **toute valeur du composant que l'effet lit** (props, état, valeurs calculées dans le composant) **doit y figurer.** L'effet de la taverne lit `gold` : le tableau est `[gold]`. Le scribe lit `quests` : le tableau est `[quests]`.

### La dépendance oubliée

Essaie la forme 2, le tableau vide, puis clique deux fois sur « Gagner ». L'onglet affiche toujours « 0 pièces d'or ». L'effet s'est exécuté au montage, avec le `gold` de ce premier rendu, et React ne l'a plus jamais relancé. C'est une **fermeture périmée** (Chapitre 4.5) : l'effet garde une valeur dépassée.

Ce bug est silencieux à l'écran, mais pas pour le linter. `npm run lint` affiche (avec oxlint ; avec ESLint, la règle s'appelle `react-hooks/exhaustive-deps` et le message est le même) :

```
react-hooks(exhaustive-deps): React Hook useEffect has a missing dependency: 'gold'
```

La règle `exhaustive-deps` (« dépendances complètes ») vérifie que le tableau contient tout ce que l'effet lit. Quand elle se plaint, **corrige le code**, pas le linter. Si une dépendance te gêne (elle relance l'effet trop souvent), la vraie question est souvent : cet effet a-t-il lieu d'être ? La section 6 y répond.

### La boucle infinie

Un effet peut changer l'état. Mais changer l'état provoque un rendu, et un rendu sans tableau relance l'effet. Regarde :

```jsx
function TodoCount({ quests }) {
  const [todo, setTodo] = useState([]);

  useEffect(() => {
    setTodo(quests.filter((quest) => !quest.done));
  }); // 💥 pas de tableau : après CHAQUE rendu

  return <p>{todo.length} quêtes à accomplir</p>;
}
```

Suis la chaîne : rendu, effet, `setTodo` avec un **nouveau** tableau (`.filter()` en fabrique un à chaque appel), donc nouveau rendu, donc effet, donc `setTodo`... Le composant se redessine des milliers de fois par seconde, et la console se remplit de ce message :

```
Maximum update depth exceeded. This can happen when a component calls setState inside useEffect, but useEffect either doesn't have a dependency array, or one of the dependencies changes on every render.
```

(« Profondeur de mises à jour maximale dépassée » : React a détecté qu'un `setState` dans un effet le relance sans fin.) Le linter l'avait annoncé avant même le lancement, avec deux avertissements : `exhaustive-deps` (« un effet sans tableau qui appelle un setState peut déclencher une chaîne infinie de mises à jour ») et `set-state-in-effect` (section 6).

Ajouter le tableau `[quests]` arrête la boucle : `quests` ne change pas quand `todo` change, donc l'effet ne repart plus. Le compteur s'affiche, le linter se calme à moitié. Garde cette version en tête : la section 6 va montrer que cet effet n'aurait **jamais** dû exister.

---

## 5. Le nettoyage et `StrictMode`

### Les effets qui installent quelque chose

Certains effets ne se contentent pas d'écrire une fois. Ils **installent** quelque chose qui continue de tourner après eux :

- un **minuteur** : `setInterval(fonction, 1000)` demande au navigateur d'appeler `fonction` toutes les 1000 millisecondes, sans fin, et renvoie un numéro de minuteur ; `clearInterval(numéro)` l'arrête ;
- un **écouteur** : `window.addEventListener("keydown", fonction)` demande au navigateur d'appeler `fonction` à chaque touche pressée ; `window.removeEventListener("keydown", fonction)` le retire.

Qui allume une torche doit l'éteindre en partant. Sinon, quand le composant disparaît, la torche brûle toujours, quelque part, pour personne.

### La fonction de nettoyage

Un effet peut **renvoyer une fonction** : c'est son **nettoyage** (*cleanup*). Voici l'horloge de taverne du Carnet d'arrivée :

```jsx
// carnet-memoire/TavernClock.jsx
function TavernClock() {
  // 🐢 Initialisation paresseuse : la fonction () => new Date() ne s'exécute qu'au premier rendu
  // (en développement, StrictMode l'appelle deux fois).
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    // ⏱️ setInterval demande au navigateur : « appelle cette fonction toutes les 1000 ms ».
    // Il renvoie un numéro de minuteur. On ne change l'état que DANS la fonction du minuteur,
    // jamais directement dans le corps de l'effet.
    const timerId = setInterval(() => setNow(new Date()), 1000);

    // 🧹 NETTOYAGE : la fonction renvoyée par l'effet. React l'appelle avant de relancer l'effet
    // et quand le composant disparaît. clearInterval arrête le minuteur de ce numéro.
    // Sans lui, le minuteur continuerait à tourner dans le vide après le démontage,
    // et chaque nouveau montage en empilerait un de plus.
    return () => clearInterval(timerId);
  }, []); // [] : on installe le minuteur une seule fois, au montage.
  // ...
  return <span className="tavern-clock">🕰️ {now.toLocaleTimeString("fr-FR")}</span>;
}
```

Trois remarques :

- **`useState(() => new Date())`** : on passe une **fonction** à `useState`, pas une valeur. C'est l'**initialisation paresseuse**, expliquée en section 7.
- **Le tableau est `[]`** : l'effet ne lit aucune valeur du composant (`setNow` est fourni par React et ne change jamais, il n'a pas à figurer dans le tableau). On installe le minuteur une fois, au montage.
- **`toLocaleTimeString("fr-FR")`** écrit l'heure à la française, par exemple « 21:07:42 ».

### Quand React appelle le nettoyage

React appelle le nettoyage à deux moments : **avant de relancer l'effet** (une dépendance a changé) et **au démontage** (le composant disparaît). Un guetteur qui suit un héros le montre bien :

```jsx
function Watchtower({ hero }) {
  useEffect(() => {
    console.log(`🔭 Le guetteur suit ${hero}`);
    return () => {
      console.log(`🧹 Le guetteur oublie ${hero}`);
    };
  }, [hero]);

  return <p>Tour de guet : {hero}</p>;
}
```

Affiche `<Watchtower hero="Aria" />`, puis passe `hero` à `"Bran"`, puis fais disparaître le composant. En production, la console affiche :

```
🔭 Le guetteur suit Aria
🧹 Le guetteur oublie Aria
🔭 Le guetteur suit Bran
🧹 Le guetteur oublie Bran
```

Chaque nettoyage voit les valeurs de **son** rendu : c'est bien Aria qu'on oublie quand Bran arrive. Le guetteur range toujours ce que **lui** a installé.

### `StrictMode` : la répétition générale

En développement, le début est différent : deux lignes de plus.

```
🔭 Le guetteur suit Aria
🧹 Le guetteur oublie Aria
🔭 Le guetteur suit Aria
```

Ce n'est pas un bug. Juste après le premier montage, `StrictMode` **simule** un démontage puis un remontage : l'état est gardé, seuls les effets rejouent (installation, nettoyage, installation). C'est le doublon de l'effet que tu as vu en section 3.

Pourquoi ? Parce qu'un composant est souvent démonté puis remonté dans une vraie application : on masque un panneau, on change d'onglet, on revient. `StrictMode` fait passer à chaque effet une **répétition générale** de ce scénario, avant que tes utilisateurs ne le jouent. S'il a un bon nettoyage, la répétition ne se voit pas. S'il n'en a pas, elle le **révèle**.

Voici l'horloge, sans son nettoyage :

```jsx
function LeakyClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    setInterval(() => {
      console.log("tic");
      setNow(new Date());
    }, 1000);
  }, []); // 🐛 aucun nettoyage

  return <span>🕰️ {now.toLocaleTimeString("fr-FR")}</span>;
}
```

En développement, la console affiche **deux** « tic » par seconde : la répétition a installé un second minuteur, et rien n'a arrêté le premier. Fais disparaître l'horloge : les « tic » continuent, pour une horloge qui n'existe plus. En production, tu n'aurais qu'un « tic » par seconde au départ, mais chaque fois que l'horloge serait masquée puis réaffichée, un minuteur de plus s'empilerait. Le bug existe dans les deux cas ; `StrictMode` te le montre **tout de suite**. Le linter, lui, ne dit rien.

> 📌 **La règle :** quand ton effet se comporte bizarrement en développement à cause du double passage, **ne cherche pas à empêcher le double passage**. Écris le nettoyage qui manque. Un effet correct supporte « installer, nettoyer, installer » sans que l'utilisateur voie la différence.

### Tous les effets n'ont pas besoin de nettoyage

L'effet du scribe écrit dans le registre, celui de la taverne change le titre de l'onglet. Rien ne continue de tourner après eux, et les rejouer donne le même résultat : pas de nettoyage. La question à te poser : **« mon effet laisse-t-il quelque chose en marche ? »**

| Ce que l'effet installe | Ce que le nettoyage défait |
|-------------------------|-----------------------------|
| `setInterval(...)` | `clearInterval(numéro)` |
| `setTimeout(...)` (Chapitre 4.5) | `clearTimeout(numéro)` |
| `addEventListener("type", fonction)` | `removeEventListener("type", fonction)`, avec la **même** fonction |
| Écrire dans `localStorage`, changer `document.title` | Rien : rien ne reste en marche |

---

## 6. Quand **ne pas** utiliser d'effet

`useEffect` est séduisant : il a l'air de dire « quand X change, fais Y ». Résiste à cette lecture. Un effet sert à **synchroniser avec l'extérieur de React**. Quand il n'y a pas d'extérieur, il n'y a pas besoin d'effet, et en ajouter un coûte cher : un rendu de plus, un premier affichage faux, des bugs au chargement.

Avant d'écrire un effet, pose-toi une seule question : **« est-ce que je parle à quelque chose en dehors de React ? »** Si la réponse est non, il y a presque toujours plus simple. Voici les trois pièges les plus courants.

### Piège 1 : stocker une valeur qu'on peut calculer

Reprends le compteur de la section 4, avec son tableau `[quests]` :

```jsx
function TodoCount({ quests }) {
  const [todo, setTodo] = useState([]);

  useEffect(() => {
    setTodo(quests.filter((quest) => !quest.done));
  }, [quests]); // 🐛 la boucle s'arrête, mais l'effet est inutile

  return <p>{todo.length} quêtes à accomplir</p>;
}
```

Il marche, mais regarde ce qui se passe : le premier affichage montre « 0 quêtes à accomplir » (l'état de départ), puis l'effet corrige, et React redessine. **Deux affichages, dont un faux.** Et le linter le signale :

```
react(set-state-in-effect): Calling setState synchronously within an effect can trigger cascading renders
```

(« Appeler un setState directement dans un effet peut déclencher des rendus en cascade. » Avec ESLint, cette règle n'existe que dans les versions récentes du plugin des hooks : selon ton projet, tu ne la verras peut-être pas.) Le texte d'aide du linter dit l'essentiel : *Derive the value during render*, calcule la valeur pendant le rendu. C'est une **valeur dérivée**, comme au Chapitre 4 :

```jsx
function TodoCount({ quests }) {
  const todo = quests.filter((quest) => !quest.done); // ✅ calculé pendant le rendu
  return <p>{todo.length} quêtes à accomplir</p>;
}
```

Un seul affichage, juste dès le début, et plus d'état à tenir à jour. Le Carnet fait exactement ça depuis le Chapitre 4 :

```jsx
// carnet-memoire/App.jsx
  // 🧮 Valeurs DÉRIVÉES : on les recalcule à chaque rendu, on ne les stocke pas.
  const todo = quests.filter((quest) => !quest.done);
  const done = quests.filter((quest) => quest.done);
  const goldEarned = done.reduce((total, quest) => total + quest.reward, 0);
```

### Piège 2 : réagir à un clic dans un effet

Tu veux qu'une cloche sonne quand on termine une quête. Une idée tentante : surveiller `done` avec un effet.

```jsx
function QuestBell({ initialDone }) {
  const [done, setDone] = useState(initialDone);
  const [message, setMessage] = useState("");

  // 🐛 On attend que `done` change pour annoncer la victoire
  useEffect(() => {
    if (done) {
      setMessage("Quête accomplie ! Les cloches sonnent.");
    }
  }, [done]);

  return (
    <>
      <button type="button" onClick={() => setDone(true)} disabled={done}>
        {done ? "Terminée" : "Terminer"}
      </button>
      <p>{message}</p>
    </>
  );
}
```

Clique sur « Terminer » : les cloches sonnent. Tout semble aller. Maintenant que ton Carnet **se souvient**, imagine une quête déjà terminée, relue dans le registre au chargement : `initialDone` vaut `true`, l'effet s'exécute au montage... et les cloches sonnent **sans que personne n'ait cliqué**. À chaque rechargement de la page.

L'effet dit « chaque fois que l'écran montre `done` à vrai ». Ce que tu voulais dire, c'est « quand l'aventurier **clique** ». La cause est un **événement** : le code va dans le **gestionnaire** de cet événement.

```jsx
function QuestBell({ initialDone }) {
  const [done, setDone] = useState(initialDone);
  const [message, setMessage] = useState("");

  // ✅ Le clic est la cause : on agit dans le gestionnaire
  function handleFinish() {
    setDone(true);
    setMessage("Quête accomplie ! Les cloches sonnent.");
  }

  return (
    <>
      <button type="button" onClick={handleFinish} disabled={done}>
        {done ? "Terminée" : "Terminer"}
      </button>
      <p>{message}</p>
    </>
  );
}
```

Au chargement, silence. Au clic, les cloches. Le critère à retenir : **ce code doit-il s'exécuter parce que l'écran affiche quelque chose (effet), ou parce que l'utilisateur a fait quelque chose (gestionnaire) ?**

### Piège 3 : copier une prop dans l'état

Un badge affiche l'aventurier actif, reçu en prop. Une idée tentante : le ranger dans un état.

```jsx
function HeroBadge({ hero }) {
  const [name, setName] = useState(hero);

  useEffect(() => {
    setName(hero); // 🐛 recopier la prop dans l'état à chaque changement
  }, [hero]);

  return <p>Aventurier actif : {name}</p>;
}
```

Sans l'effet, le badge resterait bloqué sur le premier aventurier : la valeur donnée à `useState` ne sert qu'au premier rendu (Chapitre 4). L'effet « répare » ça, mais à quel prix : quand `hero` passe d'Aria à Bran, React affiche d'abord « Aventurier actif : Aria », puis l'effet recopie, puis React redessine avec Bran. Un affichage faux, un rendu de plus, et le même avertissement `set-state-in-effect`. La copie ne sert à rien :

```jsx
function HeroBadge({ hero }) {
  return <p>Aventurier actif : {hero}</p>; // ✅ on lit la prop, tout simplement
}
```

Une prop est déjà à jour à chaque rendu. La copier dans l'état crée deux sources de vérité, et il faut ensuite un effet pour les réconcilier.

### Le tableau « effet ou pas ? »

| Situation | Effet ? | Où mettre le code |
|-----------|---------|-------------------|
| Sauvegarder les quêtes dans `localStorage` à chaque changement, quelle qu'en soit la cause | ✅ Oui | `useEffect(..., [quests])` : synchroniser avec le registre du navigateur |
| Afficher l'heure qui passe | ✅ Oui | `useEffect(..., [])` avec un minuteur et son nettoyage |
| Recopier une valeur dans le titre de l'onglet | ✅ Oui | `useEffect(..., [valeur])` : `document.title` est hors de React |
| Écouter une touche du clavier sur toute la page | ✅ Oui | `useEffect` avec `addEventListener` et son nettoyage |
| Compter les quêtes à accomplir, l'or gagné | ❌ Non | Valeur dérivée, calculée pendant le rendu |
| Annoncer une victoire quand on clique sur « Terminer » | ❌ Non | Le gestionnaire du clic |
| Vider le formulaire après l'ajout d'une quête | ❌ Non | Le gestionnaire de l'envoi (c'est ce que fait déjà `QuestForm`) |
| Afficher une prop | ❌ Non | Lire la prop directement, sans la copier dans l'état |
| Relire les quêtes sauvegardées au démarrage | ❌ Non | L'initialisation paresseuse de `useState` (section 7) |

Remarque la première ligne : pourquoi la sauvegarde n'est-elle pas dans les gestionnaires, si les quêtes changent toujours après un clic ? Parce qu'il faudrait l'écrire dans **chacun** (ajouter, terminer, supprimer, et tous ceux de demain), alors que la vraie règle est « le registre doit toujours refléter l'état, quelle que soit la cause ». C'est une **synchronisation** : le travail d'un effet.

Un repère simple : un `setState` appelé directement dans le corps d'un effet est presque toujours le signe d'un effet inutile, et le linter te le signale. L'horloge, elle, appelle `setNow` **dans la fonction du minuteur**, une réponse au temps qui passe : le linter la laisse tranquille, à raison.

---

## 7. Assembler : le Carnet qui se souvient

Le dossier [`projets-exemples/carnet-memoire/`](./projets-exemples/carnet-memoire/) est le Carnet oublieux, avec une mémoire et une horloge. Trois fichiers changent et un arrive ; les autres sont identiques à ceux du Chapitre 5.

| Fichier | Ce qui change |
|---------|---------------|
| [`QuestsProvider.jsx`](./projets-exemples/carnet-memoire/QuestsProvider.jsx) | Lit le registre au démarrage (`loadQuests`), l'écrit dans un effet à chaque changement |
| [`TavernClock.jsx`](./projets-exemples/carnet-memoire/TavernClock.jsx) | Nouveau : l'horloge de taverne, avec son minuteur et son nettoyage |
| [`App.jsx`](./projets-exemples/carnet-memoire/App.jsx) | Affiche l'horloge dans l'en-tête, avec un bouton pour la masquer |
| [`App.css`](./projets-exemples/carnet-memoire/App.css) | Quelques lignes pour l'horloge (rien à comprendre ici) |

### Lire le registre : pas un effet

```jsx
// carnet-memoire/QuestsProvider.jsx
// 💾 Le nom du tiroir où le navigateur range notre carnet.
// localStorage est un petit coffre du navigateur : il garde du texte (clé → valeur)
// même après la fermeture de l'onglet. Il est vide à la première visite.
const STORAGE_KEY = "react-vania:quests";

// 📖 LIRE la mémoire. Ce n'est PAS un effet : on a besoin du résultat pour le PREMIER rendu,
// et lire ne change rien hors de React. Un effet arriverait trop tard : l'écran afficherait
// d'abord les quêtes de départ, puis clignoterait en les remplaçant.
function loadQuests() {
  // try / catch : « essaie ce bloc, et si une erreur survient, saute dans le catch »
  // au lieu de faire planter l'application.
  try {
    const saved = localStorage.getItem(STORAGE_KEY); // null si la clé n'existe pas
    if (saved === null) return initialQuests; // première visite
    // JSON.parse transforme le texte sauvegardé en vrai tableau JavaScript.
    // Il lance une erreur si le texte est illisible : c'est le catch qui la rattrape.
    const parsed = JSON.parse(saved);
    // Array.isArray(x) est vrai seulement si x est un tableau : sinon, on repart du départ.
    return Array.isArray(parsed) ? parsed : initialQuests;
  } catch {
    return initialQuests; // JSON illisible
  }
}
```

Le nom de la clé, `"react-vania:quests"`, porte un préfixe : pendant que tu développes, tous tes projets tournent à la même adresse (`localhost`) et partagent le même `localStorage`. Le préfixe évite qu'un autre projet écrase ton carnet.

`loadQuests` se méfie de tout, car le registre peut contenir n'importe quoi : rien du tout (première visite), un texte abîmé (modifié à la main, écrit par une vieille version), ou un texte lisible qui n'est pas une liste. Dans les trois cas, le Carnet repart des quêtes de départ, sans planter.

Pourquoi ne pas lire dans un effet, comme on écrit ? Le commentaire le dit : un effet s'exécute **après** l'affichage. Le premier écran montrerait les quêtes de départ, puis l'effet appellerait `setQuests`, et l'écran clignoterait. Lire le registre ne change rien hors de React : ce n'est pas un effet de bord, on peut le faire pendant le rendu. Reste à le faire **une seule fois**.

### L'initialisation paresseuse

```jsx
// carnet-memoire/QuestsProvider.jsx
export function QuestsProvider({ children }) {
  // 🐢 Initialisation PARESSEUSE : on passe la fonction loadQuests, pas son résultat loadQuests().
  // React ne l'appelle qu'au premier rendu (en développement, StrictMode l'appelle deux fois
  // pour vérifier qu'elle ne fait rien d'autre que lire). Avec loadQuests(), on relirait le stockage
  // à CHAQUE rendu, pour jeter le résultat aussitôt.
  const [quests, setQuests] = useState(loadQuests);
```

Regarde bien la différence, elle tient à deux parenthèses :

```jsx
useState(loadQuests);   // ✅ on donne la FONCTION : React l'appelle au premier rendu, puis plus jamais
useState(loadQuests()); // ❌ on donne le RÉSULTAT : loadQuests() s'exécute à chaque rendu, pour rien
```

Tu le sais depuis le Chapitre 4 : la valeur donnée à `useState` ne sert qu'au premier rendu. Mais avec `loadQuests()`, JavaScript exécute d'abord la fonction pour obtenir la valeur, **à chaque appel du composant**, et React jette ensuite le résultat. Le registre serait relu à chaque quête ajoutée, terminée ou supprimée. En donnant la fonction elle-même, tu laisses React décider : il ne l'appelle qu'au premier rendu. C'est l'**initialisation paresseuse** (*lazy initialization*). L'horloge fait pareil avec `useState(() => new Date())`.

### Écrire le registre : un effet

```jsx
// carnet-memoire/QuestsProvider.jsx
  // ✍️ ÉCRIRE la mémoire. C'est un EFFET : on sort de React pour toucher le navigateur.
  // Un rendu doit rester un simple calcul, sans rien modifier autour de lui.
  // Dépendances [quests] : l'effet s'exécute après le premier rendu (deux fois en développement,
  // à cause de StrictMode), puis après chaque rendu où `quests` a changé.
  useEffect(() => {
    // JSON.stringify transforme le tableau en texte : localStorage ne sait garder que du texte.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(quests));
  }, [quests]);
```

C'est le scribe de la section 3, avec le bon tableau de dépendances. Les trois fonctions `addQuest`, `toggleQuest`, `removeQuest` n'ont pas changé d'une ligne : elles modifient l'état, et l'effet suit. Voilà la réponse complète à la question de la Quête 5 : **où** ? Dans `localStorage`. **Quand** ? Après chaque affichage où les quêtes ont changé.

Une limite à connaître : l'écriture, elle, n'est pas protégée par un `try` / `catch`. Si le navigateur la refuse (stockage plein, ou bloqué par certains réglages de confidentialité), l'erreur n'est pas rattrapée. Pour un carnet d'entraînement, on accepte ce risque ; une vraie application le traiterait.

### L'horloge, et le bouton qui la masque

```jsx
// carnet-memoire/App.jsx
  // 🕰️ Afficher ou masquer l'horloge. Masquer DÉMONTE TavernClock : son nettoyage s'exécute
  // et le minuteur s'arrête. C'est le moyen de l'observer.
  const [showClock, setShowClock] = useState(true);
  // ...
        {showClock && <TavernClock />}
        <button type="button" onClick={() => setShowClock(!showClock)}>
          {showClock ? "Masquer l'horloge" : "Afficher l'horloge"}
        </button>
```

`{showClock && <TavernClock />}` est l'affichage conditionnel du Chapitre 2 : quand `showClock` passe à `false`, `TavernClock` disparaît de l'arbre. Il est **démonté**, et React appelle son nettoyage.

Pour l'essayer, garde le `src/index.css` du Chapitre 2 et copie les douze fichiers dans `src/` (cet `App.css` remplace l'ancien).

> 🎯 Ce dossier est aussi la réponse de la Phase 1 de la [Quête 6](./quete-6.md), qui te fait rendre persistant le Carnet oublieux. Tu viens de lire le chemin : en Phase 1, refais-le **sans regarder**.

Puis expérimente. **Prédis avant de lancer.**

1. **Recharge.** Ajoute une quête, termine-en une autre, supprime-en une troisième. Recharge la page (F5). Puis ferme l'onglet et rouvre le Carnet. Que reste-t-il ? (Réponse : tout. Le registre a gardé l'état exact du dernier affichage.)
2. **Vide le registre.** Ouvre les outils de développement du navigateur (F12). Dans Chrome ou Edge, onglet **Application**, puis **Local Storage** dans la colonne de gauche ; dans Firefox, onglet **Stockage**, puis **Stockage local**. Clique sur l'adresse de ton projet : tu vois la clé `react-vania:quests` et son texte JSON. Supprime la clé et recharge. Que se passe-t-il, et que devient la clé ? Ensuite, remplace sa valeur par `n'importe quoi` et recharge. (Réponse : les quêtes de départ reviennent, et la clé réapparaît aussitôt, car l'effet écrit après le premier affichage. Avec un texte illisible, même résultat, sans erreur : c'est le `catch` de `loadQuests`.)
3. **Masque l'horloge.** Dans `TavernClock.jsx`, remplace la ligne du `setInterval` par une version qui annonce chaque battement :

   ```jsx
   const timerId = setInterval(() => {
     console.log("tic");
     setNow(new Date());
   }, 1000);
   ```

   Ouvre la console : combien de « tic » par seconde ? Masque l'horloge, puis réaffiche-la. Ensuite, supprime la ligne `return () => clearInterval(timerId);` et recommence. Que vois-tu ? (Réponse : avec le nettoyage, un « tic » par seconde, qui s'arrête quand l'horloge est masquée. Sans lui, deux « tic » par seconde dès le départ en développement, qui continuent après le masquage, et chaque réaffichage en ajoute. Remets le nettoyage avant de continuer.)

> 🔭 **Pour aller plus loin : un hook maison pour la mémoire.** Lire au démarrage et écrire à chaque changement, c'est un duo qui revient souvent. Tu pourrais le ranger dans un hook à toi, par exemple `useStoredState(clé, valeurDeDépart)`, qui s'utiliserait comme `useState` mais se souviendrait. Au Chapitre 5, tu as vu que `useQuests` est un hook parce qu'il en appelle un autre : celui-ci appellerait `useState` et `useEffect`. Écrire tes propres hooks est un sujet à part entière, que tu retrouveras plus tard.

---

## 🧠 Encadré « Sans métaphore »

- **Effet de bord** (*side effect*) = toute action qui modifie quelque chose en dehors du calcul du composant : écrire dans `localStorage`, changer `document.title`, lancer un minuteur, installer un écouteur.
- **Effet** = une fonction passée à `useEffect`. React l'exécute **après** avoir mis l'écran à jour, pour synchroniser le composant avec un système extérieur à React.
- **Dépendances** = le tableau passé en second argument de `useEffect`. React relance l'effet après un rendu seulement si l'une d'elles a changé. Sans tableau : après chaque rendu. `[]` : seulement au montage.
- **Nettoyage** (*cleanup*) = la fonction renvoyée par un effet. React l'appelle avant de relancer l'effet et au démontage du composant.
- **Montage** (*mount*) = l'apparition d'un composant et la naissance de son état ; **démontage** (*unmount*) = sa disparition, avec son état. En développement, `StrictMode` simule un démontage et un remontage juste après le premier montage, pour tester les nettoyages.
- **`localStorage`** = un espace du navigateur, propre à chaque site, qui garde du texte sous forme de paires clé → valeur, même après la fermeture de l'onglet.
- **Initialisation paresseuse** (*lazy initialization*) = passer à `useState` une **fonction** qui calcule la valeur de départ (`useState(loadQuests)`), pour que React ne l'appelle qu'au premier rendu.

Une confusion à lever : **un effet n'est pas un « quand X change, fais Y ».** C'est « après chaque affichage où X a changé, remets le monde extérieur d'accord avec l'écran ». Si aucun monde extérieur n'est concerné, tu n'as pas besoin d'effet : calcule pendant le rendu, ou agis dans un gestionnaire d'événements.

---

## Résumé du chapitre

- Un **effet de bord** modifie quelque chose hors du calcul. Le rendu doit rester **pur** : jamais d'écriture dans `localStorage` pendant le rendu, `StrictMode` et les rendus des parents le rappelleraient pour rien.
- `useEffect(fonction, dépendances)` exécute la fonction **après** le commit, quand l'écran est à jour. Ordre : rendu, commit, effets.
- Le **tableau de dépendances** : sans tableau, après chaque rendu ; `[]`, au montage seulement ; `[a, b]`, après le premier rendu puis quand `a` ou `b` change.
- **Toute valeur du composant lue par l'effet va dans le tableau.** Une dépendance oubliée laisse l'effet sur une valeur périmée ; la règle `exhaustive-deps` du linter la repère.
- Un effet qui change l'état sans bon tableau provoque une **boucle infinie** (« Maximum update depth exceeded »).
- Un effet qui **installe** quelque chose (minuteur, écouteur) **renvoie un nettoyage**. React l'appelle avant de relancer l'effet et au démontage.
- En développement, `StrictMode` joue « installer, nettoyer, installer » au premier montage. Ce n'est pas un bug à contourner : c'est un **révélateur** de nettoyage manquant.
- **Pas d'effet** pour une valeur calculable (valeur dérivée), pour réagir à un clic (gestionnaire), ni pour copier une prop (lis-la). Un `setState` direct dans un effet est un signal d'alarme (`set-state-in-effect`).
- Le Carnet **lit** le registre au démarrage avec l'**initialisation paresseuse** `useState(loadQuests)`, et l'**écrit** dans un effet `[quests]`. La lecture se méfie : clé absente, texte illisible ou valeur qui n'est pas un tableau donnent les quêtes de départ.

---

## Ton plan d'attaque

1. **Lis ce chapitre** en testant chaque exemple dans ton projet (1 h 15).
2. **Fais tourner la démo** [`carnet-memoire`](./projets-exemples/carnet-memoire/) et fais les trois expériences de la section 7 (30 min).
3. **Fais la Quête 6** dans [`quete-6.md`](./quete-6.md) (4-5 h, 4 phases).
4. **Passe le [test rapide](./test-rapide.md)** (20 min).

## Prochaines étapes

Ton Carnet se souvient de tout, et tu sais où ranger ce qui n'est pas un simple calcul. Avec l'état, le contexte et les effets, tu as en main les outils de base de React. Avant d'en ajouter d'autres, le cours fait une pause pour soigner l'apparence : une **passe sur l'interface**, pour que tes projets aient l'allure de vraies applications. Ensuite viendra le Chapitre 7.

👉 La passe sur l'interface, puis le Chapitre 7 *(à venir)*
