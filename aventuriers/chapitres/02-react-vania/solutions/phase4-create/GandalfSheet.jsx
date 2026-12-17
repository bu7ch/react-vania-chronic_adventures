const gandalf = {
  name: "Gandalf",
  title: "le Gris",
  role: "mage",
  level: 10,
  health: 90,
  maxHealth: 100,
  weapon: "Glamdring",
  color: "#e6b84a",
};

function GandalfSheet() {
  // Les calculs se font AVANT le return, en JavaScript « normal ».
  const healthPercent = (gandalf.health / gandalf.maxHealth) * 100;

  // Un if est autorisé ici (pas dans les accolades du JSX).
  let roleEmoji = "⚔️";
  if (gandalf.role === "mage") {
    roleEmoji = "🔮";
  } else if (gandalf.role === "archer") {
    roleEmoji = "🏹";
  }

  return (
    <section className="card">
      {/* && : la mention n'apparaît que pour les héros au-dessus du niveau 9 */}
      {gandalf.level > 9 && <p>🌟 Légende</p>}

      <h2>
        {roleEmoji} {gandalf.name}, {gandalf.title}
      </h2>

      <p>
        Niveau {gandalf.level} · Arme : {gandalf.weapon}
      </p>

      <p>
        Santé : {gandalf.health} / {gandalf.maxHealth}
      </p>

      {/* style calculé à partir des données : largeur ET couleur.
          En santé critique, on garde la braise du thème (un style en ligne
          l'emporterait sinon sur la règle CSS .card:has(.warning)). */}
      <div className="bar">
        <div
          className="bar-fill"
          style={{
            width: `${healthPercent}%`,
            backgroundColor: healthPercent <= 30 ? "#ff8f7a" : gandalf.color,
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

export default GandalfSheet;
