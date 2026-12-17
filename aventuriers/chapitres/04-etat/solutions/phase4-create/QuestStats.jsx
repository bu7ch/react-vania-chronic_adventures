// QuestStats : un composant « sans mémoire ». Il reçoit deux nombres déjà calculés
// par App et se contente de les afficher (avec le bon accord au pluriel).
function QuestStats({ remainingCount, earnedGold }) {
  return (
    <p className="subtitle">
      {remainingCount === 0
        ? "Aucune quête restante."
        : `${remainingCount} quête${remainingCount > 1 ? "s" : ""} à accomplir.`}{" "}
      💰 {earnedGold} pièce{earnedGold > 1 ? "s" : ""} d'or déjà gagnée{earnedGold > 1 ? "s" : ""}.
    </p>
  );
}

export default QuestStats;
