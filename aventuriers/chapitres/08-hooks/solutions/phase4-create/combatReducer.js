// 📜 TOUTES les règles du combat sont ici, et aucune ligne de React.

import { opponents } from "./opponents.js";

// Le combattant de départ d'une étape. Sa force n'y est pas : on la lit toujours dans le tableau.
function createMonster(stage) {
  const { emoji, name, health } = opponents[stage];
  return { emoji, name, health, maxHealth: health };
}

// L'état de départ. « Rejouer » y revient.
// Change un nom ici, puis clique sur « Rejouer » : sans cela, la partie sauvegardée garde l'ancien.
export const initialState = {
  phase: "fight", // "fight" (à toi de jouer) | "riposte" (le monstre va frapper) | "won" | "lost"
  turn: 1,
  hero: { emoji: "🪴", name: "Ysaline", health: 40, maxHealth: 40 },
  stage: 0, // le rang de l'adversaire dans `opponents`, à partir de 0
  monster: createMonster(0),
  potions: 2,
  guarding: false, // le héros s'est-il protégé ? La riposte, plus tard, s'en souviendra
  focused: false, // 🎯 MA RÈGLE : le prochain coup est-il préparé ?
  log: [{ id: 1, text: "Les ronces ont envahi la serre suspendue." }],
};

const POTION_HEAL = 20;
const REST_HEAL = 20; // ce que le héros récupère entre deux combats

// 🎯 MA RÈGLE, « Viser » : on perd un tour, et le coup suivant gagne ce bonus.
// Un coup ordinaire vaut 8 en moyenne : sous 8, viser ferait perdre des dégâts.
// Exporté pour que l'annonce affiche le même nombre que le calcul.
export const FOCUS_BONUS = 9;

// 💥 Un tour sur trois. `turn % 3` est le reste de la division par 3 : il vaut 0 aux tours 3, 6, 9...
// On le CALCULE à partir du tour : rangé dans l'état, il pourrait contredire `turn`.
export function isHeavyTurn(turn) {
  return turn % 3 === 0;
}

// Le dernier adversaire ? La règle et l'écran posent la même question : elle est écrite une fois.
export function isLastStage(stage) {
  return stage === opponents.length - 1;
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

  if (health === 0) {
    const log = addEntry(state.log, `${text} ${hero.name} tombe, défaite.`);
    return { ...state, hero, guarding: false, phase: "lost", log };
  }
  return { ...state, hero, guarding: false, phase: "fight", turn: state.turn + 1, log: addEntry(state.log, text) };
}

// 🧠 LE RÉDUCTEUR : (état actuel, action) => nouvel état.
// Il est PUR : il calcule avec ce qu'il reçoit, ne lance aucun dé et ne modifie jamais `state`.
export function combatReducer(state, action) {
  // Chaque action a SA phase. Hors de cette phase, on renvoie l'état reçu, tel quel. « Rejouer » passe toujours.
  let expectedPhase = "fight";
  if (action.type === "riposte") expectedPhase = "riposte";
  if (action.type === "next") expectedPhase = "won";
  if (state.phase !== expectedPhase && action.type !== "restart") return state;

  switch (action.type) {
    case "attack": {
      const damage = action.heroRoll + (state.focused ? FOCUS_BONUS : 0);
      const health = Math.max(0, state.monster.health - damage);
      const monster = { ...state.monster, health };
      const move = state.focused ? "taille en plein cœur" : "donne un coup de sécateur";
      const story = `${state.hero.name} ${move} (${damage}).`;
      // Le coup préparé est dépensé, que le combat s'arrête ici ou non.
      const struck = { ...state, monster, focused: false };

      // Un monstre à terre ne riposte pas : on s'arrête avant waitForMonster.
      if (health === 0) {
        const text = `Tour ${state.turn} : ${story} ${monster.name} ne bouge plus, victoire !`;
        return { ...struck, phase: "won", log: addEntry(state.log, text) };
      }
      return waitForMonster(struck, story);
    }

    case "defend":
      return waitForMonster({ ...state, guarding: true }, `${state.hero.name} se protège.`);

    case "potion": {
      const { hero, potions } = state;
      // Rien à boire ou rien à soigner : le tour n'est pas joué.
      if (potions === 0 || hero.health === hero.maxHealth) return state;

      const health = Math.min(hero.maxHealth, hero.health + POTION_HEAL);
      const healed = { ...state, potions: potions - 1, hero: { ...hero, health } };
      return waitForMonster(healed, `${hero.name} boit une tisane.`);
    }

    case "focus":
      if (state.focused) return state; // déjà prêt : le tour n'est pas joué
      return waitForMonster({ ...state, focused: true }, `${state.hero.name} vise.`);

    case "riposte": {
      const monsterRoll = action.monsterRoll + opponents[state.stage].strength;
      const damage = monsterDamage(state.turn, monsterRoll);
      // Math.ceil arrondit à l'entier du dessus : un coup de 9 devient 5.
      return strikeBack(state, state.guarding ? Math.ceil(damage / 2) : damage);
    }

    case "next": {
      if (isLastStage(state.stage)) return state; // personne après le dernier
      const stage = state.stage + 1;
      const monster = createMonster(stage);
      const health = Math.min(state.hero.maxHealth, state.hero.health + REST_HEAL);
      return {
        ...state, // ce qui n'est pas réécrit dessous reste : le journal, et le reste du héros
        phase: "fight",
        turn: 1,
        stage,
        monster,
        hero: { ...state.hero, health },
        potions: state.potions + 1,
        guarding: initialState.guarding,
        focused: initialState.focused,
        log: addEntry(state.log, `${state.hero.name} reprend son souffle. ${monster.name} approche.`),
      };
    }

    case "restart":
      return initialState;

    default:
      // Pendant "fight", une faute de frappe dans un type se voit tout de suite.
      // (Dans les autres phases, la garde du haut a déjà renvoyé l'état : pas d'erreur.)
      throw new Error("Action inconnue : " + action.type);
  }
}
