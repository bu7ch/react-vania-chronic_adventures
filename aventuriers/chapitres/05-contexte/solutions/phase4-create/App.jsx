import { useState } from "react";
import { useQuests } from "./QuestsContext.js";
import { QuestsProvider } from "./QuestsProvider.jsx";
import { DisplayContext } from "./DisplayContext.jsx";
import { AdventurerContext } from "./AdventurerContext.js";
import QuestForm from "./QuestForm.jsx";
import FilterBar from "./FilterBar.jsx";
import QuestBoard from "./QuestBoard.jsx";
import QuestColumn from "./QuestColumn.jsx";
import "./App.css";

const adventurers = ["Aragorn", "Gandalf", "Legolas"];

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
  const [filter, setFilter] = useState("all"); // "all" | "todo" | "done"

  // 🎛️ Le mode d'affichage est lu par QuestCard. Ici, une simple prop ne traverserait
  // qu'UN composant (QuestColumn) : une prop suffirait, comme pour le filtre.
  // On en fait un contexte pour avoir un DEUXIÈME exemple, volontairement petit :
  // une donnée qui n'est pas l'état principal, avec une valeur par défaut utile ("normal").
  // Il deviendrait vraiment rentable pour un réglage lu par beaucoup de composants éloignés.
  const [display, setDisplay] = useState("normal"); // "normal" | "compact"

  // 🛡️ L'aventurier actif est choisi ICI (la liste déroulante de l'en-tête) et lu loin
  // plus bas (QuestActions). L'état vit donc dans Carnet, qui le fournit avec
  // AdventurerContext (voir la justification dans AdventurerContext.js).
  const [activeAdventurer, setActiveAdventurer] = useState("Aragorn");

  // ⭐ BONUS : le panneau « Vu par Gandalf » s'ouvre avec un bouton.
  // Fermé au départ, car ses cartes répètent celles du tableau.
  const [showGandalfView, setShowGandalfView] = useState(false);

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
          {/* ⭐ BONUS : un message à part quand l'aventurier actif n'a rien à faire. */}
          <p className="subtitle">
            {myTodo === 0
              ? `${activeAdventurer} se repose à la taverne`
              : `${activeAdventurer} : ${myTodo} ${myTodo > 1 ? "quêtes" : "quête"} à accomplir`}
          </p>
          <button type="button" onClick={() => setDisplay(display === "normal" ? "compact" : "normal")}>
            {display === "normal" ? "Affichage compact" : "Affichage normal"}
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

        {/* ⭐ BONUS : « Vu par Gandalf ». Un SECOND Provider du même contexte, placé
            autour de ce panneau seulement. Le plus proche gagne : les QuestActions
            de ce panneau entendent "Gandalf", quel que soit l'aventurier actif. */}
        <button
          type="button"
          className="gandalf-toggle"
          onClick={() => setShowGandalfView(!showGandalfView)}
        >
          {showGandalfView ? "Masquer la vue de Gandalf" : "Vu par Gandalf"}
        </button>
        {showGandalfView && (
          <AdventurerContext value="Gandalf">
            <div className="gandalf-view">
              <QuestColumn
                title="Vu par Gandalf"
                quests={todo}
                emptyMessage="Rien à accomplir, même pour Gandalf."
              />
            </div>
          </AdventurerContext>
        )}
      </DisplayContext>
    </AdventurerContext>
  );
}

export default App;
