import { useState } from "react";
import QuestForm from "./QuestForm.jsx";
import FilterBar from "./FilterBar.jsx";
import QuestStats from "./QuestStats.jsx";
import QuestList from "./QuestList.jsx";
import "./App.css";

// 📚 Les données de DÉPART. Elles ne changent jamais : c'est l'état qui évolue.
const initialQuests = [
  { id: 1, title: "Escorter la caravane", difficulty: 2, reward: 120, done: false },
  { id: 2, title: "Chasser le dragon de la montagne", difficulty: 5, reward: 900, done: false },
  { id: 3, title: "Livrer le message au roi", difficulty: 1, reward: 40, done: true },
];

function App() {
  // 🧠 OÙ VIT L'ÉTAT, ET POURQUOI ICI ?
  //
  // `quests` : la liste intéresse QUATRE composants. QuestForm l'ajoute (et, pour le
  // bonus, vérifie les doublons), QuestList l'affiche, QuestCard la modifie (terminer,
  // supprimer), QuestStats en tire les compteurs. Leur plus petit parent commun est App :
  // l'état vit donc ici (« remonter l'état »).
  //
  // `filter` : il sert à FilterBar (pour montrer le bouton actif) ET au calcul de la
  // liste affichée, passée à QuestList. Deux composants frères en ont besoin : il vit
  // aussi dans App. Ce sont deux données indépendantes, donc deux états séparés.
  //
  // Le texte en cours de saisie du formulaire, lui, n'intéresse que QuestForm :
  // il reste local à QuestForm.
  const [quests, setQuests] = useState(initialQuests);
  const [filter, setFilter] = useState("all"); // "all", "todo" ou "done"

  // Chaque fonction ci-dessous CRÉE un nouveau tableau (jamais de push, de splice,
  // ni de quest.done = ...), puis le donne à setQuests.
  // On utilise la forme fonction (current) => ... : le nouvel état dépend de l'ancien.

  function addQuest(title, difficulty, reward) {
    setQuests((current) => {
      const nextId = Math.max(0, ...current.map((quest) => quest.id)) + 1;
      const newQuest = { id: nextId, title, difficulty, reward, done: false };
      return [...current, newQuest];
    });
  }

  function toggleQuest(id) {
    setQuests((current) =>
      current.map((quest) =>
        quest.id === id ? { ...quest, done: !quest.done } : quest
      )
    );
  }

  function removeQuest(id) {
    setQuests((current) => current.filter((quest) => quest.id !== id));
  }

  // 🧮 Valeurs DÉRIVÉES : calculées à chaque rendu à partir de `quests` et `filter`.
  // On ne les stocke dans aucun état : elles sont donc toujours justes.
  const remainingCount = quests.filter((quest) => !quest.done).length;
  const earnedGold = quests
    .filter((quest) => quest.done)
    .reduce((total, quest) => total + quest.reward, 0);

  let visibleQuests = quests;
  if (filter === "todo") {
    visibleQuests = quests.filter((quest) => !quest.done);
  } else if (filter === "done") {
    visibleQuests = quests.filter((quest) => quest.done);
  }

  // ⭐ BONUS : « toutes les quêtes sont terminées », encore une valeur dérivée.
  // (On exige au moins une quête : un carnet vide n'a rien d'un exploit.)
  const allDone = quests.length > 0 && remainingCount === 0;

  return (
    <>
      <header>
        <h1>📜 Le Carnet de quêtes</h1>
        <QuestStats remainingCount={remainingCount} earnedGold={earnedGold} />
      </header>

      {allDone && (
        <p className="card congrats">
          🎉 Toutes les quêtes sont accomplies ! La taverne te paie une tournée.
        </p>
      )}

      <QuestForm
        onAdd={addQuest}
        existingTitles={quests.map((quest) => quest.title)}
      />

      <FilterBar filter={filter} onFilterChange={setFilter} />

      <QuestList
        quests={visibleQuests}
        filter={filter}
        onToggle={toggleQuest}
        onRemove={removeQuest}
      />
    </>
  );
}

export default App;
