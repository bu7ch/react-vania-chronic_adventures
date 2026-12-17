import { useState } from "react";

const difficulties = [1, 2, 3, 4, 5];

// QuestForm a SON PROPRE état : ce qui est en cours de saisie.
// Personne d'autre n'en a besoin tant que la quête n'est pas validée : on le garde
// donc ici (« état local »). Seule la quête finale remonte au parent, via `onAdd`.
//
// Trois états séparés : le titre, la difficulté et la récompense changent
// chacun de leur côté, à chaque frappe dans leur propre champ.
function QuestForm({ onAdd, existingTitles }) {
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState(1);
  // ⚠️ La récompense reste du TEXTE tant qu'on tape. Si on la convertissait à chaque
  // frappe avec Number(...), un champ vidé deviendrait 0 (car Number("") vaut 0) :
  // impossible alors de distinguer « 0 » de « rien du tout ».
  const [rewardText, setRewardText] = useState("");

  // 🧮 Valeurs dérivées, recalculées à chaque rendu (pas d'état en plus).
  const cleanTitle = title.trim();
  // ⭐ BONUS : un titre déjà pris, sans tenir compte des majuscules.
  // toLowerCase() renvoie le texte tout en minuscules : "Dragon" devient "dragon".
  const isDuplicate =
    existingTitles.filter(
      (existing) => existing.toLowerCase() === cleanTitle.toLowerCase()
    ).length > 0;
  // Number("") vaut 0 : on teste donc le champ vide AVANT de convertir.
  const reward = Number(rewardText);
  const isRewardValid = rewardText.trim() !== "" && reward >= 0;
  const canSubmit = cleanTitle !== "" && !isDuplicate && isRewardValid;

  function handleSubmit(event) {
    event.preventDefault(); // sinon le navigateur recharge la page (et l'état disparaît)
    if (!canSubmit) return; // double sécurité, au cas où le bouton ne serait plus désactivé

    onAdd(cleanTitle, difficulty, reward);
    // On vide le formulaire pour la quête suivante.
    setTitle("");
    setDifficulty(1);
    setRewardText("");
  }

  return (
    <form onSubmit={handleSubmit} className="card quest-form">
      <div className="field">
        <label htmlFor="quest-title">Titre</label>
        <input
          id="quest-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ex. : Retrouver l'anneau"
        />
      </div>

      <div className="field">
        <label htmlFor="quest-difficulty">Difficulté</label>
        {/* event.target.value est TOUJOURS du texte, même ici : on convertit avec Number. */}
        <select
          id="quest-difficulty"
          value={difficulty}
          onChange={(event) => setDifficulty(Number(event.target.value))}
        >
          {difficulties.map((level) => (
            <option key={level} value={level}>
              {"⭐".repeat(level)} ({level})
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="quest-reward">Récompense (or)</label>
        <input
          id="quest-reward"
          type="number"
          min="0"
          value={rewardText}
          onChange={(event) => setRewardText(event.target.value)}
          placeholder="Ex. : 150"
        />
      </div>

      <button type="submit" disabled={!canSubmit}>
        Ajouter
      </button>

      {/* ⭐ BONUS : on explique pourquoi le bouton est grisé. */}
      {cleanTitle !== "" && isDuplicate && (
        <p className="warning">Cette quête est déjà dans le carnet.</p>
      )}
    </form>
  );
}

export default QuestForm;
