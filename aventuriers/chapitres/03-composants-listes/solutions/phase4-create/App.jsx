import Panel from "./Panel.jsx";
import QuestList from "./QuestList.jsx";
import "./App.css";

// 📚 Les données : un tableau d'objets, chacun avec un `id` unique (la future key).
const quests = [
  { id: 1, title: "Escorter la caravane", difficulty: 2, reward: 120, done: false },
  { id: 2, title: "Chasser le dragon de la montagne", difficulty: 5, reward: 900, done: false },
  { id: 3, title: "Livrer le message au roi", difficulty: 1, reward: 40, done: true },
  { id: 4, title: "Nettoyer la cave aux rats", difficulty: 1, reward: 25, done: true },
  // Pas de `reward` : QuestCard affichera la valeur par défaut, 0.
  { id: 5, title: "Retrouver le chat de l'aubergiste", difficulty: 1, done: true },
];

function App() {
  // On prépare les données AVANT le return.
  // `!quest.done` se lit « la quête n'est PAS terminée ».
  // .filter() renvoie déjà un NOUVEAU tableau : .sort() trie ce nouveau tableau,
  // et `quests` reste intact.
  const todoQuests = quests
    .filter((quest) => !quest.done)
    .sort((a, b) => b.reward - a.reward);

  const doneQuests = quests.filter((quest) => quest.done);

  // Liberté : le total des récompenses encore à gagner.
  const totalReward = todoQuests.reduce((total, quest) => total + quest.reward, 0);

  return (
    <>
      <header>
        <h1>📋 Le Tableau des quêtes</h1>
        <p className="subtitle">
          {todoQuests.length} {todoQuests.length > 1 ? "quêtes" : "quête"} à accomplir
          · {totalReward} pièces d'or à gagner
        </p>
      </header>

      <Panel title="À accomplir">
        <QuestList
          quests={todoQuests}
          emptyMessage="Plus rien à faire : la taverne est calme ce soir."
          canComplete={true}
        />
      </Panel>

      <Panel title="Terminées">
        <QuestList quests={doneQuests} emptyMessage="Aucune quête terminée pour l'instant." />
      </Panel>
    </>
  );
}

export default App;
