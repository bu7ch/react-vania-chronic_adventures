// 📜 QuestCard : UNE quête. Tout ce qu'elle affiche arrive par ses props.

// Petite fonction utilitaire (Chapitre 1) : traduit un nombre en mot.
// Le `if` est autorisé ici : on est dans une fonction JavaScript normale, pas dans le JSX.
function difficultyLabel(difficulty) {
  if (difficulty <= 1) {
    return "Facile";
  }
  if (difficulty <= 3) {
    return "Moyen";
  }
  return "Mortel";
}

// `reward = 0` : valeur par défaut si la quête n'a pas de récompense.
// `children` : ce que le parent glisse entre <QuestCard> et </QuestCard> (ici, le bouton).
function QuestCard({ title, difficulty, reward = 0, children }) {
  // On prépare tout AVANT le return, en JavaScript normal.
  const stars = "⭐".repeat(difficulty);
  const label = difficultyLabel(difficulty);
  const className = difficulty >= 4 ? "quest deadly" : "quest";

  return (
    <li className={className}>
      <h3>{title}</h3>
      <p>
        {stars} {label} · {reward} pièces d'or
      </p>
      {reward > 500 && <p className="well-paid">💰 Très bien payée</p>}
      {children}
    </li>
  );
}

export default QuestCard;
