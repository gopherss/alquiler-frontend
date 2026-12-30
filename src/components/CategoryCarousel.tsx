import { SEARCH_CATEGORIES, type PropertyType } from '../data/propertyTypes';
import { CategoryIcon } from './CategoryIcon';

export type Category = 'Todos' | PropertyType;

export function CategoryCarousel({ selected, onSelect }: { selected: Category; onSelect: (c: Category) => void }) {
  return (
    <div className="category-wrap">
      <span className="category-label">Categoría</span>
      <div className="category-scroll">
        {SEARCH_CATEGORIES.map((c) => {
          const active = selected === c.key;
          return (
            <button
              type="button"
              key={c.key}
              className={`category-chip ${active ? 'active' : ''}`}
              style={active ? { backgroundColor: c.color, borderColor: c.color } : undefined}
              onClick={() => onSelect(c.key)}
            >
              <CategoryIcon name={c.icon} size={16} color={active ? '#fff' : c.color} />
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
