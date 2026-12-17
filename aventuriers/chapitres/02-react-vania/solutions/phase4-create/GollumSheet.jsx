// Bonus : une fiche de monstre, avec un style différent des héros.
const gollum = {
  name: "Gollum",
  title: "Sméagol, gardien du Précieux",
  level: 3,
  health: 12,
  maxHealth: 40,
  treasure: "l'Anneau Unique",
  isHostile: true,
};

function GollumSheet() {
  const healthPercent = (gollum.health / gollum.maxHealth) * 100;

  return (
    <section className="card">
      {/* Un style différent : titre vert marais, texte en italique */}
      <h2 style={{ color: "#8fbf6a" }}>👹 {gollum.name}</h2>

      <p style={{ fontStyle: "italic" }}>{gollum.title}</p>

      <p>
        Niveau {gollum.level} · Trésor : {gollum.treasure}
      </p>

      <div className="bar">
        <div
          className="bar-fill"
          style={{ width: `${healthPercent}%`, backgroundColor: "#8fbf6a" }}
        />
      </div>

      <p>Attitude : {gollum.isHostile ? "Hostile 😠" : "Craintif 😨"}</p>

      {gollum.isHostile && <p className="warning">⚠️ Ne lui tourne pas le dos.</p>}
    </section>
  );
}

export default GollumSheet;
