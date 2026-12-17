import { useEffect, useState } from "react";
import { useQuests } from "./QuestsContext.js";
import { QuestsProvider } from "./QuestsProvider.jsx";
import { DisplayContext } from "./DisplayContext.jsx";
import { AdventurerContext } from "./AdventurerContext.js";
import QuestForm from "./QuestForm.jsx";
import FilterBar from "./FilterBar.jsx";
import QuestBoard from "./QuestBoard.jsx";
import QuestColumn from "./QuestColumn.jsx";
import TavernClock from "./TavernClock.jsx";
import "./App.css";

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

// 🌐 App ne fait plus qu'une chose : installer le Provider autour du carnet.
// Tout ce qui est DANS le Provider peut lire les quêtes avec useQuests().
function App() {
  return (
    <QuestsProvider>
      <Carnet />
    </QuestsProvider>
  );
}

function Carnet() {
  const { quests, addQuest } = useQuests();

  // 🧠 Le filtre reste un ÉTAT local avec de simples props, et c'est voulu :
  // seul FilterBar (un niveau plus bas) en a besoin, le contexte serait du luxe.
  // ⭐ BONUS : sa valeur de départ vient du registre.
  const [filter, setFilter] = useState(loadFilter); // "all" | "todo" | "done"

  // 🎛️ Le mode d'affichage est lu par QuestCard. Ici, une simple prop ne traverserait
  // qu'UN composant (QuestColumn) : une prop suffirait, comme pour le filtre.
  // On en fait un contexte pour avoir un DEUXIÈME exemple, volontairement petit :
  // une donnée qui n'est pas l'état principal, avec une valeur par défaut utile ("normal").
  // Il deviendrait vraiment rentable pour un réglage lu par beaucoup de composants éloignés.
  const [display, setDisplay] = useState("normal"); // "normal" | "compact"

  // 🕰️ Afficher ou masquer l'horloge. Masquer DÉMONTE TavernClock : son nettoyage s'exécute
  // et le minuteur s'arrête. C'est le moyen de l'observer.
  const [showClock, setShowClock] = useState(true);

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

  // 🧮 Valeurs DÉRIVÉES : on les recalcule à chaque rendu, on ne les stocke pas.
  const todo = quests.filter((quest) => !quest.done);
  const done = quests.filter((quest) => quest.done);
  const goldEarned = done.reduce((total, quest) => total + quest.reward, 0);
  const myTodo = todo.filter((quest) => quest.assignee === activeAdventurer).length;

  return (
    // React 19 : on peut imbriquer plusieurs Providers, chacun son canal.
    <AdventurerContext value={activeAdventurer}>
      <DisplayContext value={display}>
        <header>
          <h1>Carnet de quêtes</h1>
          <p className="subtitle">
            {todo.length} {todo.length > 1 ? "quêtes restantes" : "quête restante"} · {goldEarned} pièces d'or gagnées
          </p>
          <label htmlFor="active-adventurer">Aventurier actif</label>
          <select
            id="active-adventurer"
            value={activeAdventurer}
            onChange={(event) => setActiveAdventurer(event.target.value)}
          >
            {adventurers.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <p className="subtitle">
            {activeAdventurer} : {myTodo} {myTodo > 1 ? "quêtes" : "quête"} à accomplir
          </p>
          <button type="button" onClick={() => setDisplay(display === "normal" ? "compact" : "normal")}>
            {display === "normal" ? "Affichage compact" : "Affichage normal"}
          </button>
          {showClock && <TavernClock />}
          <button type="button" onClick={() => setShowClock(!showClock)}>
            {showClock ? "Masquer l'horloge" : "Afficher l'horloge"}
          </button>
        </header>

        <QuestForm onAdd={addQuest} />
        <FilterBar filter={filter} onFilterChange={setFilter} />

        {/* 🧩 COMPOSITION : Carnet construit les colonnes et les glisse DANS QuestBoard.
            QuestBoard reçoit des `children` : il ne connaît ni les quêtes ni les fonctions,
            il n'a donc plus rien à faire transiter. */}
        <QuestBoard>
          {filter !== "done" && (
            <QuestColumn
              title="À accomplir"
              quests={todo}
              emptyMessage="Aucune quête à accomplir. Le royaume est en paix !"
            />
          )}
          {filter !== "todo" && (
            <QuestColumn
              title="Terminées"
              quests={done}
              emptyMessage="Aucune quête terminée pour l'instant."
            />
          )}
        </QuestBoard>
      </DisplayContext>
    </AdventurerContext>
  );
}

export default App;
