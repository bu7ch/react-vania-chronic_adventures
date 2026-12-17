import { useContext } from "react";
import { DisplayContext } from "./DisplayContext.jsx";
import QuestActions from "./QuestActions.jsx";

// `quest` reste une prop : c'est la donnée de CETTE carte, pas une donnée partagée.
// Le mode d'affichage, lui, vient du contexte : personne ne l'a passé en prop.
function QuestCard({ quest }) {
  const display = useContext(DisplayContext); // "normal" sans Provider

  return (
    <article className="card quest-card">
      <h3>{quest.title}</h3>
      <p className="subtitle">
        {"⭐".repeat(quest.difficulty)}
        {display === "normal" && ` · ${quest.reward} pièces d'or`}
      </p>
      {/* `assignee` fait partie de SA quête : ce n'est pas l'aventurier actif. */}
      <p>{quest.assignee === null ? "Libre" : `🛡️ ${quest.assignee}`}</p>
      <QuestActions questId={quest.id} done={quest.done} assignee={quest.assignee} />
    </article>
  );
}

export default QuestCard;
