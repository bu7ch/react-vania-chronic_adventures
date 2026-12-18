import { useEffect } from "react";
import { rollDice } from "./dice.js";

// 🎲 La force du monstre : change ces nombres pour régler la difficulté.
const rollMonster = () => rollDice(5, 9);

// 👹 Le tour du monstre : pendant "riposte", il frappe après un délai.
export function useMonsterTurn(phase, delay, dispatch) {
  useEffect(() => {
    if (phase !== "riposte") return;

    // setTimeout demande au navigateur : « appelle cette fonction UNE fois, dans `delay` millisecondes ».
    // Le dé est lancé DANS le minuteur : le réducteur reste pur.
    const timerId = setTimeout(() => {
      dispatch({ type: "riposte", monsterRoll: rollMonster() });
    }, delay);

    // 🧹 Si la phase ou le délai change, ou si le composant disparaît, clearTimeout annule la riposte
    // prévue. Sans lui, « Rejouer » puis « Attaquer » ferait arriver l'ancienne riposte, trop tôt.
    return () => clearTimeout(timerId);
  }, [phase, delay, dispatch]);
}
