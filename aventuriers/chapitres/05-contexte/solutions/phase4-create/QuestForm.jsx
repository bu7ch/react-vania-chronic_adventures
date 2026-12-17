import { useState } from "react";

// Ce composant a SON PROPRE état : ce que tu tapes dans les champs.
// Seule la quête terminée remonte au parent, via la prop `onAdd`.
function QuestForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState("1");
  // La récompense reste du TEXTE : `Number("")` vaut 0, et on ne veut pas
  // confondre « champ vide » avec « 0 tapé exprès ».
  const [reward, setReward] = useState("");

  function handleSubmit(event) {
    // Sans cette ligne, le navigateur rechargerait toute la page.
    event.preventDefault();

    const cleanTitle = title.trim();
    if (cleanTitle === "" || reward === "") return; // on n'ajoute pas une quête incomplète

    onAdd(cleanTitle, Number(difficulty), Number(reward));
    setTitle("");
    setDifficulty("1");
    setReward("");
  }

  return (
    <form onSubmit={handleSubmit} className="card quest-form">
      <label htmlFor="quest-title">Titre</label>
      <input
        id="quest-title"
        type="text"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Nom de la quête"
      />

      <label htmlFor="quest-difficulty">Difficulté</label>
      <select
        id="quest-difficulty"
        value={difficulty}
        onChange={(event) => setDifficulty(event.target.value)}
      >
        {[1, 2, 3, 4, 5].map((level) => (
          <option key={level} value={level}>
            {level}
          </option>
        ))}
      </select>

      <label htmlFor="quest-reward">Récompense</label>
      <input
        id="quest-reward"
        type="number"
        min="0"
        value={reward}
        onChange={(event) => setReward(event.target.value)}
        placeholder="Pièces d'or"
      />

      <button type="submit">Ajouter</button>
    </form>
  );
}

export default QuestForm;
