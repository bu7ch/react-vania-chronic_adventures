const filters = [
  { value: "all", label: "Toutes" },
  { value: "todo", label: "À accomplir" },
  { value: "done", label: "Terminées" },
];

// Le filtre actif est reçu en prop ; le clic prévient le parent via `onFilterChange`.
function FilterBar({ filter, onFilterChange }) {
  return (
    <div className="filter-bar">
      {filters.map((item) => (
        <button
          key={item.value}
          type="button"
          className={filter === item.value ? "active" : ""}
          aria-pressed={filter === item.value}
          onClick={() => onFilterChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export default FilterBar;
