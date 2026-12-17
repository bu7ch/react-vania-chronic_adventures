# 🏆 Phase 4 Solution : CREATE libre (Le défi chronométré)

> ✋ Ne lis ce dossier qu'**après** avoir ajouté ton propre défi chronométré. C'est **une** solution possible, pas **la** seule : si la tienne respecte les contraintes, elle est juste.

## Pour l'essayer

Garde le `src/index.css` du Chapitre 2, puis copie dans `src/` les quatorze fichiers de ce dossier (sauf ce `README.md`). Ils remplacent ceux de ta Phase 1. Supprime aussi les `BugN.jsx` de la Phase 2 s'il en reste. Cette solution contient le bonus, et ses quêtes de départ ont un `assignee` : dans l'onglet Application, supprime une fois la clé `react-vania:quests` pour repartir de ces nouvelles quêtes. Lance `npm run dev`.

Ce code a été exécuté dans un projet Vite neuf (avec `StrictMode`) : `npm run lint` et `npm run build` passent sans erreur ni avertissement, la console reste vide pendant l'utilisation, et chaque exigence de la consigne a été vérifiée par un test.

## Ce qui change par rapport au Carnet de la Phase 1

Le point de départ est le Carnet qui se souvient ([`carnet-memoire/`](../../projets-exemples/carnet-memoire/)). Sept de ses fichiers n'ont **pas bougé** : `QuestsContext.js`, `DisplayContext.jsx`, `QuestForm.jsx`, `FilterBar.jsx`, `QuestBoard.jsx`, `QuestColumn.jsx` et `TavernClock.jsx`.

| Fichier | Ce qui change |
|---------|---------------|
| [`QuestChallenge.jsx`](./QuestChallenge.jsx) | **Nouveau.** Le défi d'une quête : le temps restant, le minuteur, les boutons et le message d'échec. ⭐ BONUS : Échap abandonne |
| [`QuestCard.jsx`](./QuestCard.jsx) | Affiche `<QuestChallenge />` sur une quête à accomplir. ⭐ BONUS : « 🛡️ Nom » ou « Libre » |
| [`App.css`](./App.css) | Un peu de place pour le défi (rien à comprendre ici) |
| [`AdventurerContext.js`](./AdventurerContext.js) | ⭐ BONUS. **Nouveau** ici, repris tel quel de la Phase 4 de la Quête 5 : le canal de l'aventurier actif et `useAdventurer()` |
| [`QuestActions.jsx`](./QuestActions.jsx) | ⭐ BONUS. Repris tel quel de la Quête 5 : le bouton « Prendre » / « Rendre » |
| [`QuestsProvider.jsx`](./QuestsProvider.jsx) | ⭐ BONUS. Les quêtes ont un `assignee`, et `assignQuest` rejoint les trois autres fonctions |
| [`App.jsx`](./App.jsx) | ⭐ BONUS. La liste déroulante de l'aventurier actif et son compte ; le filtre et l'aventurier actif relus et écrits dans le registre |

