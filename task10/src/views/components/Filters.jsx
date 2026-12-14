const filterOptions = [
  { value: "all", label: "ВСЕ" },
  { value: "active", label: "АКТИВНЫЕ" },
  { value: "completed", label: "ГОТОВО" }
];

export default function Filters({ value, onChange }) {
  return (
    <div className="filters" role="group" aria-label="Фильтр задач">
      {filterOptions.map((option) => (
        <button
          key={option.value}
          type="button"
          className={value === option.value ? "filter-button active" : "filter-button"}
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
