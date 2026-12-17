import { useQuests } from "./QuestsContext.jsx";

// 🌐 Le seul composant qui AGIT sur les quêtes : il va chercher les fonctions
// lui-même dans le contexte. Personne au-dessus n'a eu à les lui transmettre.
function QuestActions({ questId, done }) {
  const { toggleQuest, removeQuest } = useQuests();

  return (
    <div className="actions">
      <button type="button" onClick={() => toggleQuest(questId)}>
        {done ? "Rouvrir" : "Terminer"}
      </button>
      <button type="button" onClick={() => removeQuest(questId)}>
        Supprimer
      </button>
    </div>
  );
}

export default QuestActions;
