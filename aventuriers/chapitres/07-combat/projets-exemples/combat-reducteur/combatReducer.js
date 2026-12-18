// 📜 TOUTES les règles du combat sont ici, et aucune ligne de React.

// L'état de départ. « Rejouer » y revient.
// Change un nom ici : les cartes, les annonces et le journal suivent.
export const initialState = {
  phase: "fight", // "fight" | "won" | "lost"
  turn: 1,
  hero: { emoji: "🔔", name: "Odalie", health: 40, maxHealth: 40 },
  monster: { emoji: "🪨", name: "Gratte-Pierre", health: 45, maxHealth: 45 },
  potions: 2,
  log: [{ id: 1, text: "L'entrée de la carrière est barrée." }],
};

const POTION_HEAL = 20;

// 💥 Un tour sur trois. `turn % 3` est le reste de la division par 3 : il vaut 0 aux tours 3, 6, 9...
// On le CALCULE à partir du tour : rangé dans l'état, il pourrait contredire `turn`.
export function isHeavyTurn(turn) {
  return turn % 3 === 0;
}

function monsterDamage(turn, monsterRoll) {
  return isHeavyTurn(turn) ? monsterRoll * 2 : monsterRoll;
}

// L'id vient de la longueur du journal, pas du hasard : même état, même id.
function addEntry(log, text) {
  return [...log, { id: log.length + 1, text }];
}

// La riposte, écrite UNE fois. `state` contient déjà l'effet du choix du joueur.
function strikeBack(state, damage, story) {
  const health = Math.max(0, state.hero.health - damage);
  const hero = { ...state.hero, health };
  const text = `Tour ${state.turn} : ${story} ${state.monster.name} riposte (${damage}).`;

  if (health === 0) {
    return { ...state, hero, phase: "lost", log: addEntry(state.log, `${text} ${hero.name} tombe, défaite.`) };
  }
  return { ...state, hero, turn: state.turn + 1, log: addEntry(state.log, text) };
}

// 🧠 LE RÉDUCTEUR : (état actuel, action) => nouvel état.
// Il est PUR : il calcule avec ce qu'il reçoit, ne lance aucun dé et ne modifie jamais `state`.
export function combatReducer(state, action) {
  // Combat terminé : on renvoie l'état reçu, tel quel. Seul « Rejouer » passe encore.
  if (state.phase !== "fight" && action.type !== "restart") return state;

  switch (action.type) {
    case "attack": {
      const health = Math.max(0, state.monster.health - action.heroRoll);
      const monster = { ...state.monster, health };
      const story = `${state.hero.name} frappe (${action.heroRoll}).`;

      // Un monstre à terre ne riposte pas : on s'arrête avant strikeBack.
      if (health === 0) {
        const text = `Tour ${state.turn} : ${story} ${monster.name} s'écroule, victoire !`;
        return { ...state, monster, phase: "won", log: addEntry(state.log, text) };
      }
      return strikeBack({ ...state, monster }, monsterDamage(state.turn, action.monsterRoll), story);
    }

    case "defend": {
      // Math.ceil arrondit à l'entier du dessus : un coup de 9 devient 5.
      const damage = Math.ceil(monsterDamage(state.turn, action.monsterRoll) / 2);
      return strikeBack(state, damage, `${state.hero.name} se protège.`);
    }

    case "potion": {
      const { hero, potions } = state;
      // Rien à boire ou rien à soigner : le tour n'est pas joué.
      if (potions === 0 || hero.health === hero.maxHealth) return state;

      const health = Math.min(hero.maxHealth, hero.health + POTION_HEAL);
      const healed = { ...state, potions: potions - 1, hero: { ...hero, health } };
      const damage = monsterDamage(state.turn, action.monsterRoll);
      return strikeBack(healed, damage, `${hero.name} boit une potion.`);
    }

    case "restart":
      return initialState;

    default:
      // Pendant le combat, une faute de frappe dans un type se voit tout de suite.
      // (Combat terminé, la garde du haut a déjà renvoyé l'état : pas d'erreur.)
      throw new Error("Action inconnue : " + action.type);
  }
}
