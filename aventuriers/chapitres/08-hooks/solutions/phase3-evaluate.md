# Phase 3 Solutions : EVALUATE (Évaluer)

> ✋ Ne lis ce fichier qu'**après** avoir rempli tes grilles et écrit tes raisons.

Ces pistes te servent à comparer ton raisonnement, pas à le remplacer. Les notes de la Partie A et le dernier cas de la Partie B se discutent. Pour les autres cas, une réponse est nettement meilleure que les autres.

Les questions de la [section 6](../README.md#les-questions-dans-lordre) reviennent partout :

1. Est-ce que cela **dessine** quelque chose ?
2. Y a-t-il un **hook dedans** ?
3. Est-ce que je cherche à **partager** un état ?
4. Est-ce que cela se **répète**, ou **encombre** ?
5. Est-ce que je sais le **nommer** ?

## Partie A : deux besoins, deux façons

Une grille possible (5 = le mieux) :

| Critère | Jauges A | Jauges B | Tour C | Tour D |
|---------|----------|----------|--------|--------|
| Le code est court pour ce qu'il fait | 2 | 5 | 2 : le même effet, recopié | 5 |
| Rien n'est écrit deux fois, ni calcul, ni effet, ni JSX | 2 : tout le JSX est double | 5 | 1 | 5 |
| La nouvelle demande touche peu d'endroits | 2 : un état, un appel, un paragraphe et une barre | 5 : un état et une ligne `<Bar>` | 1 : un état et un effet de plus | 5 : une ligne `useOnline()` |
| On risque peu d'oublier un morceau | 2 : une largeur à recopier | 5 | 2 : un nettoyage à recopier | 5 |
| Un camarade comprend vite ce que le composant affiche | 4 | 5 | 3 : l'effet cache l'affichage | 5 |
| Les noms disent la vérité sur ce qu'ils contiennent | 1 : `useBar` n'est pas un hook | 5 | 5 | 5 |
| **Total** | **13** | **30** | **14** | **30** |

Tes nombres diffèrent ? C'est attendu. Ce qui compte, c'est l'ordre : B devant A, D devant C.

1. **Écran 1, les jauges : la version B**, un composant. **Écran 2, la tour du corbeau : la version D**, un hook. Les deux écrans se ressemblent, car du code y est recopié. Mais dans le premier, ce qui se répète est de l'**affichage**. Dans le second, c'est un état avec son effet. **Le total est d'accord**, et largement : 30 contre 13, puis 30 contre 14. S'il te donne tort, relis tes notes, mais garde ta raison : un total n'est qu'une addition, où tous les critères pèsent autant.
2. **Non, `useBar` n'est pas un hook.** Il n'y en a aucun à l'intérieur : c'est un calcul. Le linter ne dit rien, car appeler une simple fonction en haut d'un composant est permis. Le nom ment quand même. Et le plus gros est **encore** écrit deux fois : les deux paragraphes et les deux barres.
3. **Non, ces deux états ne peuvent pas se contredire longtemps.** Chacun copie la même source extérieure, `navigator.onLine`, et entend les mêmes événements. Dans le Bug 2, il n'y avait aucune source commune : chaque bourse **était** l'original. Appeler `useOnline` une seule fois dans `Tower`, puis passer une prop, est juste aussi. Le hook reste utile si les composants sont éloignés.
4. **`<Connection />` dessine, il ne donne pas de valeur.** Le bouton a besoin de `isOnline` pour son `disabled`. Un composant renvoie du JSX à l'écran, pas un booléen à son voisin. Ton camarade aurait raison si tous les endroits montraient le **même** témoin de connexion.

## Partie B : hook, composant, contexte, simple fonction, ou rien ?

| Situation | Choix | Pourquoi |
|-----------|-------|----------|
| Le portrait rond | Composant | Il dessine |
| 125 secondes en « 2 min 05 » | Simple fonction | Un calcul, sans hook dedans, à deux endroits |
| La fenêtre assez large, avec `resize` | Hook | Un état, un écouteur et son nettoyage, dans trois composants qui affichent autre chose |
| La langue du jeu | Contexte | Un état à partager, lu partout |
| Le champ de recherche | Rien | Une ligne de `useState`, déjà claire |
| « Nouveau record » | Rien | Une valeur dérivée, à un seul endroit |
| L'or, entre l'en-tête et la boutique | Rien : l'état remonte dans `App` | Il faut partager l'état. Un hook ne le ferait pas, et un contexte serait trop pour deux enfants directs |
| Les trois brouillons | Hook | La lecture, l'état et l'effet reviennent trois fois. Une clé par brouillon : souviens-toi du Bug 5 |
| Mélanger les cartes | Simple fonction | Aucun hook dedans, deux fichiers. Comme un dé, on l'appelle dans un gestionnaire, pas pendant le rendu |
| Le bouton avec une icône | Composant | Il dessine |
| L'effet de trois lignes, utilisé une fois | Les deux se défendent, plutôt rien | Il ne se répète pas, et vingt lignes se lisent d'un coup d'œil |

Compte tes hooks : **2** sur 11 situations. Si tu en as beaucoup plus, relis [« Trois hooks de trop »](../README.md#trois-hooks-de-trop).

## Partie C : le code d'un camarade

**Les deux cas obligatoires :**

| Ce qu'il a écrit | Décision |
|------------------|----------|
| `useGame()`, 150 lignes | **Changer.** Quatre sujets sans lien : impossible de le nommer en quelques mots. Un hook par sujet qui en mérite un, et le reste sur place |
| `useMonsterTurn`, appelé une fois | **Garder.** Un effet délicat, un minuteur, un nettoyage, et un nom qui raconte. « Encombrer » est la seconde bonne raison |

**Les quatre cas facultatifs** (« si tu as le temps » : ils ne manquent pas à ta quête si tu les as sautés) :

| Ce qu'il a écrit | Décision |
|------------------|----------|
| `useDamage(turn, roll)` | **Changer.** Aucun hook dedans. Appelée `monsterDamage`, cette simple fonction peut servir dans le réducteur, où un hook est interdit |
| `useCombat()` appelé aussi dans le journal | **Changer.** Deux appels, deux combats, et une seule sauvegarde que chacun écrase. Passer `log` en prop |
| Un contexte pour donner `hero` à un enfant direct | **Changer.** Une prop suffit |
| `useSave(key, value)` dans trois composants | **Garder.** Un seul code, trois valeurs, trois clés. C'est exactement son travail |

## Débat

1. Il gagne des composants courts. Ceux qui lisent son code paient en fichiers à ouvrir et en allers-retours. Le code n'a pas fondu, il a **déménagé**. Déplacer n'est pas simplifier : un hook aide s'il a un sujet et un nom, pas parce qu'il raccourcit un autre fichier.
2. *(Facultative, « si tu as le temps ».)* **Pour :** `useCombat` a un seul sujet et un nom évident. Grâce à lui, `App` ne parle que d'affichage, et chaque question a son fichier. **Contre :** il n'est appelé qu'une fois, et le total des lignes a un peu augmenté. Pour suivre un clic jusqu'à la règle, il faut traverser un fichier de plus.
3. Une **raison** de changer d'avis, par exemple : un deuxième composant a vraiment besoin du même effet. Ou l'effet devient délicat : des dépendances, une condition, un cas oublié. Ou encore, on ne voit plus ce que le composant affiche. « Il fait plus de trente lignes » n'est pas une raison : c'est un nombre.
