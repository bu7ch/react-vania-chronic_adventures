import { useQuests } from "./QuestsContext.js";
import { useAdventurer } from "./AdventurerContext.js";

// 🌐 Le seul composant qui AGIT sur les quêtes : il va chercher les fonctions
// lui-même dans le contexte. Personne au-dessus n'a eu à les lui transmettre.
function QuestActions({ questId, done, assignee }) {
  const { toggleQuest, assignQuest, removeQuest } = useQuests();
  // L'aventurier actif arrive par le contexte : personne au-dessus ne l'a transmis.
  const activeAdventurer = useAdventurer();
  const isMine = assignee === activeAdventurer;

  return (
    <div className="actions">
      <button type="button" onClick={() => toggleQuest(questId)}>
        {done ? "Rouvrir" : "Terminer"}
      </button>
      <button type="button" onClick={() => assignQuest(questId, isMine ? null : activeAdventurer)}>
        {isMine ? "Rendre" : "Prendre"}
      </button>
      <button type="button" onClick={() => removeQuest(questId)}>
        Supprimer
      </button>
    </div>
  );
}

export default QuestActions;
