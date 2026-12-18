// 📜 TOUTES les règles du combat sont ici, et aucune ligne de React.

// L'état de départ. « Rejouer » y revient.
// Change un nom ici : les cartes, les annonces et le journal suivent.
export const initialState = {
  phase: "fight", // "fight" | "won" | "lost"
  turn: 1,
  hero: { emoji: "🪴", name: "Ysaline", health: 40, maxHealth: 40 },
  monster: { emoji: "🥀", name: "Ronce-Mère", health: 50, maxHealth: 50 },
  potions: 2,
  focused: false, // 🎯 MA RÈGLE : le prochain coup est-il préparé ?
  log: [{ id: 1, text: "Les ronces ont envahi la serre suspendue." }],
};

const POTION_HEAL = 20;

// 🎯 MA RÈGLE, « Viser » : on perd un tour, et le coup suivant gagne ce bonus.
// Un coup ordinaire vaut 8 en moyenne : sous 8, viser ferait perdre des dégâts.
// Exporté pour que l'annonce affiche le même nombre que le calcul.
export const FOCUS_BONUS = 9;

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
      const damage = action.heroRoll + (state.focused ? FOCUS_BONUS : 0);
      const health = Math.max(0, state.monster.health - damage);
      const monster = { ...state.monster, health };
      const move = state.focused ? "taille en plein cœur" : "donne un coup de sécateur";
      const story = `${state.hero.name} ${move} (${damage}).`;
      // Le coup préparé est dépensé, que le combat s'arrête ici ou non.
      const struck = { ...state, monster, focused: false };

      // Un monstre à terre ne riposte pas : on s'arrête avant strikeBack.
      if (health === 0) {
        const text = `Tour ${state.turn} : ${story} ${monster.name} se dessèche, victoire !`;
        return { ...struck, phase: "won", log: addEntry(state.log, text) };
      }
      return strikeBack(struck, monsterDamage(state.turn, action.monsterRoll), story);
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
      return strikeBack(healed, damage, `${hero.name} boit une tisane.`);
    }

    case "focus": {
      // Le coup est déjà préparé : le tour n'est pas joué.
      if (state.focused) return state;
      const damage = monsterDamage(state.turn, action.monsterRoll);
      return strikeBack({ ...state, focused: true }, damage, `${state.hero.name} vise le cœur des ronces.`);
    }

    case "restart":
      return initialState;

    default:
      // Pendant le combat, une faute de frappe dans un type se voit tout de suite.
      // (Combat terminé, la garde du haut a déjà renvoyé l'état : pas d'erreur.)
      throw new Error("Action inconnue : " + action.type);
  }
}
