// 🎲 Joue des milliers d'aventures avec TES règles, sans navigateur, et compte combien vont au bout.
//
// Où le copier : dans ton projet, sous le nom simulation/combats.js. Le dossier simulation/ est à côté de src/.
// Comment le lancer : à la racine de mon-rpg, tape
//   node simulation/combats.js
//
// Ce que tu adaptes à ton jeu est marqué ✏️.

import { combatReducer, initialState, isHeavyTurn, isLastStage } from "../src/combatReducer.js";
import { opponents } from "../src/opponents.js";
import { rollDice } from "../src/dice.js";

const ADVENTURES = 10000;

// ✏️ Les mêmes nombres que dans useCombat.js et useMonsterTurn.js. Si tu les changes là-bas, change-les ici.
const rollHero = () => rollDice(6, 10);
const rollMonster = () => rollDice(5, 9);

// ✏️ Le coup du monstre. Ta règle a un dé lu par la riposte ? Ajoute-le, comme dans useMonsterTurn.js.
function riposte() {
  return { type: "riposte", monsterRoll: rollMonster() };
}

// --- Les deux joueurs -------------------------------------------------------------------------
// Une stratégie reçoit l'état et renvoie l'action à jouer, dés compris.

// 🪓 Le pressé : il frappe, quoi qu'il arrive.
function alwaysAttack() {
  return { type: "attack", heroRoll: rollHero() };
}

// 🧠 Le prudent : il boit quand il lui reste 40 % de sa vie ou moins, et se protège des coups puissants.
function playSafe(state) {
  const isWeak = state.hero.health <= state.hero.maxHealth * 0.4;
  if (isWeak && state.potions > 0) return { type: "potion" };
  if (isHeavyTurn(state.turn)) return { type: "defend" };
  // ✏️ Le geste de ta règle, ici. Ne le joue que quand le réducteur l'accepte. Par exemple :
  // if (state.poison === 0) return { type: "poison" };
  // if (state.bombs > 0) return { type: "bomb", bombRoll: rollDice(14, 20) };
  // if (!state.focused && state.monster.health > 10) return { type: "focus" };
  return { type: "attack", heroRoll: rollHero() };
}

// --- Le moteur : rien à changer ---------------------------------------------------------------

function isFinished(state) {
  return state.phase === "lost" || (state.phase === "won" && isLastStage(state.stage));
}

// Qui joue maintenant ? Cela dépend de la phase.
function pickAction(state, strategy) {
  if (state.phase === "riposte") return riposte();
  if (state.phase === "won") return { type: "next" };
  return strategy(state);
}

// Joue une aventure entière et renvoie son dernier état.
function playAdventure(strategy) {
  let state = initialState;
  let actions = 0;

  while (!isFinished(state)) {
    const action = pickAction(state, strategy);
    const after = combatReducer(state, action);
    actions = actions + 1;

    // Sans ces deux arrêts, une erreur ferait tourner la boucle pour toujours.
    if (after === state) {
      throw new Error(`Action refusée : "${action.type}", pendant la phase "${state.phase}".`);
    }
    if (actions > 10000) throw new Error("Cette aventure ne finit jamais.");
    state = after;
  }
  return state;
}

function percent(count) {
  return `${((count / ADVENTURES) * 100).toFixed(1)} %`; // toFixed(1) : un chiffre après le point
}

function measure(name, strategy) {
  let finished = 0;
  const defeats = opponents.map(() => 0); // un compteur par adversaire

  for (let i = 0; i < ADVENTURES; i++) {
    const end = playAdventure(strategy);
    if (end.phase === "won") finished = finished + 1;
    else defeats[end.stage] = defeats[end.stage] + 1;
  }

  console.log(`${name} : ${percent(finished)} des aventures vont au bout`);
  opponents.forEach((opponent, stage) => {
    console.log(`  battu par ${opponent.name} : ${percent(defeats[stage])}`);
  });
}

measure("Toujours attaquer", alwaysAttack);
measure("Jouer prudemment", playSafe);
