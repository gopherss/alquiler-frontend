import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IoMailOutline, IoLockClosedOutline, IoEyeOutline, IoEyeOffOutline, IoPersonOutline, IoCardOutline, IoCallOutline, IoLocationOutline, IoPeopleOutline } from 'react-icons/io5';
import { useAuthStore } from '../store/authStore';
import { getApiErrorMessage } from '../lib/api';
import { Switch } from '../components/Switch';
import { fetchContactEmail, getContactEmail, getPrivacySections, getTermsSections, PRIVACY_TITLE, TERMS_TITLE } from '../data/legal';

type Form = { email: string; password: string; first_name: string; paternal_last_name: string; maternal_last_name: string; dni: string; birth_date: string; phone: string; address: string; occupants: string; has_pets: boolean; is_smoker: boolean; };
const initial: Form = { email: '', password: '', first_name: '', paternal_last_name: '', maternal_last_name: '', dni: '', birth_date: '', phone: '', address: '', occupants: '1', has_pets: false, is_smoker: false };

export function RegisterPage() {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);
  const loading = useAuthStore((s) => s.loading);
  const [form, setForm] = useState<Form>(initial);
  const [show, setShow] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [legal, setLegal] = useState<'privacy' | 'terms' | null>(null);
  const [contactEmail, setContactEmail] = useState(getContactEmail());
  useEffect(() => { void fetchContactEmail().then(setContactEmail); }, []);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((p) => ({ ...p, [k]: v }));
  const maxBirth = new Date(new Date().getFullYear() - 18, new Date().getMonth(), new Date().getDate()).toISOString().slice(0,10);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault(); setError(null);
    if (!accepted) { setError('Debes aceptar el Aviso de Privacidad y los Términos y Condiciones.'); return; }
    const occupants = Number(form.occupants);
    if (!Number.isInteger(occupants) || occupants < 1) { setError('Ocupantes inválido.'); return; }
    try {
      await register({ ...form, occupants, email: form.email.trim(), first_name: form.first_name.trim(), paternal_last_name: form.paternal_last_name.trim(), maternal_last_name: form.maternal_last_name.trim(), dni: form.dni.trim(), phone: form.phone.trim(), address: form.address.trim() });
      navigate('/');
    } catch (err) { setError(getApiErrorMessage(err)); }
  };

  return (
    <div className="container auth-wrap" style={{ maxWidth: 760 }}>
      <div className="card auth-card">
        <div className="auth-head"><h1>Crea tu cuenta</h1><p className="muted">Una sola cuenta para alquilar o publicar.</p></div>
        <form className="form-stack" onSubmit={onSubmit}>
          <label className="field"><span className="label">Correo</span><div className="input-wrap"><IoMailOutline className="input-icon" /><input className="input has-icon" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required /></div></label>
          <label className="field"><span className="label">Contraseña (mín. 8)</span><div className="input-wrap"><IoLockClosedOutline className="input-icon" /><input className="input has-icon" style={{ paddingRight: 42 }} type={show ? 'text' : 'password'} value={form.password} onChange={(e) => set('password', e.target.value)} minLength={8} required /><button type="button" className="input-affix-btn" onClick={() => setShow((v) => !v)}>{show ? <IoEyeOffOutline /> : <IoEyeOutline />}</button></div></label>
          <div className="form-row">
            <label className="field"><span className="label">Nombres</span><div className="input-wrap"><IoPersonOutline className="input-icon" /><input className="input has-icon" value={form.first_name} onChange={(e) => set('first_name', e.target.value)} required /></div></label>
            <label className="field"><span className="label">Apellido paterno</span><div className="input-wrap"><IoPersonOutline className="input-icon" /><input className="input has-icon" value={form.paternal_last_name} onChange={(e) => set('paternal_last_name', e.target.value)} required /></div></label>
          </div>
          <label className="field"><span className="label">Apellido materno</span><div className="input-wrap"><IoPersonOutline className="input-icon" /><input className="input has-icon" value={form.maternal_last_name} onChange={(e) => set('maternal_last_name', e.target.value)} required /></div></label>
          <div className="form-row">
            <label className="field"><span className="label">DNI</span><div className="input-wrap"><IoCardOutline className="input-icon" /><input className="input has-icon" value={form.dni} onChange={(e) => set('dni', e.target.value)} maxLength={8} inputMode="numeric" required /></div></label>
            <label className="field"><span className="label">Celular</span><div className="input-wrap"><IoCallOutline className="input-icon" /><input className="input has-icon" value={form.phone} onChange={(e) => set('phone', e.target.value)} maxLength={9} inputMode="numeric" required /></div></label>
          </div>
          <div className="form-row">
            <label className="field"><span className="label">Fecha de nacimiento</span><input className="input" type="date" value={form.birth_date} max={maxBirth} min="1920-01-01" onChange={(e) => set('birth_date', e.target.value)} required /></label>
            <label className="field"><span className="label">Ocupantes</span><div className="input-wrap"><IoPeopleOutline className="input-icon" /><input className="input has-icon" type="number" min={1} max={20} value={form.occupants} onChange={(e) => set('occupants', e.target.value)} required /></div></label>
          </div>
          <label className="field"><span className="label">Dirección</span><div className="input-wrap"><IoLocationOutline className="input-icon" /><input className="input has-icon" value={form.address} onChange={(e) => set('address', e.target.value)} required /></div></label>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}><span>Tengo mascotas</span><Switch value={form.has_pets} label="Tengo mascotas" onChange={(v) => set('has_pets', v)} /></div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}><span>Soy fumador</span><Switch value={form.is_smoker} label="Soy fumador" onChange={(v) => set('is_smoker', v)} /></div>
          </div>

          <label className="check-row" style={{ marginTop: 8 }}>
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
            <span>Acepto el <button type="button" className="link" onClick={() => setLegal('privacy')}>Aviso de Privacidad</button> y los <button type="button" className="link" onClick={() => setLegal('terms')}>Términos y Condiciones</button>.</span>
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" disabled={loading} type="submit">{loading ? 'Creando cuenta...' : 'Crear cuenta'}</button>
        </form>
        <p className="muted" style={{ marginTop: 16, fontSize: 14 }}>¿Ya tienes cuenta? <Link className="link" to="/login">Inicia sesión</Link></p>
      </div>

      {legal && (
        <div className="modal-backdrop" onClick={() => setLegal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>{legal === 'privacy' ? PRIVACY_TITLE : TERMS_TITLE}</h2>
                <p className="muted" style={{ marginTop: 4, fontSize: 14 }}>Contacto: {contactEmail}</p>
              </div>
              <button className="btn btn-ghost" onClick={() => setLegal(null)}>Cerrar</button>
            </div>
            <div className="modal-body" style={{ display: 'grid', gap: 16 }}>
              {(legal === 'privacy' ? getPrivacySections(contactEmail) : getTermsSections(contactEmail)).map((s) => (
                <div key={s.title}><h3 style={{ margin: '0 0 6px', fontSize: 16 }}>{s.title}</h3><p className="muted" style={{ margin: 0, lineHeight: 1.6 }}>{s.body}</p></div>
              ))}
            </div>
            <div className="modal-foot"><span /><button className="btn btn-primary" onClick={() => { setAccepted(true); setLegal(null); }}>Aceptar y cerrar</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
