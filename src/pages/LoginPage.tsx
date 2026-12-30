import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IoMailOutline, IoLockClosedOutline, IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5';
import { useAuthStore } from '../store/authStore';
import { getApiErrorMessage } from '../lib/api';

export function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const loading = useAuthStore((s) => s.loading);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try { await login(email.trim(), password); navigate('/'); }
    catch (err) { setError(getApiErrorMessage(err)); }
  };

  return (
    <div className="container auth-wrap">
      <div className="card auth-card">
        <div className="auth-head">
          <h1>Inicia sesión</h1>
          <p className="muted">Accede para publicar y gestionar tus reservas.</p>
        </div>
        <form className="form-stack" onSubmit={onSubmit}>
          <label className="field">
            <span className="label">Correo</span>
            <div className="input-wrap">
              <IoMailOutline className="input-icon" />
              <input className="input has-icon" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" required />
            </div>
          </label>
          <label className="field">
            <span className="label">Contraseña</span>
            <div className="input-wrap">
              <IoLockClosedOutline className="input-icon" />
              <input className="input has-icon" style={{ paddingRight: 42 }} type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Tu contraseña" required />
              <button type="button" className="input-affix-btn" onClick={() => setShow((v) => !v)} aria-label="Mostrar contraseña">{show ? <IoEyeOffOutline /> : <IoEyeOutline />}</button>
            </div>
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" disabled={loading} type="submit">{loading ? 'Ingresando...' : 'Ingresar'}</button>
        </form>
        <p className="muted" style={{ marginTop: 16, fontSize: 14 }}>¿No tienes cuenta? <Link className="link" to="/register">Regístrate</Link></p>
      </div>
    </div>
  );
}
