import QuestCard from "./QuestCard.jsx";

// Un message adapté à chaque filtre, quand la liste affichée est vide.
const emptyMessages = {
  all: "Le carnet est vide. Ajoute ta première quête !",
  todo: "Plus rien à accomplir. Repose-toi à la taverne.",
  done: "Aucune quête terminée pour l'instant. Au travail !",
};

// QuestList n'a PAS d'état : elle reçoit la liste DÉJÀ filtrée par App,
// et transmet à chaque carte les fonctions de App.
function QuestList({ quests, filter, onToggle, onRemove }) {
  if (quests.length === 0) {
    return <p className="empty">{emptyMessages[filter]}</p>;
  }

  return (
    <section className="quest-list">
      {quests.map((quest) => (
        <QuestCard
          key={quest.id} // un id stable qui vient des données : jamais l'indice
          title={quest.title}
          difficulty={quest.difficulty}
          reward={quest.reward}
          done={quest.done}
          // On « fixe » l'id ici : la carte n'a pas besoin de le connaître.
          onToggle={() => onToggle(quest.id)}
          onRemove={() => onRemove(quest.id)}
        />
      ))}
    </section>
  );
}

export default QuestList;
