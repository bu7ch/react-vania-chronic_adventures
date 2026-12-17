// ⏳ Le défi chronométré d'UNE quête. Il vit dans la carte de cette quête.
import { useEffect, useState } from "react";

const CHALLENGE_SECONDS = 30;

function QuestChallenge() {
  // Le temps restant : un état d'INTERFACE, jamais sauvegardé dans le registre.
  // null = pas de défi ; un nombre = les secondes restantes ; 0 = le défi a échoué.
  const [secondsLeft, setSecondsLeft] = useState(null);

  // 🧮 Valeur DÉRIVÉE : le défi tourne s'il reste du temps. Pas d'état « running » à tenir à jour.
  const running = secondsLeft !== null && secondsLeft > 0;

  // ⏱️ EFFET : synchroniser la carte avec un minuteur du navigateur, tant que le défi tourne.
  // Dépendances [running] : installé quand le défi démarre, nettoyé quand il s'arrête
  // (abandon, ou temps écoulé). Pas relancé à chaque seconde : `running` reste vrai.
  // 🧹 Le nettoyage s'exécute aussi au DÉMONTAGE de la carte : quête terminée (elle change
  // de colonne) ou supprimée. Le minuteur s'arrête donc avec elle, sans rien ajouter.
  useEffect(() => {
    if (!running) return;
    const timerId = setInterval(() => {
      // Forme fonction : la valeur la plus récente, sans lire `secondsLeft` dans l'effet.
      // Math.max : jamais sous 0, même si deux battements arrivaient avant le rendu.
      setSecondsLeft((current) => Math.max(current - 1, 0));
    }, 1000);
    return () => clearInterval(timerId);
  }, [running]);

  // ⭐ BONUS : Échap abandonne le défi. EFFET : un écouteur sur toute la page (window),
  // branché seulement pendant le défi. Même tableau, même raison que le minuteur.
  // 🧹 Le nettoyage retire la MÊME fonction handleKeyDown.
  useEffect(() => {
    if (!running) return;
    function handleKeyDown(event) {
      // event.key : le nom de la touche pressée ("Escape" pour Échap).
      if (event.key === "Escape") setSecondsLeft(null);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [running]);

  if (running) {
    return (
      <div className="challenge">
        <p className="challenge-time">⏳ {secondsLeft} s</p>
        <button type="button" onClick={() => setSecondsLeft(null)}>
          Abandonner
        </button>
      </div>
    );
  }

  // 💀 Le message d'échec est CALCULÉ à partir du temps restant : aucun effet, aucun état « échoué ».
  // Il ne peut donc s'afficher qu'une fois, et il disparaît dès qu'on relance.
  return (
    <div className="challenge">
      {secondsLeft === 0 && <p className="challenge-failed">💀 Temps écoulé : défi échoué !</p>}
      <button type="button" onClick={() => setSecondsLeft(CHALLENGE_SECONDS)}>
        {secondsLeft === 0 ? "Relancer le défi" : `Lancer le défi (${CHALLENGE_SECONDS} s)`}
      </button>
    </div>
  );
}

export default QuestChallenge;
