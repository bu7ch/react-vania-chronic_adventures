/* oxlint-disable react/only-export-components */
// ☝️ Cette ligne ne fait que calmer l'outil de vérification : il préférerait un fichier par export
// (pour le rechargement à chaud). Ici on garde Contexte + Provider + hook ensemble pour que ce soit lisible.
import { createContext, useContext, useState } from "react";

// 📚 Les données de DÉPART. Elles ne changent jamais : c'est l'état qui évolue.
const initialQuests = [
  { id: 1, title: "Escorter la caravane", difficulty: 2, reward: 120, done: false },
  { id: 2, title: "Chasser le dragon de la montagne", difficulty: 5, reward: 900, done: false },
  { id: 3, title: "Livrer le message au roi", difficulty: 1, reward: 40, done: true },
];

// 🌐 Le CONTEXTE : un « canal » que n'importe quel descendant peut écouter.
// `null` est la valeur par défaut : elle veut dire « personne n'a fourni le canal ».
export const QuestsContext = createContext(null);

// 🧠 Le PROVIDER : il détient l'état et le diffuse à tout ce qu'il enveloppe.
// L'état et les trois fonctions sont ceux du Carnet de départ, sans aucun changement.
export function QuestsProvider({ children }) {
  const [quests, setQuests] = useState(initialQuests);

  function addQuest(title, difficulty, reward) {
    // L'id est calculé DANS la fonction de mise à jour : c'est toujours la liste la plus récente.
    setQuests((current) => {
      const nextId = Math.max(0, ...current.map((quest) => quest.id)) + 1;
      return [...current, { id: nextId, title, difficulty, reward, done: false }];
    });
  }

  function toggleQuest(id) {
    setQuests((current) =>
      current.map((quest) => (quest.id === id ? { ...quest, done: !quest.done } : quest))
    );
  }

  function removeQuest(id) {
    setQuests((current) => current.filter((quest) => quest.id !== id));
  }

  // React 19 : on écrit directement <QuestsContext value={...}>.
  // (Avant, il fallait écrire <QuestsContext.Provider value={...}>.)
  return (
    <QuestsContext value={{ quests, addQuest, toggleQuest, removeQuest }}>
      {children}
    </QuestsContext>
  );
}

// 🪝 Un petit hook maison : les composants écrivent `useQuests()` au lieu de `useContext(...)`.
// Et si on oublie le Provider, tu as un message clair au lieu d'un obscur « undefined ».
export function useQuests() {
  const value = useContext(QuestsContext);
  if (value === null) {
    throw new Error("useQuests() doit être utilisé à l'intérieur de <QuestsProvider>.");
  }
  return value;
}
