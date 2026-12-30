import { useMemo, useState } from 'react';
import { IoCalendarOutline, IoChevronDown, IoCloseCircle, IoRefreshOutline, IoSearchOutline } from 'react-icons/io5';
import { CategoryCarousel, type Category } from './CategoryCarousel';
import { LocationButton } from './LocationSelector';
import { DateRangePickerModal, formatDateRangeLabel } from './DateRangePickerModal';

export type Filters = {
  query: string;
  region: string;
  provincia: string;
  distrito: string;
  dateStart: string;
  dateEnd: string;
};

export function SearchFilters({ filters, onChange, onClear, category, onCategoryChange }: {
  filters: Filters; onChange: (next: Filters) => void; onClear: () => void; category: Category; onCategoryChange: (c: Category) => void;
}) {
  const [showCalendar, setShowCalendar] = useState(false);
  const dateSummary = useMemo(() => formatDateRangeLabel(filters.dateStart, filters.dateEnd), [filters.dateStart, filters.dateEnd]);

  return (
    <div className="search-filters">
      <div className="search-wrap">
        <IoSearchOutline size={20} color="#6B7280" />
        <input
          className="search-input"
          placeholder="Buscar por zona o palabra clave..."
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
        />
        {filters.query.length > 0 && (
          <button type="button" className="icon-close" onClick={() => onChange({ ...filters, query: '' })} aria-label="Limpiar búsqueda"><IoCloseCircle size={18} color="#9CA3AF" /></button>
        )}
      </div>

      <CategoryCarousel selected={category} onSelect={onCategoryChange} />

      <div className="search-row">
        <LocationButton
          value={{ region: filters.region, province: filters.provincia, district: filters.distrito }}
          onChange={(v) => onChange({ ...filters, region: v.region, provincia: v.province, distrito: v.district })}
          placeholder="Todas las ubicaciones"
        />
        <button type="button" className={`filter-field ${filters.dateStart ? 'active' : ''}`} onClick={() => setShowCalendar(true)}>
          <span className={`filter-field-icon ${filters.dateStart ? 'active' : 'amber'}`}><IoCalendarOutline size={18} color={filters.dateStart ? '#0F766E' : '#D97706'} /></span>
          <span className="filter-field-body">
            <span className="filter-field-label">Fecha ingreso</span>
            <span className={`filter-field-value ${!filters.dateStart ? 'placeholder' : ''}`}>{dateSummary}</span>
          </span>
          <IoChevronDown size={16} color="#9CA3AF" />
        </button>
      </div>

      <div className="search-actions">
        <button type="button" className="clear-filters-btn" onClick={onClear}><IoRefreshOutline size={15} color="#D97706" /> Limpiar filtros</button>
      </div>

      <DateRangePickerModal
        visible={showCalendar}
        onClose={() => setShowCalendar(false)}
        startDate={filters.dateStart}
        endDate={filters.dateEnd}
        onChange={(dateStart, dateEnd) => onChange({ ...filters, dateStart, dateEnd })}
      />
    </div>
  );
}
