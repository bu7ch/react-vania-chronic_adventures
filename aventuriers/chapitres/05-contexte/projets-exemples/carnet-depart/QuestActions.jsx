// Le seul composant qui APPELLE vraiment `onToggle` et `onRemove`.
function QuestActions({ questId, done, onToggle, onRemove }) {
  return (
    <div className="actions">
      <button type="button" onClick={() => onToggle(questId)}>
        {done ? "Rouvrir" : "Terminer"}
      </button>
      <button type="button" onClick={() => onRemove(questId)}>
        Supprimer
      </button>
    </div>
  );
}

export default QuestActions;
