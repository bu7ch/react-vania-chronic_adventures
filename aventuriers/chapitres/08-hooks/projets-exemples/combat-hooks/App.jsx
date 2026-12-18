import { isHeavyTurn } from "./combatReducer.js";
import { useCombat } from "./useCombat.js";
import FighterCard from "./FighterCard.jsx";
import CombatLog from "./CombatLog.jsx";
import "./App.css";

function App() {
  // Tout le combat tient dans cette ligne. App ne garde que l'affichage.
  const { state, speed, setSpeed, attack, defend, drink, restart } = useCombat();
  const { phase, turn, hero, monster, potions, log } = state;

  // 🧮 Valeurs DÉRIVÉES : on les recalcule à chaque rendu, on ne les stocke pas.
  const isOver = phase === "won" || phase === "lost";
  const canPlay = phase === "fight";
  const canDrink = canPlay && potions > 0 && hero.health < hero.maxHealth;

  return (
    <>
      <header>
        <h1>Le combat de la carrière</h1>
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
        {!isOver && <h2>Tour {turn}</h2>}
        {phase === "won" && <h2>Victoire !</h2>}
        {phase === "lost" && <h2>Défaite</h2>}

        {phase === "fight" && isHeavyTurn(turn) && (
          <p className="announce warning">Coup puissant : dégâts doublés</p>
        )}
        {phase === "fight" && !isHeavyTurn(turn) && <p className="announce">Que fait {hero.name} ?</p>}
        {phase === "riposte" && <p className="announce">{monster.name} prépare sa riposte...</p>}
        {phase === "won" && <p className="announce">La carrière est libre.</p>}
        {phase === "lost" && <p className="announce warning">{hero.name} est à terre</p>}

        {/* aria-disabled annonce « indisponible », mais laisse le bouton actif et le focus du clavier dessus.
            `disabled` ferait perdre le focus à chaque coup. C'est le réducteur qui refuse le clic. */}
        <div className="actions">
          <button type="button" onClick={attack} aria-disabled={!canPlay}>
            Attaquer
          </button>
          <button type="button" onClick={defend} aria-disabled={!canPlay}>
            Se défendre
          </button>
          <button type="button" onClick={drink} aria-disabled={!canDrink}>
            Potion ({potions})
          </button>
        </div>

        {/* « Rejouer » reste visible : recharger la page ne suffit plus pour recommencer. */}
        <div className="settings">
          <label htmlFor="speed">Rythme de la riposte</label>
          <select id="speed" value={speed} onChange={(event) => setSpeed(event.target.value)}>
            <option value="fast">Rapide</option>
            <option value="normal">Normal</option>
            <option value="slow">Lent</option>
          </select>
          <button type="button" className={isOver ? "restart ready" : "restart"} onClick={restart}>
            Rejouer
          </button>
        </div>
      </section>

      <CombatLog entries={log} />
    </>
  );
}

export default App;
