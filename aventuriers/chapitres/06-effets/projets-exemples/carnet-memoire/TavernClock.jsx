// 🧠 Un composant qui a besoin du monde extérieur : le temps qui passe.
import { useEffect, useState } from "react";

function TavernClock() {
  // 🐢 Initialisation paresseuse : la fonction () => new Date() ne s'exécute qu'au premier rendu
  // (en développement, StrictMode l'appelle deux fois).
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    // ⏱️ setInterval demande au navigateur : « appelle cette fonction toutes les 1000 ms ».
    // Il renvoie un numéro de minuteur. On ne change l'état que DANS la fonction du minuteur,
    // jamais directement dans le corps de l'effet.
    const timerId = setInterval(() => setNow(new Date()), 1000);

    // 🧹 NETTOYAGE : la fonction renvoyée par l'effet. React l'appelle avant de relancer l'effet
    // et quand le composant disparaît. clearInterval arrête le minuteur de ce numéro.
    // Sans lui, le minuteur continuerait à tourner dans le vide après le démontage,
    // et chaque nouveau montage en empilerait un de plus.
    return () => clearInterval(timerId);
  }, []); // [] : on installe le minuteur une seule fois, au montage.

  // 🔍 En développement, StrictMode SIMULE un démontage puis un remontage : l'état est gardé,
  // seuls les effets rejouent (installation, nettoyage, installation).
  // Si le nettoyage manquait, deux minuteurs tourneraient en même temps.
  // Ce double passage n'est pas un bug : c'est un test gratuit de ton nettoyage.

  return <span className="tavern-clock">🕰️ {now.toLocaleTimeString("fr-FR")}</span>;
}

export default TavernClock;
