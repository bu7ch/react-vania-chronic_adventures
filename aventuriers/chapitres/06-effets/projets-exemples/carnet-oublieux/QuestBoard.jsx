// 🧩 Un simple cadre : il affiche ce qu'on glisse dedans (`children`).
// Plus de quests, plus de fonctions : rien à transmettre, donc rien à traverser.
function QuestBoard({ children }) {
  return <div className="board">{children}</div>;
}

export default QuestBoard;
