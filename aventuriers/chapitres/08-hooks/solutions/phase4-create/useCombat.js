import { useReducer, useState } from "react";
import { combatReducer, initialState } from "./combatReducer.js";
import { rollDice } from "./dice.js";
import { opponents } from "./opponents.js";
import { readSave, useSave } from "./save.js";
import { useMonsterTurn } from "./useMonsterTurn.js";

// 🎲 La force du héros : change ces nombres pour régler la difficulté.
const rollHero = () => rollDice(6, 10);

// 💾 Deux tiroirs du registre : la partie, et le rythme choisi.
const COMBAT_KEY = "mon-rpg:combat";
const SPEED_KEY = "mon-rpg:rythme";

// ⏱️ Le temps que prend le monstre avant de frapper, en millisecondes (1000 = une seconde).
const DELAYS = { fast: 300, normal: 1000, slow: 2000 };

// 📖 Relire la partie. D'abord l'objet, ensuite l'étape : `null` n'a pas de `stage`.
function loadCombat(start) {
  const saved = readSave(COMBAT_KEY, start);
  const isObject = typeof saved === "object" && saved !== null && !Array.isArray(saved);
  // MON CHOIX : vérifier l'étape AVANT la fusion. Une vieille partie n'en a pas : on recommence du début.
  // Raison : elle opposerait un monstre d'hier à la force et aux réglages d'aujourd'hui.
  // Une étape retirée du tableau est refusée aussi, sinon la page se viderait à la riposte.
  if (!isObject || opponents[saved.stage] === undefined) return start;
  return { ...start, ...saved };
}

// 📖 Relire le rythme : on n'accepte qu'une valeur connue.
function loadSpeed() {
  const saved = readSave(SPEED_KEY, "normal");
  return saved === "fast" || saved === "slow" ? saved : "normal";
}

// 🧠 Le combat entier, sans une ligne d'affichage.
// Chaque appel crée SON combat : seul `App` l'appelle, et passe le reste en props.
export function useCombat() {
  const [state, dispatch] = useReducer(combatReducer, initialState, loadCombat);
  const [speed, setSpeed] = useState(loadSpeed);

  useSave(COMBAT_KEY, state);
  useSave(SPEED_KEY, speed);
  useMonsterTurn(state.phase, DELAYS[speed], dispatch);

  // Les gestes ne connaissent aucune règle : ils disent ce que le joueur a fait.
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

  // 🎯 Le geste de MA RÈGLE. Le type de l'action, lui, reste "focus".
  function aim() {
    dispatch({ type: "focus" });
  }

  function nextOpponent() {
    dispatch({ type: "next" });
  }

  function restart() {
    dispatch({ type: "restart" });
  }

  return { state, speed, setSpeed, attack, defend, drink, aim, nextOpponent, restart };
}
