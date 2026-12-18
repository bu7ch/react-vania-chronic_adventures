import { FOCUS_BONUS, isHeavyTurn, isLastStage } from "./combatReducer.js";
import { opponents } from "./opponents.js";
import { useCombat } from "./useCombat.js";
import { useShortcuts } from "./useShortcuts.js";
import FighterCard from "./FighterCard.jsx";
import CombatLog from "./CombatLog.jsx";
import "./App.css";

function App() {
  const { state, speed, setSpeed, attack, defend, drink, aim, nextOpponent, restart } = useCombat();
  useShortcuts({ a: attack, d: defend, t: drink, v: aim, n: nextOpponent });
  const { phase, turn, stage, hero, monster, potions, focused, log } = state;

  // 🧮 Valeurs DÉRIVÉES : on les recalcule à chaque rendu, on ne les stocke pas.
  const isOver = phase === "won" || phase === "lost";
  const canPlay = phase === "fight";
  const isFinished = phase === "won" && isLastStage(stage); // toute l'aventure est gagnée
  const canGoOn = phase === "won" && !isFinished;
  const canFocus = canPlay && !focused;
  const canDrink = canPlay && potions > 0 && hero.health < hero.maxHealth;

  return (
    <>
      <header>
        <h1>La serre suspendue</h1>
        <p className="subtitle">
          Adversaire {stage + 1} sur {opponents.length}. Un tour sur trois, {monster.name} frappe deux fois plus fort.
        </p>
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
        {!isOver && <h2>Tour {turn}</h2>}
        {canGoOn && <h2>Victoire !</h2>}
        {isFinished && <h2>Aventure terminée !</h2>}
        {phase === "lost" && <h2>Défaite</h2>}

        {phase === "fight" && isHeavyTurn(turn) && (
          <p className="announce warning">Coup puissant : dégâts doublés</p>
        )}
        {phase === "fight" && !isHeavyTurn(turn) && <p className="announce">Que fait {hero.name} ?</p>}
        {phase === "riposte" && <p className="announce">{monster.name} prépare sa riposte...</p>}
        {canGoOn && <p className="announce">{monster.name} ne bouge plus. La suite t'attend.</p>}
        {isFinished && <p className="announce">La serre respire à nouveau.</p>}
        {phase === "lost" && <p className="announce warning">{hero.name} est vaincue</p>}

        <div className="actions">
          <button type="button" onClick={attack} aria-disabled={!canPlay}>
            Attaquer
          </button>
          <button type="button" onClick={defend} aria-disabled={!canPlay}>
            Se défendre
          </button>
          <button type="button" onClick={drink} aria-disabled={!canDrink}>
            Tisane ({potions})
          </button>
          <button type="button" onClick={aim} aria-disabled={!canFocus}>
            Viser
          </button>
          <button type="button" onClick={nextOpponent} aria-disabled={!canGoOn}>
            Adversaire suivant
          </button>
        </div>
        {/* Sous la rangée : au-dessus, cette ligne ferait descendre les boutons sous la souris. */}
        {phase === "fight" && focused && (
          <p className="focused">🎯 Coup préparé : ta prochaine attaque gagne {FOCUS_BONUS} points.</p>
        )}
        {/* Sous la rangée aussi : à la place d'Attaquer, un double clic relancerait le combat. */}
        <div className="settings">
          <label htmlFor="speed">Rythme de la riposte</label>
          <select id="speed" value={speed} onChange={(event) => setSpeed(event.target.value)}>
            <option value="fast">Rapide</option>
            <option value="normal">Normal</option>
            <option value="slow">Lent</option>
          </select>
          <button type="button" className={phase === "lost" || isFinished ? "restart ready" : "restart"} onClick={restart}>
            Rejouer
          </button>
        </div>
        <p className="shortcuts">Au clavier : A attaque, D défend, T tisane, V vise, N adversaire suivant.</p>
      </section>

      <CombatLog entries={log} />
    </>
  );
}

export default App;
