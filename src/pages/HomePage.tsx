import { useEffect, useMemo, useState } from 'react';
import { IoSearchOutline } from 'react-icons/io5';
import { fetchListingsPage, type UiListing, type ListingFilters } from '../lib/listings';
import { SearchFilters, type Filters } from '../components/SearchFilters';
import { ListingCard } from '../components/ListingCard';
import { ListingSkeleton } from '../components/ListingSkeleton';
import type { Category } from '../components/CategoryCarousel';
import { getApiErrorMessage } from '../lib/api';

const EMPTY_FILTERS: Filters = { query: '', region: '', provincia: '', distrito: '', dateStart: '', dateEnd: '' };
const PAGE_SIZE = 20;

export function HomePage() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [category, setCategory] = useState<Category>('Todos');
  const [items, setItems] = useState<UiListing[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeFilters = useMemo<ListingFilters>(() => ({
    q: filters.query.trim() || undefined,
    region: filters.region || undefined,
    province: filters.provincia || undefined,
    district: filters.distrito || undefined,
    propertyType: category !== 'Todos' ? category : undefined,
    dateStart: filters.dateStart || undefined,
    dateEnd: filters.dateEnd || undefined,
  }), [filters, category]);

  const load = async (p = 1, append = false, f: ListingFilters = activeFilters) => {
    if (append) setLoadingMore(true); else setLoading(true);
    setError(null);
    try {
      const res = await fetchListingsPage({ ...f, page: p, limit: PAGE_SIZE });
      setItems((prev) => append ? [...prev, ...res.items.filter((n) => !prev.some((x) => x.id === n.id))] : res.items);
      setTotal(res.total);
      setPage(res.page); setTotalPages(res.total_pages);
    } catch (e) { setError(getApiErrorMessage(e)); }
    finally { setLoading(false); setLoadingMore(false); }
  };

  useEffect(() => { const t = setTimeout(() => { void load(1, false, activeFilters); }, 0); return () => clearTimeout(t); }, [activeFilters]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasFilters = Boolean(
    filters.query.trim() || filters.region || filters.provincia || filters.distrito || filters.dateStart || filters.dateEnd || category !== 'Todos'
  );
  const onClear = () => { setFilters(EMPTY_FILTERS); setCategory('Todos'); void load(1, false, {}); };

  return (
    <div className="container">
      <div className="card" style={{ marginBottom: 8 }}>
        <SearchFilters filters={filters} onChange={setFilters} onClear={onClear} category={category} onCategoryChange={setCategory} />
      </div>

      <div className="m-divider" />
      <div className="m-results-row">
        <span className="m-results-title">Publicaciones</span>
        {hasFilters && <span className="m-results-count">{total} {total === 1 ? 'resultado' : 'resultados'}</span>}
      </div>
      {error && <p className="m-error">{error}</p>}

      {loading ? (
        <div className="m-list">
          {Array.from({ length: 8 }, (_, i) => <ListingSkeleton key={i} />)}
        </div>
      ) : items.length === 0 ? (
        <div className="m-empty">
          <div className="m-empty-icon"><IoSearchOutline size={56} color="#0F766E" /></div>
          <span className="m-empty-title">No se encontraron opciones</span>
        </div>
      ) : (
        <div className="m-list">
          {items.map((item) => <ListingCard key={item.id} item={item} />)}
        </div>
      )}
      {page < totalPages && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16, marginBottom: 24 }}>
          <button className="btn btn-outline" disabled={loadingMore} onClick={() => void load(page + 1, true)}>
            {loadingMore ? 'Cargando...' : 'Cargar más'}
          </button>
        </div>
      )}
    </div>
  );
}
