import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { IoAddCircleOutline, IoLogOutOutline, IoPeopleOutline, IoPersonOutline } from 'react-icons/io5';
import { useAuthStore } from '../store/authStore';

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] || 'U';
  const second = parts[1]?.[0] || parts[0]?.[1] || '';
  return (first + second).toUpperCase();
}

function BrandText({ text, speed = 90 }: { text: string; speed?: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let i = 0;
    setCount(0);
    const id = window.setInterval(() => {
      i += 1;
      setCount(i);
      if (i >= text.length) window.clearInterval(id);
    }, speed);
    return () => window.clearInterval(id);
  }, [text, speed]);
  return (
    <span className="typewriter" aria-label={text}>
      <span className="hb-brand-gradient">{text.slice(0, count)}</span>
      <span className="typewriter-caret" aria-hidden="true" />
    </span>
  );
}

export function AppLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => { if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [menuOpen]);

  const onLogout = async () => { setMenuOpen(false); await logout(); navigate('/'); };
  const go = (to: string) => { setMenuOpen(false); navigate(to); };

  return (
    <div className="app">
      <header className="topbar">
        <div className="container hb-topbar">
          <Link to="/" className="hb-brand-row">
            <span className="hb-brand-icon"><img src="/alquiler.ico" alt="Alquiler Peruano" /></span>
            <span className="hb-brand-text">
              <span className="hb-brand"><BrandText text="Alquiler Peruano" /></span>
              {user && <span className="hb-welcome">Hola, {user.name.split(' ')[0]}</span>}
            </span>
          </Link>

          {user ? (
            <div className="hb-avatar-wrap" ref={wrapRef}>
              <button type="button" className="hb-avatar-btn" onClick={() => setMenuOpen((v) => !v)} aria-label="Menú de usuario">
                {getInitials(user.name)}
              </button>
              {menuOpen && (
                <div className="hb-menu">
                  <button type="button" className="hb-menu-item" onClick={() => go('/profile')}><IoPersonOutline size={16} color="#374151" /> Perfil</button>
                  <button type="button" className="hb-menu-item" onClick={() => go('/listing/new')}><IoAddCircleOutline size={16} color="#374151" /> Publicar</button>
                  {isAdmin && <button type="button" className="hb-menu-item" onClick={() => go('/admin/users')}><IoPeopleOutline size={16} color="#374151" /> Usuarios</button>}
                  <span className="hb-menu-divider" />
                  <button type="button" className="hb-menu-item danger" onClick={() => void onLogout()}><IoLogOutOutline size={16} color="#B91C1C" /> Salir</button>
                </div>
              )}
            </div>
          ) : (
            <button type="button" className="hb-auth-btn" onClick={() => navigate('/login')}>Ingresar</button>
          )}
        </div>
      </header>
      <main className="main"><Outlet /></main>
      <footer className="footer"><div className="container footer-inner"><span>Alquiler Peruano</span><span className="muted">Encuentra tu próximo espacio</span></div></footer>
    </div>
  );
}
