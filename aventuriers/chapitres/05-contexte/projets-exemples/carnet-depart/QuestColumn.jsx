import QuestCard from "./QuestCard.jsx";

function QuestColumn({ title, quests, emptyMessage, onToggle, onRemove }) {
  return (
    <section className="column">
      <h2>{title}</h2>
      {quests.length === 0 ? (
        <p className="empty">{emptyMessage}</p>
      ) : (
        quests.map((quest) => (
          <QuestCard
            key={quest.id}
            quest={quest}
            onToggle={onToggle} // 📦 Je ne fais que transmettre onToggle et onRemove
            onRemove={onRemove}
          />
        ))
      )}
    </section>
  );
}

export default QuestColumn;
