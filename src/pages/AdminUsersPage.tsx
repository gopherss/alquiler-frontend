import { useEffect, useState } from 'react';
import { fetchAdminUsersPage, updateUserStatus, type AdminUser } from '../lib/admin';
import { getApiErrorMessage } from '../lib/api';

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async (p = 1, append = false) => {
    if (append) setLoadingMore(true); else setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminUsersPage({ page: p, limit: 20 });
      const list = res.items.filter((u) => u.role !== 'admin');
      setUsers((prev) => append ? [...prev, ...list.filter((n) => !prev.some((x) => x.id === n.id))] : list);
      setPage(res.page); setTotalPages(res.total_pages);
    } catch (e) { setError(getApiErrorMessage(e)); }
    finally { setLoading(false); setLoadingMore(false); }
  };

  useEffect(() => { void load(); }, []);

  const toggle = async (u: AdminUser) => {
    setBusy(u.id); setError(null);
    try {
      const next = u.status === 'active' ? 'disabled' : 'active';
      const updated = await updateUserStatus(u.id, next);
      setUsers((prev) => prev.map((x) => x.id === u.id ? updated : x));
    } catch (e) { setError(getApiErrorMessage(e)); }
    finally { setBusy(null); }
  };

  return (
    <div className="container">
      <div className="page-head">
        <h1>Administración de usuarios</h1>
        <p>Activa o deshabilita cuentas de usuario.</p>
      </div>
      <section className="card panel">
        {error && <p className="error" style={{ marginBottom: 12 }}>{error}</p>}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}><span className="spinner" /></div>
        ) : users.length === 0 ? (
          <p className="muted">No hay usuarios.</p>
        ) : (
          <div>
            {users.map((u) => {
              const active = u.status === 'active';
              return (
                <div key={u.id} className="m-user-row">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="m-user-name">{u.name || u.email}</div>
                    <div className="muted" style={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.email}</div>
                    <span className={`m-user-status ${active ? 'active' : 'disabled'}`}>{active ? 'Activo' : 'Deshabilitado'}</span>
                  </div>
                  <button
                    type="button"
                    className={`m-switch ${active ? 'on' : 'off'}`}
                    disabled={busy === u.id}
                    onClick={() => void toggle(u)}
                    aria-label={active ? 'Deshabilitar usuario' : 'Activar usuario'}
                  ><span /></button>
                </div>
              );
            })}
            {page < totalPages && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
                <button className="btn btn-outline" disabled={loadingMore} onClick={() => void load(page + 1, true)}>
                  {loadingMore ? 'Cargando...' : 'Cargar más'}
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
