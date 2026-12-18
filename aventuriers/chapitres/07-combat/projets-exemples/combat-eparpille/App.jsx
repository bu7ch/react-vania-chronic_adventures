import { useState } from "react";
import { rollDice } from "./dice.js";
import FighterCard from "./FighterCard.jsx";
import CombatLog from "./CombatLog.jsx";
import "./App.css";

// 🎲 La force de chaque combattant : change ces nombres pour régler la difficulté.
const rollHero = () => rollDice(6, 10);
const rollMonster = () => rollDice(5, 9);

const HERO_MAX = 40;
const MONSTER_MAX = 45;
const POTION_HEAL = 20;
const initialLog = [{ id: 1, text: "Gratte-Pierre barre l'entrée de la carrière." }];

function App() {
  // 🧠 Six valeurs, six états. Pourtant, elles racontent UN seul combat et changent ensemble.
  const [phase, setPhase] = useState("fight"); // "fight" | "won" | "lost"
  const [turn, setTurn] = useState(1);
  const [heroHealth, setHeroHealth] = useState(HERO_MAX);
  const [monsterHealth, setMonsterHealth] = useState(MONSTER_MAX);
  const [potions, setPotions] = useState(2);
  const [log, setLog] = useState(initialLog);

  // Chaque gestionnaire calcule tout à partir des valeurs affichées, puis range chaque résultat.
  // La riposte dépend du tour, de la vie et de la phase : on la réécrit dans chaque gestionnaire.
  function handleAttack() {
    if (phase !== "fight") return;
    const heroRoll = rollHero();
    const monsterRoll = rollMonster();

    const newMonsterHealth = Math.max(0, monsterHealth - heroRoll);
    setMonsterHealth(newMonsterHealth);

    // Un monstre à terre ne riposte pas : on s'arrête là.
    if (newMonsterHealth === 0) {
      const text = `Tour ${turn} : Odalie frappe (${heroRoll}). Gratte-Pierre s'écroule, victoire !`;
      setPhase("won");
      setLog([...log, { id: log.length + 1, text }]);
      return;
    }

    const damage = turn % 3 === 0 ? monsterRoll * 2 : monsterRoll;
    const newHeroHealth = Math.max(0, heroHealth - damage);
    const text = `Tour ${turn} : Odalie frappe (${heroRoll}). Gratte-Pierre riposte (${damage}).`;
    setHeroHealth(newHeroHealth);
    if (newHeroHealth === 0) {
      setPhase("lost");
      setLog([...log, { id: log.length + 1, text: `${text} Odalie tombe, défaite.` }]);
    } else {
      setTurn(turn + 1);
      setLog([...log, { id: log.length + 1, text }]);
    }
  }

  function handleDefend() {
    if (phase !== "fight") return;
    const monsterRoll = rollMonster();

    // Le coup puissant double d'abord, la défense divise ensuite.
    // Math.ceil arrondit à l'entier du dessus : un coup de 9 devient 5.
    const damage = Math.ceil((turn % 3 === 0 ? monsterRoll * 2 : monsterRoll) / 2);
    const newHeroHealth = Math.max(0, heroHealth - damage);
    const text = `Tour ${turn} : Odalie se protège. Gratte-Pierre riposte (${damage}).`;
    setHeroHealth(newHeroHealth);
    if (newHeroHealth === 0) {
      setPhase("lost");
      setLog([...log, { id: log.length + 1, text: `${text} Odalie tombe, défaite.` }]);
    } else {
      setTurn(turn + 1);
      setLog([...log, { id: log.length + 1, text }]);
    }
  }

  function handlePotion() {
    if (phase !== "fight" || potions === 0 || heroHealth === HERO_MAX) return;
    const monsterRoll = rollMonster();
    const healedHealth = Math.min(HERO_MAX, heroHealth + POTION_HEAL);
    setPotions(potions - 1);

    const damage = turn % 3 === 0 ? monsterRoll * 2 : monsterRoll;
    const newHeroHealth = Math.max(0, healedHealth - damage);
    const text = `Tour ${turn} : Odalie boit une potion. Gratte-Pierre riposte (${damage}).`;
    setHeroHealth(newHeroHealth);
    if (newHeroHealth === 0) {
      setPhase("lost");
      setLog([...log, { id: log.length + 1, text: `${text} Odalie tombe, défaite.` }]);
    } else {
      setTurn(turn + 1);
      setLog([...log, { id: log.length + 1, text }]);
    }
  }

  // Ici, un seul `set` oublié suffirait : on rejouerait avec la vie ou le journal du combat précédent.
  function handleRestart() {
    setPhase("fight");
    setTurn(1);
    setHeroHealth(HERO_MAX);
    setMonsterHealth(MONSTER_MAX);
    setPotions(2);
    setLog(initialLog);
  }

  // 🧮 Valeurs DÉRIVÉES : on les recalcule à chaque rendu, on ne les stocke pas.
  const isOver = phase !== "fight";
  const canDrink = !isOver && potions > 0 && heroHealth < HERO_MAX;

  return (
    <>
      <header>
        <h1>Le combat de la carrière</h1>
        <p className="subtitle">Un tour sur trois, Gratte-Pierre frappe deux fois plus fort.</p>
      </header>

      <div className="gallery">
        <FighterCard emoji="🔔" name="Odalie" health={heroHealth} maxHealth={HERO_MAX} />
        <FighterCard emoji="🪨" name="Gratte-Pierre" health={monsterHealth} maxHealth={MONSTER_MAX} />
      </div>

      <section className="card">
        {phase === "fight" && <h2>Tour {turn}</h2>}
        {phase === "won" && <h2>Victoire !</h2>}
        {phase === "lost" && <h2>Défaite</h2>}

        {phase === "fight" && turn % 3 === 0 && (
          <p className="announce warning">Coup puissant : dégâts doublés</p>
        )}
        {phase === "fight" && turn % 3 !== 0 && <p className="announce">Que fait Odalie ?</p>}
        {phase === "won" && <p className="announce">La carrière est libre.</p>}
        {phase === "lost" && <p className="announce warning">Odalie est à terre</p>}

        <div className="actions">
          <button type="button" onClick={handleAttack} disabled={isOver}>
            Attaquer
          </button>
          <button type="button" onClick={handleDefend} disabled={isOver}>
            Se défendre
          </button>
          <button type="button" onClick={handlePotion} disabled={!canDrink}>
            Potion ({potions})
          </button>
        </div>
        {/* Sous la rangée : à la place d'Attaquer, un double clic relancerait le combat. */}
        {isOver && (
          <button type="button" onClick={handleRestart}>
            Rejouer
          </button>
        )}
      </section>

      <CombatLog entries={log} />
    </>
  );
}

export default App;
