import QuestColumn from "./QuestColumn.jsx";

function QuestBoard({ quests, filter, onToggle, onRemove }) {
  const todo = quests.filter((quest) => !quest.done);
  const done = quests.filter((quest) => quest.done);

  return (
    <div className="board">
      {filter !== "done" && (
        <QuestColumn
          title="À accomplir"
          quests={todo}
          emptyMessage="Aucune quête à accomplir. Le royaume est en paix !"
          onToggle={onToggle} // 📦 Je ne fais que transmettre onToggle et onRemove
          onRemove={onRemove}
        />
      )}
      {filter !== "todo" && (
        <QuestColumn
          title="Terminées"
          quests={done}
          emptyMessage="Aucune quête terminée pour l'instant."
          onToggle={onToggle} // 📦 Je ne fais que transmettre onToggle et onRemove
          onRemove={onRemove}
        />
      )}
    </div>
  );
}

export default QuestBoard;
