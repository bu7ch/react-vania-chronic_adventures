import { useState } from "react";
import QuestForm from "./QuestForm.jsx";
import FilterBar from "./FilterBar.jsx";
import QuestBoard from "./QuestBoard.jsx";
import "./App.css";

// 📚 Les données de DÉPART. Elles ne changent jamais : c'est l'état qui évolue.
const initialQuests = [
  { id: 1, title: "Escorter la caravane", difficulty: 2, reward: 120, done: false },
  { id: 2, title: "Chasser le dragon de la montagne", difficulty: 5, reward: 900, done: false },
  { id: 3, title: "Livrer le message au roi", difficulty: 1, reward: 40, done: true },
];

function App() {
  // 🧠 L'ÉTAT vit ici, dans le plus proche parent de tous ceux qui en ont besoin.
  const [quests, setQuests] = useState(initialQuests);
  const [filter, setFilter] = useState("all"); // "all" | "todo" | "done"

  function addQuest(title, difficulty, reward) {
    // L'id est calculé DANS la fonction de mise à jour : c'est toujours la liste la plus récente.
    setQuests((current) => {
      const nextId = Math.max(0, ...current.map((quest) => quest.id)) + 1;
      return [...current, { id: nextId, title, difficulty, reward, done: false }];
    });
  }

  function toggleQuest(id) {
    setQuests((current) =>
      current.map((quest) => (quest.id === id ? { ...quest, done: !quest.done } : quest))
    );
  }

  function removeQuest(id) {
    setQuests((current) => current.filter((quest) => quest.id !== id));
  }

  // 🧮 Valeurs DÉRIVÉES : on les recalcule à chaque rendu, on ne les stocke pas.
  const remaining = quests.filter((quest) => !quest.done).length;
  const goldEarned = quests
    .filter((quest) => quest.done)
    .reduce((total, quest) => total + quest.reward, 0);

  return (
    <>
      <header>
        <h1>Carnet de quêtes</h1>
        <p className="subtitle">
          {remaining} {remaining > 1 ? "quêtes restantes" : "quête restante"} · {goldEarned} pièces d'or gagnées
        </p>
      </header>

      <QuestForm onAdd={addQuest} />
      <FilterBar filter={filter} onFilterChange={setFilter} />
      <QuestBoard quests={quests} filter={filter} onToggle={toggleQuest} onRemove={removeQuest} />
    </>
  );
}

export default App;
