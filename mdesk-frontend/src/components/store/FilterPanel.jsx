import { CATEGORIES, PRODUCT_TYPES, MATERIALS } from '../../constants/options';

export const EMPTY_FILTERS = { category: '', type: '', material: '', color: '', min: '', max: '' };

export default function FilterPanel({ filters, onChange }) {
  const set = key => e => onChange({ ...filters, [key]: e.target.value });
  const select = (key, label, options) => (
    <label>{label}
      <select value={filters[key]} onChange={set(key)}>
        <option value="">All</option>{options.map(o => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
  return (
    <aside className="filters">
      <h3>Filter</h3>
      {select('category', 'Category', CATEGORIES)}
      {select('type', 'Type', PRODUCT_TYPES)}
      {select('material', 'Material', MATERIALS)}
      <label>Colour<input value={filters.color} onChange={set('color')} placeholder="e.g. blue" /></label>
      <div className="row2">
        <label>Min ₹<input type="number" value={filters.min} onChange={set('min')} /></label>
        <label>Max ₹<input type="number" value={filters.max} onChange={set('max')} /></label>
      </div>
      <button className="ghost" onClick={() => onChange(EMPTY_FILTERS)}>Clear filters</button>
    </aside>
  );
}
