const aragorn = {
  name: "Aragorn",
  title: "Rôdeur du Nord",
  role: "guerrier",
  level: 5,
  health: 25,
  maxHealth: 100,
  weapon: "Anduril",
  color: "#5ad2e6",
};

function AragornSheet() {
  // Les calculs se font AVANT le return, en JavaScript « normal ».
  const healthPercent = (aragorn.health / aragorn.maxHealth) * 100;

  // Un if est autorisé ici (pas dans les accolades du JSX).
  let roleEmoji = "⚔️";
  if (aragorn.role === "mage") {
    roleEmoji = "🔮";
  } else if (aragorn.role === "archer") {
    roleEmoji = "🏹";
  }

  return (
    <section className="card">
      {/* && : la mention n'apparaît que pour les héros au-dessus du niveau 9 */}
      {aragorn.level > 9 && <p>🌟 Légende</p>}

      <h2>
        {roleEmoji} {aragorn.name}, {aragorn.title}
      </h2>

      <p>
        Niveau {aragorn.level} · Arme : {aragorn.weapon}
      </p>

      <p>
        Santé : {aragorn.health} / {aragorn.maxHealth}
      </p>

      {/* style calculé à partir des données : largeur ET couleur.
          En santé critique, on garde la braise du thème (un style en ligne
          l'emporterait sinon sur la règle CSS .card:has(.warning)). */}
      <div className="bar">
        <div
          className="bar-fill"
          style={{
            width: `${healthPercent}%`,
            backgroundColor: healthPercent <= 30 ? "#ff8f7a" : aragorn.color,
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

export default AragornSheet;
