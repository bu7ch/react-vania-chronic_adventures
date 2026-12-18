import { useReducer } from "react";
import { combatReducer, FOCUS_BONUS, initialState, isHeavyTurn } from "./combatReducer.js";
import { rollDice } from "./dice.js";
import FighterCard from "./FighterCard.jsx";
import CombatLog from "./CombatLog.jsx";
import "./App.css";

// 🎲 La force de chaque combattant : change ces nombres pour régler la difficulté.
const rollHero = () => rollDice(6, 10);
const rollMonster = () => rollDice(5, 9);

function App() {
  // 🧠 Un seul état, et une seule fonction pour le changer : `dispatch` envoie une action au réducteur.
  const [state, dispatch] = useReducer(combatReducer, initialState);
  const { phase, turn, hero, monster, potions, focused, log } = state;

  // Les gestionnaires ne connaissent aucune règle : ils disent ce que le joueur a fait.
  // Les dés sont lancés ICI, pas dans le réducteur : un clic a le droit au hasard, un calcul pur non.
  function handleAttack() {
    dispatch({ type: "attack", heroRoll: rollHero(), monsterRoll: rollMonster() });
  }

  function handleDefend() {
    dispatch({ type: "defend", monsterRoll: rollMonster() });
  }

  function handlePotion() {
    dispatch({ type: "potion", monsterRoll: rollMonster() });
  }

  function handleFocus() {
    dispatch({ type: "focus", monsterRoll: rollMonster() });
  }

  function handleRestart() {
    dispatch({ type: "restart" });
  }

  // 🧮 Valeurs DÉRIVÉES : on les recalcule à chaque rendu, on ne les stocke pas.
  const isOver = phase !== "fight";
  const canFocus = !isOver && !focused;
  const canDrink = !isOver && potions > 0 && hero.health < hero.maxHealth;

  return (
    <>
      <header>
        <h1>La serre suspendue</h1>
        <p className="subtitle">Un tour sur trois, {monster.name} frappe deux fois plus fort.</p>
      </header>

      <div className="gallery">
        <FighterCard emoji={hero.emoji} name={hero.name} health={hero.health} maxHealth={hero.maxHealth} />
        <FighterCard
          emoji={monster.emoji}
          name={monster.name}
          health={monster.health}
          maxHealth={monster.maxHealth}
        />
      </div>

      <section className="card">
        {phase === "fight" && <h2>Tour {turn}</h2>}
        {phase === "won" && <h2>Victoire !</h2>}
        {phase === "lost" && <h2>Défaite</h2>}

        {phase === "fight" && isHeavyTurn(turn) && (
          <p className="announce warning">Coup puissant : dégâts doublés</p>
        )}
        {phase === "fight" && !isHeavyTurn(turn) && <p className="announce">Que fait {hero.name} ?</p>}
        {phase === "won" && <p className="announce">La serre respire à nouveau.</p>}
        {phase === "lost" && <p className="announce warning">{hero.name} est vaincue</p>}

        <div className="actions">
          <button type="button" onClick={handleAttack} disabled={isOver}>
            Attaquer
          </button>
          <button type="button" onClick={handleDefend} disabled={isOver}>
            Se défendre
          </button>
          <button type="button" onClick={handlePotion} disabled={!canDrink}>
            Tisane ({potions})
          </button>
          <button type="button" onClick={handleFocus} disabled={!canFocus}>
            Viser
          </button>
        </div>
        {/* Sous la rangée : au-dessus, cette ligne ferait descendre les boutons sous la souris. */}
        {phase === "fight" && focused && (
          <p className="focused">🎯 Coup préparé : ta prochaine attaque gagne {FOCUS_BONUS} points.</p>
        )}
        {/* Sous la rangée aussi : à la place d'Attaquer, un double clic relancerait le combat. */}
        {isOver && (
          <button type="button" className="restart" onClick={handleRestart}>
            Rejouer
          </button>
        )}
      </section>

      <CombatLog entries={log} />
    </>
  );
}

export default App;
