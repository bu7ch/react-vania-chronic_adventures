// 📜 TOUTES les règles du combat sont ici, et aucune ligne de React.

// L'état de départ. « Rejouer » y revient.
// Change un nom ici, puis clique sur « Rejouer » : les cartes, les annonces et le journal suivent.
// Sans « Rejouer », la partie sauvegardée revient avec l'ancien nom.
export const initialState = {
  phase: "fight", // "fight" (à toi de jouer) | "riposte" (le monstre va frapper) | "won" | "lost"
  turn: 1,
  hero: { emoji: "🔔", name: "Odalie", health: 40, maxHealth: 40 },
  monster: { emoji: "🪨", name: "Gratte-Pierre", health: 45, maxHealth: 45 },
  potions: 2,
  guarding: false, // vrai si le héros s'est protégé : la riposte arrive plus tard, il faut s'en souvenir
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

// ⏳ Temps 1 : le joueur a joué, le combat attend le monstre. Le tour n'avance pas encore.
// `state` contient déjà l'effet du choix du joueur.
function waitForMonster(state, story) {
  return { ...state, phase: "riposte", log: addEntry(state.log, `Tour ${state.turn} : ${story}`) };
}

// 👊 Temps 2 : le monstre frappe. C'est le SEUL endroit où le héros perd de la vie.
function strikeBack(state, damage) {
  const health = Math.max(0, state.hero.health - damage);
  const hero = { ...state.hero, health };
  const text = `Tour ${state.turn} : ${state.monster.name} riposte (${damage}).`;

  // La protection ne sert qu'une fois : `guarding` repasse à false dans les deux cas.
  if (health === 0) {
    const log = addEntry(state.log, `${text} ${hero.name} tombe, défaite.`);
    return { ...state, hero, guarding: false, phase: "lost", log };
  }
  return { ...state, hero, guarding: false, phase: "fight", turn: state.turn + 1, log: addEntry(state.log, text) };
}

// 🧠 LE RÉDUCTEUR : (état actuel, action) => nouvel état.
// Il est PUR : il calcule avec ce qu'il reçoit, ne lance aucun dé et ne modifie jamais `state`.
export function combatReducer(state, action) {
  // Chacun son temps : la riposte n'est permise que pendant "riposte", les choix du joueur
  // que pendant "fight". Sinon, on renvoie l'état reçu, tel quel. « Rejouer » passe toujours.
  const expectedPhase = action.type === "riposte" ? "riposte" : "fight";
  if (state.phase !== expectedPhase && action.type !== "restart") return state;

  switch (action.type) {
    case "attack": {
      const health = Math.max(0, state.monster.health - action.heroRoll);
      const monster = { ...state.monster, health };
      const story = `${state.hero.name} frappe (${action.heroRoll}).`;

      // Un monstre à terre ne riposte pas : on s'arrête avant waitForMonster.
      if (health === 0) {
        const text = `Tour ${state.turn} : ${story} ${monster.name} s'écroule, victoire !`;
        return { ...state, monster, phase: "won", log: addEntry(state.log, text) };
      }
      return waitForMonster({ ...state, monster }, story);
    }

    case "defend":
      return waitForMonster({ ...state, guarding: true }, `${state.hero.name} se protège.`);

    case "potion": {
      const { hero, potions } = state;
      // Rien à boire ou rien à soigner : le tour n'est pas joué.
      if (potions === 0 || hero.health === hero.maxHealth) return state;

      const health = Math.min(hero.maxHealth, hero.health + POTION_HEAL);
      const healed = { ...state, potions: potions - 1, hero: { ...hero, health } };
      return waitForMonster(healed, `${hero.name} boit une potion.`);
    }

    case "riposte": {
      const damage = monsterDamage(state.turn, action.monsterRoll);
      // Math.ceil arrondit à l'entier du dessus : un coup de 9 devient 5.
      return strikeBack(state, state.guarding ? Math.ceil(damage / 2) : damage);
    }

    case "restart":
      return initialState;

    default:
      // Pendant "fight", une faute de frappe dans un type se voit tout de suite.
      // (Dans les autres phases, la garde du haut a déjà renvoyé l'état : pas d'erreur.)
      throw new Error("Action inconnue : " + action.type);
  }
}
