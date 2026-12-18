import { useReducer, useState } from "react";
import { combatReducer, initialState } from "./combatReducer.js";
import { rollDice } from "./dice.js";
import { readSave, useSave } from "./save.js";
import { useMonsterTurn } from "./useMonsterTurn.js";

// 🎲 La force du héros : change ces nombres pour régler la difficulté.
const rollHero = () => rollDice(6, 10);

// 💾 Deux tiroirs du registre. Toutes les pages d'une même adresse (localhost:5173, ou ton-pseudo.github.io)
// partagent le même registre. Le préfixe « demo-08: » sépare les tiroirs de cette démo de ceux des autres :
// sans lui, deux jeux avec un tiroir « combat » écraseraient leurs parties. Chaque jeu doit avoir le sien.
const COMBAT_KEY = "demo-08:combat";
const SPEED_KEY = "demo-08:rythme";

// ⏱️ Le temps que prend le monstre avant de frapper, en millisecondes (1000 = une seconde).
const DELAYS = { fast: 300, normal: 1000, slow: 2000 };

// 📖 Relire la partie.
function loadCombat(start) {
  const saved = readSave(COMBAT_KEY, start);
  // Une partie est un objet. Attention : pour typeof, null et un tableau sont aussi des "object".
  const isObject = typeof saved === "object" && saved !== null && !Array.isArray(saved);
  // Fusion : un champ absent d'une vieille sauvegarde garde sa valeur de départ.
  return isObject ? { ...start, ...saved } : start;
}

// 📖 Relire le rythme.
function loadSpeed() {
  const saved = readSave(SPEED_KEY, "normal");
  // On n'accepte qu'une valeur connue : un autre texte n'a pas de délai dans DELAYS.
  return saved === "fast" || saved === "slow" ? saved : "normal";
}

// 🧠 Le combat entier, sans une ligne d'affichage.
// Chaque appel crée SON combat : un seul composant l'appelle, et passe le reste en props.
export function useCombat() {
  // 🐢 Troisième argument de useReducer : une initialisation PARESSEUSE. React appelle
  // loadCombat(initialState) au premier rendu seulement, et garde le résultat comme état de départ.
  const [state, dispatch] = useReducer(combatReducer, initialState, loadCombat);
  const [speed, setSpeed] = useState(loadSpeed);

  useSave(COMBAT_KEY, state);
  useSave(SPEED_KEY, speed);
  useMonsterTurn(state.phase, DELAYS[speed], dispatch);

  // Ces fonctions ne connaissent aucune règle : elles disent ce que le joueur a fait.
  // Le dé du héros est lancé ICI, pas dans le réducteur : un clic a le droit au hasard, un calcul pur non.
  function attack() {
    dispatch({ type: "attack", heroRoll: rollHero() });
  }

  function defend() {
    dispatch({ type: "defend" });
  }

  function drink() {
    dispatch({ type: "potion" });
  }

  function restart() {
    dispatch({ type: "restart" });
  }

  return { state, speed, setSpeed, attack, defend, drink, restart };
}
