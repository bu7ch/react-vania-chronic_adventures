// Le journal garde les lignes dans l'ordre du combat. Ici, on veut la dernière en haut,
// pour la lire sans faire défiler la page.
function CombatLog({ entries }) {
  // reverse() modifie le tableau sur place : on retourne une COPIE, jamais la prop.
  const newestFirst = [...entries].reverse();

  return (
    <section className="card">
      <h2>Journal</h2>
      <ul>
        {newestFirst.map((entry) => (
          <li key={entry.id}>{entry.text}</li>
        ))}
      </ul>
    </section>
  );
}

export default CombatLog;
