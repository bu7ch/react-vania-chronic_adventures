// QuestCard : affiche UNE quête et PRÉVIENT son parent au clic,
// en appelant les fonctions reçues. Elle ne modifie jamais `done` elle-même.
function QuestCard({ title, difficulty, reward, done, onToggle, onRemove }) {
  return (
    <article className={done ? "card quest-card done" : "card quest-card"}>
      <h2>
        {done && "✅ "}
        {title}
      </h2>
      <p className="subtitle">
        <span className={`stars level-${difficulty}`}>{"⭐".repeat(difficulty)}</span> ·{" "}
        💰 {reward} pièce{reward > 1 ? "s" : ""} d'or
      </p>

      <div className="actions">
        {/* onClick reçoit une FONCTION (pas un appel) : React l'appellera au clic. */}
        <button type="button" onClick={onRemove}>
          Supprimer
        </button>
        {/* Le 2e bouton de .actions est doré par index.css : c'est l'action principale. */}
        <button type="button" onClick={onToggle}>
          {done ? "Rouvrir" : "Terminer"}
        </button>
      </div>
    </article>
  );
}

export default QuestCard;
