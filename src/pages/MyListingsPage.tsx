import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IoArrowBackOutline } from 'react-icons/io5';
import { ProfileListingCard } from '../components/ProfileListingCard';
import { ListingSkeleton } from '../components/ListingSkeleton';
import { getApiErrorMessage } from '../lib/api';
import { deleteListing, updateListing, type UiListing } from '../lib/listings';
import { fetchMyListingsPage } from '../lib/user';
import { useAuthStore } from '../store/authStore';

const PAGE_SIZE = 12;

export function MyListingsPage() {
  const user = useAuthStore((state) => state.user);
  const [items, setItems] = useState<UiListing[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async (targetPage = 1, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError(null);
    try {
      const result = await fetchMyListingsPage({ page: targetPage, limit: PAGE_SIZE });
      setItems((previous) => append
        ? [...previous, ...result.items.filter((item) => !previous.some((existing) => existing.id === item.id))]
        : result.items);
      setTotal(result.total);
      setPage(result.page);
      setTotalPages(result.total_pages);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    void load();
  }, [user?.id]);

  const onToggleListing = async (item: UiListing) => {
    try {
      await updateListing(item.id, { status: item.status === 'published' ? 'paused' : 'published' });
      await load(page, false);
    } catch (e) {
      setError(getApiErrorMessage(e));
    }
  };

  const onDeleteListing = async (item: UiListing) => {
    if (!confirm(`¿Eliminar "${item.title}"?`)) return;
    try {
      await deleteListing(item.id);
      const targetPage = items.length === 1 && page > 1 ? page - 1 : page;
      await load(targetPage, false);
    } catch (e) {
      setError(getApiErrorMessage(e));
    }
  };

  return (
    <div className="container profile-page profile-list-page">
      <header className="profile-list-page-heading">
        <Link className="profile-back-link" to="/profile"><IoArrowBackOutline aria-hidden="true" /> Volver a mi perfil</Link>
        <div className="profile-list-page-title-row">
          <div>
            <h1 className="profile-list-page-title">Todas mis publicaciones</h1>
            {!loading && <p className="profile-list-page-subtitle">{total} {total === 1 ? 'publicación' : 'publicaciones'}</p>}
          </div>
          <Link className="btn btn-primary" to="/listing/new">Publicar</Link>
        </div>
      </header>

      {error && <p className="error" role="alert">{error}</p>}
      {loading ? (
        <div className="profile-grid-3">
          {Array.from({ length: 6 }, (_, index) => <ListingSkeleton key={index} />)}
        </div>
      ) : items.length === 0 ? (
        <section className="card panel profile-card">
          <p className="profile-empty">Aún no has publicado inmuebles.</p>
        </section>
      ) : (
        <div className="profile-grid-3" role="list" aria-label="Todas mis publicaciones">
          {items.map((item) => (
            <ProfileListingCard key={item.id} item={item} onToggle={(listing) => void onToggleListing(listing)} onDelete={(listing) => void onDeleteListing(listing)} />
          ))}
        </div>
      )}

      {!loading && page < totalPages && (
        <div className="profile-list-load-more">
          <button className="btn btn-outline" disabled={loadingMore} onClick={() => void load(page + 1, true)}>
            {loadingMore ? 'Cargando...' : 'Cargar más'}
          </button>
        </div>
      )}
    </div>
  );
}
