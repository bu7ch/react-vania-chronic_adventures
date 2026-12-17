const legolas = {
  name: "Legolas",
  title: "Prince de la Forêt Noire",
  role: "archer",
  level: 7,
  health: 60,
  maxHealth: 100,
  weapon: "Arc des Galadhrim",
  color: "#7bd88f",
};

function LegolasSheet() {
  // Les calculs se font AVANT le return, en JavaScript « normal ».
  const healthPercent = (legolas.health / legolas.maxHealth) * 100;

  // Un if est autorisé ici (pas dans les accolades du JSX).
  let roleEmoji = "⚔️";
  if (legolas.role === "mage") {
    roleEmoji = "🔮";
  } else if (legolas.role === "archer") {
    roleEmoji = "🏹";
  }

  return (
    <section className="card">
      {/* && : la mention n'apparaît que pour les héros au-dessus du niveau 9 */}
      {legolas.level > 9 && <p>🌟 Légende</p>}

      <h2>
        {roleEmoji} {legolas.name}, {legolas.title}
      </h2>

      <p>
        Niveau {legolas.level} · Arme : {legolas.weapon}
      </p>

      <p>
        Santé : {legolas.health} / {legolas.maxHealth}
      </p>

      {/* style calculé à partir des données : largeur ET couleur.
          En santé critique, on garde la braise du thème (un style en ligne
          l'emporterait sinon sur la règle CSS .card:has(.warning)). */}
      <div className="bar">
        <div
          className="bar-fill"
          style={{
            width: `${healthPercent}%`,
            backgroundColor: healthPercent <= 30 ? "#ff8f7a" : legolas.color,
          }}
        />
      </div>

      {/* Ternaire : un affichage OU l'autre */}
      <p>État : {healthPercent > 50 ? "En pleine forme 💪" : "Blessé 🩹"}</p>

      {/* && : quelque chose OU rien */}
      {healthPercent <= 30 && <p className="warning">⚠️ Santé critique !</p>}
    </section>
  );
}

export default LegolasSheet;
