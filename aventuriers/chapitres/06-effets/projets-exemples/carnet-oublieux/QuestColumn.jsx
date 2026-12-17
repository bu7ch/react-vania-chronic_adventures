import QuestCard from "./QuestCard.jsx";

// Une colonne reçoit ses quêtes en props : c'est SA donnée, elle l'affiche.
// Elle ne transmet plus rien « pour les autres ».
function QuestColumn({ title, quests, emptyMessage }) {
  return (
    <section className="column">
      <h2>{title}</h2>
      {quests.length === 0 ? (
        <p className="empty">{emptyMessage}</p>
      ) : (
        quests.map((quest) => <QuestCard key={quest.id} quest={quest} />)
      )}
    </section>
  );
}

export default QuestColumn;
