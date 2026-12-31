import { CATEGORIES, MATERIALS, PRODUCT_TYPES } from "../../constants/options";

export const EMPTY_FILTERS = {
  category: "",
  type: "",
  material: "",
  color: "",
  min: "",
  max: "",
};

export default function FilterPanel({
  filters,
  onChange,
  onClose,
  resultCount,
}) {
  const set = (key) => (event) =>
    onChange({ ...filters, [key]: event.target.value });
  const select = (key, label, options) => (
    <label key={key}>
      {label}
      <select value={filters[key]} onChange={set(key)}>
        <option value="">All {label.toLowerCase()}s</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option.charAt(0).toUpperCase() + option.slice(1)}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <aside
      className="filters filter-drawer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-title"
    >
      <header className="filter-drawer-header">
        <div>
          <span className="eyebrow">FIND YOUR FIT</span>
          <h2 id="filter-title">Filters</h2>
          <p>Fine-tune your selection.</p>
        </div>
        <button
          className="drawer-close"
          onClick={onClose}
          aria-label="Close filters"
        >
          ×
        </button>
      </header>
      <div className="filter-drawer-fields">
        {select("category", "Category", CATEGORIES)}
        {select("type", "Type", PRODUCT_TYPES)}
        {select("material", "Material", MATERIALS)}
        <label>
          Colour
          <input
            value={filters.color}
            onChange={set("color")}
            placeholder="e.g. blue"
          />
        </label>
        <div className="row2">
          <label>
            Min price
            <input
              type="number"
              min="0"
              value={filters.min}
              onChange={set("min")}
              placeholder="₹0"
            />
          </label>
          <label>
            Max price
            <input
              type="number"
              min="0"
              value={filters.max}
              onChange={set("max")}
              placeholder="No limit"
            />
          </label>
        </div>
      </div>
      <footer className="filter-drawer-footer">
        <button className="ghost" onClick={() => onChange(EMPTY_FILTERS)}>
          Clear all
        </button>
        <button onClick={onClose}>
          Show {resultCount} {resultCount === 1 ? "item" : "items"}{" "}
          <span aria-hidden="true">→</span>
        </button>
      </footer>
    </aside>
  );
}
