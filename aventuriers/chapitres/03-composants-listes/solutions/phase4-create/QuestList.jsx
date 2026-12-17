import QuestCard from "./QuestCard.jsx";

// 🗂️ QuestList : reçoit un TABLEAU de quêtes et fabrique une QuestCard par quête.
// `emptyMessage` : le texte à afficher si le tableau est vide.
// `canComplete = false` : par défaut, pas de bouton « Terminer ».
function QuestList({ quests, emptyMessage, canComplete = false }) {
  // Cas « liste vide » : traité AVANT le return principal.
  if (quests.length === 0) {
    return <p className="subtitle">{emptyMessage}</p>;
  }

  return (
    <ul className="quest-list">
      {quests.map((quest) => (
        // La key va sur l'élément le plus extérieur renvoyé par le .map() : QuestCard.
        <QuestCard
          key={quest.id}
          title={quest.title}
          difficulty={quest.difficulty}
          reward={quest.reward}
        >
          {canComplete && (
            <button onClick={() => console.log("Quête terminée !")}>Terminer</button>
          )}
        </QuestCard>
      ))}
    </ul>
  );
}

export default QuestList;