Sans le bonus, le défi ne touche que **trois** fichiers : `QuestChallenge.jsx` (créé), `QuestCard.jsx` (une ligne d'affichage et son import) et `App.css`.

```
App                       ← pose QuestsProvider
└── Carnet                ← ⭐ lit et écrit le filtre et l'aventurier actif dans le registre
    ├── <header>          ← TavernClock (un minuteur)
    ├── QuestForm
    ├── FilterBar
    └── QuestBoard
        └── QuestColumn
            └── QuestCard
                ├── QuestChallenge   ← ÉTAT secondsLeft ; un minuteur pendant le défi
                └── QuestActions
```

## Les choix, et pourquoi

**Où vit le temps restant ? Dans la carte.** C'est le premier piège de la consigne, et la question décisive : qui arrête le minuteur quand la quête est terminée ou supprimée ? Si le temps vit dans un composant **de la carte**, la réponse est : personne, il s'arrête tout seul. Terminer une quête la fait changer de colonne, et la supprimer la retire de la liste : dans les deux cas, la carte est **démontée**, son état disparaît, et React appelle le nettoyage de son effet. Aucune ligne à ajouter dans `toggleQuest` ni dans `removeQuest`.

```jsx
      {/* ⏳ Un défi seulement pour une quête à accomplir. Terminer la quête la fait changer
          de colonne : cette carte est démontée, et le nettoyage du défi arrête son minuteur. */}
      {!quest.done && <QuestChallenge />}
```

Les quêtes terminées n'ont pas de défi : `QuestChallenge` n'est affiché que si `!quest.done`. Plusieurs défis en même temps ? Chaque carte a **son** `QuestChallenge`, donc son propre état et son propre minuteur (exigence 6). Le défi est un composant à part, plutôt que quelques lignes de plus dans `QuestCard` : c'est une **liberté**, pour garder la carte lisible.

**Un seul état, et tout le reste se calcule.** `secondsLeft` vaut `null` (pas de défi), un nombre (le défi tourne), ou `0` (le défi a échoué). Le défi « tourne » et le message d'échec ne sont pas des états : ce sont des **valeurs dérivées**, comme le demande la consigne.

```jsx
  // Le temps restant : un état d'INTERFACE, jamais sauvegardé dans le registre.
  // null = pas de défi ; un nombre = les secondes restantes ; 0 = le défi a échoué.
  const [secondsLeft, setSecondsLeft] = useState(null);

  // 🧮 Valeur DÉRIVÉE : le défi tourne s'il reste du temps. Pas d'état « running » à tenir à jour.
  const running = secondsLeft !== null && secondsLeft > 0;
```

Le message d'échec s'affiche donc **une seule fois** (exigence 4) : il n'est écrit par aucun effet, il est **calculé** à chaque rendu tant que `secondsLeft` vaut 0. « Relancer le défi » remet 30 : le message disparaît de lui-même. L'échec n'est jamais enregistré dans les quêtes.

**Le minuteur : un effet, et le seul indispensable.** Faire baisser le temps chaque seconde, c'est parler à un système hors de React, le minuteur du navigateur.

```jsx
  // ⏱️ EFFET : synchroniser la carte avec un minuteur du navigateur, tant que le défi tourne.
  // Dépendances [running] : installé quand le défi démarre, nettoyé quand il s'arrête
  // (abandon, ou temps écoulé). Pas relancé à chaque seconde : `running` reste vrai.
  // 🧹 Le nettoyage s'exécute aussi au DÉMONTAGE de la carte : quête terminée (elle change
  // de colonne) ou supprimée. Le minuteur s'arrête donc avec elle, sans rien ajouter.
  useEffect(() => {
    if (!running) return;
    const timerId = setInterval(() => {
      // Forme fonction : la valeur la plus récente, sans lire `secondsLeft` dans l'effet.
      // Math.max : jamais sous 0, même si deux battements arrivaient avant le rendu.
      setSecondsLeft((current) => Math.max(current - 1, 0));
    }, 1000);
    return () => clearInterval(timerId);
  }, [running]);
```

- **Pourquoi `[running]`, et pas `[secondsLeft]` ?** L'effet lit `running`, rien d'autre : le tableau est complet. Le minuteur est installé quand le défi démarre et nettoyé quand il s'arrête (abandon, temps écoulé, démontage). Avec `[secondsLeft]`, il serait nettoyé puis réinstallé à **chaque** seconde, comme la correction du linter au Bug 2.
- **Pourquoi la forme fonction ?** C'est le troisième piège, celui du Bug 2. La fonction du minuteur est créée une fois, au démarrage du défi : si elle lisait `secondsLeft`, elle le verrait figé à 30. `(current) => ...` reçoit toujours la valeur la plus récente.
- **Pourquoi pas de `setState` dans le corps de l'effet ?** L'effet ne fait qu'installer : `setSecondsLeft` n'est appelé que plus tard, dans la fonction du minuteur. Le linter ne dit rien, à raison.
- **`if (!running) return;`** : sans défi, l'effet n'installe rien, donc il n'a rien à nettoyer.
- **`Math.max(current - 1, 0)` est une liberté**, une prudence en plus : le temps ne peut pas passer sous 0, même si deux battements arrivaient avant le rendu suivant. Dès que `secondsLeft` atteint 0, `running` devient faux, et le nettoyage arrête le minuteur.

**`StrictMode` ne t'aidera pas ici, et c'était le deuxième piège.** Le défi démarre sur un **clic**, dans une carte déjà affichée : ce n'est pas un montage, donc pas de répétition « installer, nettoyer, installer ». Sans le `return () => clearInterval(timerId)`, le premier défi semblerait parfait. Mais abandonne, puis relance : l'ancien minuteur tourne encore, et le temps baisse de **deux** secondes par seconde. Pire : même sans relancer, le minuteur abandonné continue de battre. À son battement suivant, il calcule `Math.max(null - 1, 0)`, soit 0, et « 💀 Temps écoulé : défi échoué ! » s'affiche environ une seconde après l'abandon. C'est pour ça que la consigne demande de tester exprès ce scénario.

**Pas de sauvegarde du temps restant.** `QuestChallenge` n'écrit rien dans le registre : le défi est un état d'interface, de courte durée. Au rechargement, `useState(null)` repart de zéro : aucun défi, et les quêtes sont toujours là, relues par `loadQuests` (exigence 7).

## Bonus (marqué `⭐ BONUS` dans le code)

**1. Le Carnet se souvient de tout.** D'abord, l'aventurier actif de la Quête 5 revient : `AdventurerContext.js` et `QuestActions.jsx` sont repris tels quels de la solution de la Quête 5, et les quêtes retrouvent leur `assignee` et `assignQuest`. Les attributions font partie des quêtes : l'effet `[quests]` les sauvegarde déjà, sans rien ajouter.

Puis, pour le filtre et l'aventurier actif, la même recette que pour les quêtes. La **lecture** au démarrage, par initialisation paresseuse : `useState(loadFilter)` et `useState(loadAdventurer)`. Pas de JSON, ces valeurs sont déjà du texte. Une valeur absente ou inconnue ramène la valeur par défaut :

```jsx
// ⭐ BONUS : le filtre et l'aventurier actif ont chacun leur tiroir dans le registre.
const FILTER_KEY = "react-vania:filter";
const ADVENTURER_KEY = "react-vania:adventurer";
const filters = ["all", "todo", "done"];
const adventurers = ["Aragorn", "Gandalf", "Legolas"];

// ⭐ BONUS : LIRE le registre, pour la valeur de départ (initialisation paresseuse plus bas).
// On garde ce qui est lu seulement si c'est une valeur connue : une clé absente (getItem
// renvoie null) ou un texte inattendu ramène la valeur par défaut. Pas de JSON ici :
// ces valeurs sont déjà du texte, rien à traduire.
// liste.includes(valeur) vaut true si la valeur est dans le tableau, false sinon.
function loadFilter() {
  const saved = localStorage.getItem(FILTER_KEY);
  return filters.includes(saved) ? saved : "all";
}

function loadAdventurer() {
  const saved = localStorage.getItem(ADVENTURER_KEY);
  return adventurers.includes(saved) ? saved : "Aragorn";
}
```

L'**écriture**, dans un effet par donnée, chacun avec **sa** dépendance : changer de filtre ne réécrit pas l'aventurier. Rien ne reste en marche après eux : pas de nettoyage.

```jsx
  // ⭐ BONUS : l'aventurier actif de la Quête 5, choisi dans l'en-tête et lu par QuestActions
  // (voir AdventurerContext.js). Sa valeur de départ vient du registre.
  const [activeAdventurer, setActiveAdventurer] = useState(loadAdventurer);

  // ⭐ BONUS : ÉCRIRE le registre. Deux EFFETS : on sort de React pour toucher le navigateur.
  // Un effet par donnée, chacun avec SA dépendance : changer de filtre ne réécrit pas
  // l'aventurier. Rien ne reste en marche après eux : pas de nettoyage.
  // Le tiroir du filtre. [filter] : seule valeur lue.
  useEffect(() => {
    localStorage.setItem(FILTER_KEY, filter);
  }, [filter]);

  // Le tiroir de l'aventurier actif. [activeAdventurer] : seule valeur lue. Pas de nettoyage.
  useEffect(() => {
    localStorage.setItem(ADVENTURER_KEY, activeAdventurer);
  }, [activeAdventurer]);
```

Pourquoi deux effets plutôt qu'un seul `[filter, activeAdventurer]` ? Un seul marcherait, mais réécrirait les deux tiroirs à chaque changement de l'un d'eux. Un effet par donnée dit clairement ce qu'il synchronise.

Le panneau « Vu par Gandalf » et le message de repos de la Quête 5 ne sont **pas** repris : la consigne ne demande que la liste déroulante, son contexte, les `assignee` et le bouton « Prendre » / « Rendre ».

**2. Échap pour abandonner.** Un second effet dans `QuestChallenge`, avec le même tableau et la même raison que le minuteur : l'écouteur n'est branché que pendant le défi.

```jsx
  // ⭐ BONUS : Échap abandonne le défi. EFFET : un écouteur sur toute la page (window),
  // branché seulement pendant le défi. Même tableau, même raison que le minuteur.
  // 🧹 Le nettoyage retire la MÊME fonction handleKeyDown.
  useEffect(() => {
    if (!running) return;
    function handleKeyDown(event) {
      // event.key : le nom de la touche pressée ("Escape" pour Échap).
      if (event.key === "Escape") setSecondsLeft(null);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [running]);
```

Chaque défi en cours a son propre écouteur : un appui sur Échap les abandonne **tous**, comme demandé. Une autre touche ne fait rien. Le nettoyage retire **la même** fonction `handleKeyDown`, celle que l'effet a branchée : après un abandon, un échec ou une quête terminée, plus aucun écouteur ne reste.

### Libertés prises, et pourquoi

- **`QuestChallenge` est un composant à part**, au lieu de quelques lignes dans `QuestCard` : la carte reste courte, et tout le défi est dans un seul fichier.
- **`Math.max(current - 1, 0)`** : une prudence, pour que le temps ne passe jamais sous 0.
- **Le style du défi** dans `App.css` : les boutons et le temps sur une ligne, et des chiffres de même largeur pour que le temps ne fasse pas trembler la ligne.
- **Aucune des idées de libertés de la consigne** (défi réussi, rouge sous 10 secondes, durée au choix) n'est ajoutée : elles sont à toi.

---

## Les 4 questions de relecture

### 1. Recharge la page pendant un défi. Que reste-t-il ?

### Réponse

**Du défi, rien ; des quêtes, tout.** Le temps restant vit dans l'état de `QuestChallenge`, dans la mémoire de la page : recharger l'efface, et `useState(null)` repart sans défi. Les quêtes, elles, sont relues dans le registre par `loadQuests`.

C'est raisonnable : un défi dure trente secondes, c'est un état d'**interface**, pas une donnée du Carnet. Le retrouver à moitié écoulé après un rechargement serait plutôt une surprise.

Si tu voulais le faire, sauvegarder les secondes restantes ne suffirait pas : pendant que la page est fermée, personne ne les décompte. Il faudrait ranger **le moment où le défi se termine** (l'heure de fin), puis, au démarrage, calculer le temps restant à partir de l'heure actuelle. Si l'heure de fin est déjà passée, le défi a échoué pendant ton absence.

### 2. Lance un défi, filtre « Terminées », puis reviens à « Toutes ». Que devient le défi ?

### Réponse

**Il disparaît.** Avec le filtre « Terminées », `Carnet` n'affiche plus la colonne « À accomplir » : la colonne, ses cartes et leurs `QuestChallenge` sont **démontés**. Leur état disparaît avec eux, et le nettoyage de l'effet arrête le minuteur. En revenant à « Toutes », les cartes sont **montées** à nouveau, avec un état neuf : `secondsLeft` vaut `null`, le bouton « Lancer le défi (30 s) » est revenu. Le mode compact, lui, ne démonte rien : le défi continue.

Pour survivre au filtre, le temps restant devrait vivre **plus haut**, dans un composant qui n'est jamais démonté : dans `Carnet`, ou dans le Provider. Par exemple un objet qui associe l'`id` d'une quête à son temps restant. Mais alors, plus rien n'est démonté quand la quête est terminée ou supprimée : il faudrait arrêter le défi **soi-même**. Retirer l'entrée de la quête dans `toggleQuest` et `removeQuest`, ou ne faire tourner le défi que si la quête existe encore et reste à accomplir. Choisir où vit un état, c'est choisir combien de temps il dure, et qui doit faire le ménage.

### 3. Deux défis, l'horloge affichée. Combien de minuteurs ?

### Réponse

**Trois** : un par défi en cours, plus celui de l'horloge. Après un abandon, **deux**. Pour le vérifier, ajoute provisoirement un `console.log` différent dans chaque fonction de minuteur (« tic » pour l'horloge, « ⏳ » pour un défi) et compte les lignes par seconde : trois, puis deux. Avec le bonus, deux écouteurs Échap sont aussi branchés pendant les deux défis, puis un seul. Ce ne sont pas des minuteurs, mais ils se comptent de la même façon : ce que tes effets laissent en marche.

### 4. Regarde ton Carnet comme un joueur.

### Réponse

Pas de réponse unique : c'est ton regard qui compte. Ce qu'on remarque sur cette solution, avec une idée pour chacun :

- **Les boutons de la carte bougent.** Le défi s'insère au-dessus de « Terminer », « Prendre » et « Supprimer » : quand il apparaît ou disparaît, toute la ligne d'actions saute. Idée : réserver la place du défi, ou le placer après les actions.
- **Le temps qui défile n'attire pas l'œil.** `⏳ 29 s` a la même taille et la même couleur que le reste de la carte, et rien ne change quand il ne reste que quelques secondes. Idée : un temps plus grand, en rouge sous 10 secondes (c'est une des libertés de la consigne).
- **Le message d'échec se perd.** Il a l'air d'une ligne de texte comme les autres, au milieu de la carte. Idée : une couleur et un fond qui tranchent, ou un cadre autour de la carte qui a échoué.

Garde ces notes : ce sont les points de départ de la passe sur l'interface qui suit ce chapitre.
