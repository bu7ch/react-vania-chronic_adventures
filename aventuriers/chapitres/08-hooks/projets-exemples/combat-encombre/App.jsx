import { useEffect, useReducer, useState } from "react";
import { combatReducer, initialState, isHeavyTurn } from "./combatReducer.js";
import { rollDice } from "./dice.js";
import FighterCard from "./FighterCard.jsx";
import CombatLog from "./CombatLog.jsx";
import "./App.css";

// 🎲 La force de chaque combattant : change ces nombres pour régler la difficulté.
const rollHero = () => rollDice(6, 10);
const rollMonster = () => rollDice(5, 9);

// 💾 Deux tiroirs du registre. Toutes les pages d'une même adresse (localhost:5173, ou ton-pseudo.github.io)
// partagent le même registre. Le préfixe « demo-08: » sépare les tiroirs de cette démo de ceux des autres :
// sans lui, deux jeux avec un tiroir « combat » écraseraient leurs parties. Chaque jeu doit avoir le sien.
const COMBAT_KEY = "demo-08:combat";
const SPEED_KEY = "demo-08:rythme";

// ⏱️ Le temps que prend le monstre avant de frapper, en millisecondes (1000 = une seconde).
const DELAYS = { fast: 300, normal: 1000, slow: 2000 };

// 📖 Relire la partie. Si la clé manque ou si le texte est illisible, on repart du début.
function loadCombat(start) {
  try {
    const text = localStorage.getItem(COMBAT_KEY);
    const saved = text === null ? start : JSON.parse(text);
    // Une partie est un objet. Attention : pour typeof, null et un tableau sont aussi des "object".
    const isObject = typeof saved === "object" && saved !== null && !Array.isArray(saved);
    // Fusion : un champ absent d'une vieille sauvegarde garde sa valeur de départ.
    return isObject ? { ...start, ...saved } : start;
  } catch {
    return start;
  }
}

// 📖 Relire le rythme : presque la même fonction, une deuxième fois.
function loadSpeed() {
  try {
    const text = localStorage.getItem(SPEED_KEY);
    const saved = text === null ? "normal" : JSON.parse(text);
    // On n'accepte qu'une valeur connue : un autre texte n'a pas de délai dans DELAYS.
    return saved === "fast" || saved === "slow" ? saved : "normal";
  } catch {
    return "normal";
  }
}

function App() {
  // 🐢 Troisième argument de useReducer : une initialisation PARESSEUSE. React appelle
  // loadCombat(initialState) au premier rendu seulement, et garde le résultat comme état de départ.
  const [state, dispatch] = useReducer(combatReducer, initialState, loadCombat);
  const [speed, setSpeed] = useState(loadSpeed);

  // ✍️ Écrire la partie à chaque changement.
  useEffect(() => {
    localStorage.setItem(COMBAT_KEY, JSON.stringify(state));
  }, [state]);

  // ✍️ Écrire le rythme à chaque changement : le même effet, une deuxième fois.
  useEffect(() => {
    localStorage.setItem(SPEED_KEY, JSON.stringify(speed));
  }, [speed]);

  const { phase, turn, hero, monster, potions, log } = state;
  const delay = DELAYS[speed];

  // 👹 Le tour du monstre : pendant "riposte", il frappe après un délai.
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
    // `dispatch` ne change jamais : ici, on pourrait l'omettre. Dans un hook qui le reçoit
    // en paramètre, il devient obligatoire : rien n'y dit qu'il est stable.
  }, [phase, delay, dispatch]);

  // Ces fonctions ne connaissent aucune règle : elles disent ce que le joueur a fait.
  // Le dé du héros est lancé ICI, pas dans le réducteur : un clic a le droit au hasard, un calcul pur non.
  function attack() {
    dispatch({ type: "attack", heroRoll: rollHero() });
  }

  function defend() {
    dispatch({ type: "defend" });
  }

  function drink() {
    dispatch({ type: "potion" });
  }

  function restart() {
    dispatch({ type: "restart" });
  }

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
