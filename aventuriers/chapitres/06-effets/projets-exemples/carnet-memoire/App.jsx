import { useState } from "react";
import { useQuests } from "./QuestsContext.js";
import { QuestsProvider } from "./QuestsProvider.jsx";
import { DisplayContext } from "./DisplayContext.jsx";
import QuestForm from "./QuestForm.jsx";
import FilterBar from "./FilterBar.jsx";
import QuestBoard from "./QuestBoard.jsx";
import QuestColumn from "./QuestColumn.jsx";
import TavernClock from "./TavernClock.jsx";
import "./App.css";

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

  // 🕰️ Afficher ou masquer l'horloge. Masquer DÉMONTE TavernClock : son nettoyage s'exécute
  // et le minuteur s'arrête. C'est le moyen de l'observer.
  const [showClock, setShowClock] = useState(true);

  // 🧮 Valeurs DÉRIVÉES : on les recalcule à chaque rendu, on ne les stocke pas.
  const todo = quests.filter((quest) => !quest.done);
  const done = quests.filter((quest) => quest.done);
  const goldEarned = done.reduce((total, quest) => total + quest.reward, 0);

  return (
    // React 19 : <DisplayContext value=...> fonctionne comme <QuestsContext value=...>.
    <DisplayContext value={display}>
      <header>
        <h1>Carnet de quêtes</h1>
        <p className="subtitle">
          {todo.length} {todo.length > 1 ? "quêtes restantes" : "quête restante"} · {goldEarned} pièces d'or gagnées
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
  );
}

export default App;
