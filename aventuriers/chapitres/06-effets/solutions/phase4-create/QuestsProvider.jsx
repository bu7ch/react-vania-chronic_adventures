// 🧠 Ce fichier contient le PROVIDER : le composant qui détient l'état et le diffuse.
import { useEffect, useState } from "react";
import { QuestsContext } from "./QuestsContext.js";

// 📚 Les données de DÉPART. Elles ne changent jamais : c'est l'état qui évolue.
// ⭐ BONUS : chaque quête a un `assignee` (l'aventurier actif de la Quête 5).
const initialQuests = [
  { id: 1, title: "Escorter la caravane", difficulty: 2, reward: 120, done: false, assignee: "Aragorn" },
  { id: 2, title: "Chasser le dragon de la montagne", difficulty: 5, reward: 900, done: false, assignee: null },
  { id: 3, title: "Livrer le message au roi", difficulty: 1, reward: 40, done: true, assignee: "Gandalf" },
];

// 💾 Le nom du tiroir où le navigateur range notre carnet.
// localStorage est un petit coffre du navigateur : il garde du texte (clé → valeur)
// même après la fermeture de l'onglet. Il est vide à la première visite.
const STORAGE_KEY = "react-vania:quests";

// 📖 LIRE la mémoire. Ce n'est PAS un effet : on a besoin du résultat pour le PREMIER rendu,
// et lire ne change rien hors de React. Un effet arriverait trop tard : l'écran afficherait
// d'abord les quêtes de départ, puis clignoterait en les remplaçant.
function loadQuests() {
  // try / catch : « essaie ce bloc, et si une erreur survient, saute dans le catch »
  // au lieu de faire planter l'application.
  try {
    const saved = localStorage.getItem(STORAGE_KEY); // null si la clé n'existe pas
    if (saved === null) return initialQuests; // première visite
    // JSON.parse transforme le texte sauvegardé en vrai tableau JavaScript.
    // Il lance une erreur si le texte est illisible : c'est le catch qui la rattrape.
    const parsed = JSON.parse(saved);
    // Array.isArray(x) est vrai seulement si x est un tableau : sinon, on repart du départ.
    return Array.isArray(parsed) ? parsed : initialQuests;
  } catch {
    return initialQuests; // JSON illisible
  }
}

// 🧠 Le PROVIDER : il détient l'état et le diffuse à tout ce qu'il enveloppe.
// Les trois fonctions sont celles du Carnet de départ. Deux choses s'ajoutent : lire et écrire.
export function QuestsProvider({ children }) {
  // 🐢 Initialisation PARESSEUSE : on passe la fonction loadQuests, pas son résultat loadQuests().
  // React ne l'appelle qu'au premier rendu (en développement, StrictMode l'appelle deux fois
  // pour vérifier qu'elle ne fait rien d'autre que lire). Avec loadQuests(), on relirait le stockage
  // à CHAQUE rendu, pour jeter le résultat aussitôt.
  const [quests, setQuests] = useState(loadQuests);

  // ✍️ ÉCRIRE la mémoire. C'est un EFFET : on sort de React pour toucher le navigateur.
  // Un rendu doit rester un simple calcul, sans rien modifier autour de lui.
  // Dépendances [quests] : l'effet s'exécute après le premier rendu (deux fois en développement,
  // à cause de StrictMode), puis après chaque rendu où `quests` a changé.
  // Pas de nettoyage : rien ne reste en marche, rien à arrêter.
  useEffect(() => {
    // JSON.stringify transforme le tableau en texte : localStorage ne sait garder que du texte.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(quests));
  }, [quests]);

  function addQuest(title, difficulty, reward) {
    // L'id est calculé DANS la fonction de mise à jour : c'est toujours la liste la plus récente.
    setQuests((current) => {
      const nextId = Math.max(0, ...current.map((quest) => quest.id)) + 1;
      // ⭐ BONUS : une quête ajoutée par le formulaire est libre (assignee vaut null).
      return [...current, { id: nextId, title, difficulty, reward, done: false, assignee: null }];
    });
  }

  function toggleQuest(id) {
    setQuests((current) =>
      current.map((quest) => (quest.id === id ? { ...quest, done: !quest.done } : quest))
    );
  }

  // ⭐ BONUS : `adventurer` vaut un nom, ou `null` pour rendre la quête libre.
  // Les attributions sont dans les quêtes : l'effet [quests] les sauvegarde déjà.
  function assignQuest(id, adventurer) {
    setQuests((current) =>
      current.map((quest) => (quest.id === id ? { ...quest, assignee: adventurer } : quest))
    );
  }

  function removeQuest(id) {
    setQuests((current) => current.filter((quest) => quest.id !== id));
  }

  // React 19 : on écrit directement <QuestsContext value={...}>.
  // (Avant, il fallait écrire <QuestsContext.Provider value={...}>.)
  return (
    <QuestsContext value={{ quests, addQuest, toggleQuest, assignQuest, removeQuest }}>
      {children}
    </QuestsContext>
  );
}
