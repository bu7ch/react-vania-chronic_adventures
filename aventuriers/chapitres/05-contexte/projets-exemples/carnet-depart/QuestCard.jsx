import QuestActions from "./QuestActions.jsx";

function QuestCard({ quest, onToggle, onRemove }) {
  return (
    <article className="card quest-card">
      <h3>{quest.title}</h3>
      <p className="subtitle">
        {"⭐".repeat(quest.difficulty)} · {quest.reward} pièces d'or
      </p>
      <QuestActions
        questId={quest.id}
        done={quest.done}
        onToggle={onToggle} // 📦 Je ne fais que transmettre onToggle et onRemove
        onRemove={onRemove}
      />
    </article>
  );
}

export default QuestCard;
