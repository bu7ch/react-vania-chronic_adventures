// Les trois filtres possibles. `value` est ce qu'on range dans l'état,
// `label` est le texte du bouton. Un tableau + .map() : pas de copier-coller.
const filters = [
  { value: "all", label: "Toutes" },
  { value: "todo", label: "À accomplir" },
  { value: "done", label: "Terminées" },
];

// FilterBar n'a PAS d'état : le filtre choisi vit dans App (QuestList en a besoin aussi).
// Elle reçoit la valeur actuelle (`filter`) et une fonction pour la changer
// (`onFilterChange`) : les données descendent, les événements remontent.
function FilterBar({ filter, onFilterChange }) {
  return (
    <div className="filter-bar">
      {filters.map((option) => (
        <button
          key={option.value}
          type="button"
          // Le filtre actif se voit : une classe CSS pour l'œil, et aria-pressed
          // pour les lecteurs d'écran (« bouton enfoncé »).
          className={option.value === filter ? "active" : ""}
          aria-pressed={option.value === filter}
          onClick={() => onFilterChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default FilterBar;
