// FighterCard sert au héros ET au monstre : elle affiche ce qu'on lui donne,
// sans connaître une seule règle du combat.
function FighterCard({ emoji, name, health, maxHealth }) {
  const percent = Math.round((health / maxHealth) * 100);

  return (
    <article className={health === 0 ? "card hero-card ko" : "card hero-card"}>
      <h2>
        {emoji} {name}
      </h2>
      <p>
        Vie : {health} / {maxHealth}
      </p>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${percent}%` }} />
      </div>
    </article>
  );
}

export default FighterCard;
