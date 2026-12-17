// 📦 Panel : un cadre réutilisable avec un titre.
// Il ne sait pas ce qu'il contient : le contenu arrive par la prop spéciale
// `children` (tout ce qui est écrit ENTRE <Panel> et </Panel>).
function Panel({ title, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default Panel;
