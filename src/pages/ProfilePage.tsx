import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { IoPersonOutline, IoCardOutline, IoCallOutline, IoCalendarOutline, IoLocationOutline, IoPeopleOutline, IoPawOutline, IoCloudOutline, IoLockClosedOutline, IoLogoWhatsapp, IoTrashOutline, IoCreateOutline, IoPauseOutline, IoPlayOutline } from 'react-icons/io5';
import { useAuthStore } from '../store/authStore';
import { fetchMyListingsPage } from '../lib/user';
import { fetchMyBookingsPage, fetchReceivedBookingsPage, updateBookingStatus, type Booking } from '../lib/bookings';
import { fetchAdminUsersPage, updateUserStatus, type AdminUser } from '../lib/admin';
import { deleteListing, updateListing, type UiListing } from '../lib/listings';
import { getApiErrorMessage } from '../lib/api';
import { Switch } from '../components/Switch';

export function ProfilePage() {
  const { user, profile, logout, setContactWhatsapp, updateProfile, changePassword } = useAuthStore();
  const [myListings, setMyListings] = useState<UiListing[]>([]);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [received, setReceived] = useState<Booking[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const isAdmin = user?.role === 'admin';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyBooking, setBusyBooking] = useState<number | null>(null);
  const [busyUser, setBusyUser] = useState<number | null>(null);

  const [showPersonal, setShowPersonal] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [pFirst, setPFirst] = useState(''); const [pPat, setPPat] = useState(''); const [pMat, setPMat] = useState('');
  const [pDni, setPDni] = useState(''); const [pPhone, setPPhone] = useState(''); const [pBirth, setPBirth] = useState(''); const [pAddress, setPAddress] = useState('');
  const [prefOcc, setPrefOcc] = useState('1'); const [prefPets, setPrefPets] = useState(false); const [prefSmoke, setPrefSmoke] = useState(false);
  const [curPass, setCurPass] = useState(''); const [newPass, setNewPass] = useState(''); const [confPass, setConfPass] = useState('');

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const [l, b, r] = await Promise.all([fetchMyListingsPage({ limit: 50 }), fetchMyBookingsPage({ limit: 50 }), fetchReceivedBookingsPage({ limit: 50 })]);
      setMyListings(l.items); setMyBookings(b.items); setReceived(r.items);
      if (user?.role === 'admin') {
        try { const a = await fetchAdminUsersPage({ limit: 50 }); setAdminUsers(a.items.filter((u) => u.role !== 'admin')); } catch { /* ignore */ }
      }
    } catch (e) { setError(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, [user?.role]);

  if (!user || !profile) return <div className="container" style={{ padding: 40 }}>Cargando...</div>;
  const fullName = `${profile.first_name} ${profile.paternal_last_name} ${profile.maternal_last_name}`.trim();
  const maxBirth = (() => { const n = new Date(); return `${n.getFullYear() - 18}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; })();

  const openPersonal = () => { setPFirst(profile.first_name); setPPat(profile.paternal_last_name); setPMat(profile.maternal_last_name); setPDni(profile.dni); setPPhone(profile.phone); setPBirth(profile.birth_date); setPAddress(profile.address); setMsg(null); setShowPersonal(true); };
  const openPrefs = () => { setPrefOcc(String(profile.occupants || 1)); setPrefPets(Boolean(profile.has_pets)); setPrefSmoke(Boolean(profile.is_smoker)); setMsg(null); setShowPrefs(true); };

  const savePersonal = async () => {
    if ([pFirst, pPat, pMat].some((v) => v.trim().length < 2)) return setMsg('Nombres y apellidos deben tener al menos 2 caracteres.');
    if (!/^\d{8}$/.test(pDni.trim())) return setMsg('El DNI debe tener 8 dígitos.');
    if (!/^\d{9}$/.test(pPhone.trim())) return setMsg('El celular debe tener 9 dígitos.');
    if (pAddress.trim().length < 5) return setMsg('La dirección debe tener al menos 5 caracteres.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(pBirth)) return setMsg('Selecciona tu fecha de nacimiento.');
    setSavingPersonal(true); setMsg(null);
    try { await updateProfile({ first_name: pFirst.trim(), paternal_last_name: pPat.trim(), maternal_last_name: pMat.trim(), dni: pDni.trim(), phone: pPhone.trim(), birth_date: pBirth, address: pAddress.trim() }); setShowPersonal(false); }
    catch (e) { setMsg(getApiErrorMessage(e)); } finally { setSavingPersonal(false); }
  };
  const savePrefs = async () => {
    const occupants = Number(prefOcc);
    if (!Number.isInteger(occupants) || occupants < 1 || occupants > 20) return setMsg('Ocupantes debe estar entre 1 y 20.');
    setSavingPrefs(true); setMsg(null);
    try { await updateProfile({ occupants, has_pets: prefPets, is_smoker: prefSmoke }); setShowPrefs(false); }
    catch (e) { setMsg(getApiErrorMessage(e)); } finally { setSavingPrefs(false); }
  };
  const submitPassword = async () => {
    if (newPass.length < 8) return setMsg('La nueva contraseña debe tener al menos 8 caracteres.');
    if (newPass !== confPass) return setMsg('Las contraseñas no coinciden.');
    setSavingPassword(true); setMsg(null);
    try { await changePassword(curPass, newPass); await logout(); window.location.href = '/login'; }
    catch (e) { setMsg(getApiErrorMessage(e)); } finally { setSavingPassword(false); }
  };

  const onBooking = async (id: number, status: Booking['status']) => {
    setBusyBooking(id);
    try { await updateBookingStatus(id, status); await load(); }
    catch (e) { alert(getApiErrorMessage(e)); } finally { setBusyBooking(null); }
  };
  const onToggleListing = async (item: UiListing) => {
    try { await updateListing(item.id, { status: item.status === 'published' ? 'paused' : 'published' }); await load(); }
    catch (e) { alert(getApiErrorMessage(e)); }
  };
  const onDeleteListing = async (item: UiListing) => {
    if (!confirm(`¿Eliminar "${item.title}"?`)) return;
    try { await deleteListing(item.id); await load(); } catch (e) { alert(getApiErrorMessage(e)); }
  };
  const onToggleUser = async (u: AdminUser) => {
    setBusyUser(u.id);
    try { const updated = await updateUserStatus(u.id, u.status === 'active' ? 'disabled' : 'active'); setAdminUsers((prev) => prev.map((x) => x.id === u.id ? updated : x)); }
    catch (e) { alert(getApiErrorMessage(e)); } finally { setBusyUser(null); }
  };

  const statusChip = (s: string) => <span className={`chip ${s === 'approved' ? 'chip-green' : s === 'pending' ? 'chip-amber' : 'chip-red'}`}>{({pending:'Pendiente',approved:'Aprobada',rejected:'Rechazada',cancelled:'Cancelada'} as Record<string,string>)[s] || s}</span>;

  return (
    <div className="container" style={{ display: 'grid', gap: 20 }}>
      {error && <p className="error">{error}</p>}

      <section className="card panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', marginBottom: 12 }}><h2 style={{ margin: 0, fontSize: 20 }}>Datos personales</h2><button className="btn btn-ghost" onClick={openPersonal}>Editar</button></div>
        <div className="dp-top-grid">
          <Info icon={<IoPersonOutline />} label="Nombre" value={fullName} />
          <Info icon={<IoCardOutline />} label="DNI" value={profile.dni} />
          <Info icon={<IoCallOutline />} label="Celular" value={profile.phone} />
          <Info icon={<IoCalendarOutline />} label="Nacimiento" value={profile.birth_date} />
        </div>
        <div className="dp-bottom-grid">
          <Info icon={<IoLocationOutline />} label="Dirección" value={profile.address} />
          <div className="dp-bottom-actions">
            <div className="dp-wa">
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ color: '#059669' }}><IoLogoWhatsapp /></span>
                <span style={{ fontWeight: 600, fontSize: 12, whiteSpace: 'nowrap' }}>Contacto por WhatsApp</span>
                <Switch value={profile.contact_whatsapp !== false} label="Contacto por WhatsApp" onChange={async (v) => { try { await setContactWhatsapp(v); } catch (err) { alert(getApiErrorMessage(err)); } }} />
              </div>
              <div className="muted" style={{ fontSize: 10, marginTop: 2 }}>Muestra el botón de WhatsApp en tus publicaciones</div>
            </div>
            <button className="btn btn-outline dp-pass-btn" onClick={() => { setMsg(null); setShowPassword(true); }}><IoLockClosedOutline /> Cambiar contraseña</button>
          </div>
        </div>
      </section>

      <section className="card panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', marginBottom: 12 }}><h2 style={{ margin: 0, fontSize: 20 }}>Preferencias de búsqueda</h2><button className="btn btn-ghost" onClick={openPrefs}>Editar</button></div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 10 }}>
          <Info icon={<IoPeopleOutline />} label="Ocupantes" value={String(profile.occupants)} />
          <Info icon={<IoPawOutline />} label="Mascotas" value={profile.has_pets ? 'Sí' : 'No'} />
          <Info icon={<IoCloudOutline />} label="Fumador" value={profile.is_smoker ? 'Sí' : 'No'} />
        </div>
      </section>



      <section className="card panel">
        <h2 style={{ margin: '0 0 12px', fontSize: 20 }}>Mis publicaciones</h2>
        {loading ? <span className="spinner" /> : myListings.length === 0 ? <p className="muted">Aún no has publicado inmuebles.</p> : (
          <div className="profile-grid-3">
            {myListings.map((item) => (
              <div key={item.id} className="card listing-card">
                <Link to={`/listing/${item.id}`}><img className="listing-card-img" src={item.image} alt={item.title} loading="lazy" /></Link>
                <div className="listing-card-body">
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><span className="chip">{item.operationType === 'rent' ? 'Alquiler' : 'Venta'}</span><span className={`chip ${item.status === 'published' ? 'chip-green' : 'chip-amber'}`}>{item.status}</span></div>
                  <div className="listing-title">{item.title}</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                    <Link className="btn btn-outline" to={`/listing/${item.id}/edit`}><IoCreateOutline /> Editar</Link>
                    <button className="btn btn-outline" onClick={() => void onToggleListing(item)}>{item.status === 'published' ? <><IoPauseOutline /> Pausar</> : <><IoPlayOutline /> Publicar</>}</button>
                    <button className="btn btn-danger" onClick={() => void onDeleteListing(item)}><IoTrashOutline /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card panel">
        <h2 style={{ margin: '0 0 12px', fontSize: 20 }}>Mis reservas</h2>
        {loading ? <span className="spinner" /> : myBookings.length === 0 ? <p className="muted">No has hecho reservas.</p> : (
          <div className="profile-grid-3">
            {myBookings.map((b) => (
              <div key={b.id} className="card" style={{ padding: 14, borderRadius: 12, boxShadow: 'none' }}>
                <div className="bk-head"><strong className="bk-title">{b.listing_title || `Publicación #${b.listing_id}`}</strong>{statusChip(b.status)}</div>
                <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{b.start_date} al {b.end_date}</div>
                <div className="bk-actions">
                  {b.status === 'approved' && (b.owner_phone || b.owner_whatsapp_url) && (
                    <>
                      {b.owner_phone && <a className="bk-btn btn btn-outline" href={`tel:${b.owner_phone}`}><IoCallOutline /> Llamar</a>}
                      {b.owner_whatsapp_url && <a className="bk-btn btn btn-primary" href={b.owner_whatsapp_url} target="_blank" rel="noreferrer"><IoLogoWhatsapp /> WhatsApp</a>}
                      <button className="bk-btn btn btn-danger" disabled={busyBooking === b.id} onClick={() => void onBooking(b.id, 'cancelled')}>Cancelar</button>
                    </>
                  )}
                  {b.status === 'pending' && <button className="bk-btn btn btn-danger" disabled={busyBooking === b.id} onClick={() => void onBooking(b.id, 'cancelled')}>{busyBooking === b.id ? '...' : 'Cancelar'}</button>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card panel">
        <h2 style={{ margin: '0 0 12px', fontSize: 20 }}>Reservas recibidas</h2>
        {loading ? <span className="spinner" /> : received.length === 0 ? <p className="muted">No has recibido reservas.</p> : (
          <div className="profile-grid-3">
            {received.map((b) => (
              <div key={b.id} className="card" style={{ padding: 14, borderRadius: 12, boxShadow: 'none' }}>
                <div className="bk-head"><strong className="bk-title">{b.listing_title || `Publicación #${b.listing_id}`}</strong>{statusChip(b.status)}</div>
                <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{b.renter_name || 'Usuario'} · {b.start_date} al {b.end_date}</div>
                <div className="bk-actions">
                  {b.status === 'pending' && <><button className="bk-btn btn btn-primary" disabled={busyBooking === b.id} onClick={() => void onBooking(b.id, 'approved')}>Aprobar</button><button className="bk-btn btn btn-danger" disabled={busyBooking === b.id} onClick={() => void onBooking(b.id, 'rejected')}>Rechazar</button></>}
                  {b.status === 'approved' && <><button className="bk-btn btn btn-danger" disabled={busyBooking === b.id} onClick={() => void onBooking(b.id, 'cancelled')}>Cancelar</button>{b.renter_phone && <a className="bk-btn btn btn-outline" href={`tel:${b.renter_phone}`}><IoCallOutline /> Llamar</a>}{b.renter_phone && <a className="bk-btn btn btn-primary" href={`https://wa.me/51${b.renter_phone}`} target="_blank" rel="noreferrer"><IoLogoWhatsapp /> WhatsApp</a>}</>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {isAdmin && (
        <section className="card panel">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Administración de usuarios</h2>
            <Link to="/admin/users" className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 13 }}>Abrir panel</Link>
          </div>
          {adminUsers.length === 0 ? <p className="muted">No hay usuarios.</p> : (
            <div className="grid" style={{ gap: 10 }}>
              {adminUsers.map((u) => (
                <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f3f4f6', flexWrap: 'wrap' }}>
                  <div><div style={{ fontWeight: 700 }}>{u.name || u.email}</div><div className="muted" style={{ fontSize: 13 }}>{u.email}</div></div>
                  <Switch value={u.status === 'active'} disabled={busyUser === u.id} label={u.status === 'active' ? 'Deshabilitar usuario' : 'Activar usuario'} onChange={() => void onToggleUser(u)} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {showPersonal && (
        <Modal title="Datos personales" onClose={() => setShowPersonal(false)}>
          <div className="form-stack">
            <div className="form-row"><Field label="Nombres"><input className="input" value={pFirst} onChange={(e) => setPFirst(e.target.value)} /></Field><Field label="Apellido paterno"><input className="input" value={pPat} onChange={(e) => setPPat(e.target.value)} /></Field></div>
            <Field label="Apellido materno"><input className="input" value={pMat} onChange={(e) => setPMat(e.target.value)} /></Field>
            <div className="form-row"><Field label="DNI"><input className="input" value={pDni} onChange={(e) => setPDni(e.target.value)} maxLength={8} /></Field><Field label="Celular"><input className="input" value={pPhone} onChange={(e) => setPPhone(e.target.value)} maxLength={9} /></Field></div>
            <div className="form-row"><Field label="Fecha de nacimiento"><input className="input" type="date" value={pBirth} max={maxBirth} min="1920-01-01" onChange={(e) => setPBirth(e.target.value)} /></Field><Field label="Dirección"><input className="input" value={pAddress} onChange={(e) => setPAddress(e.target.value)} /></Field></div>
            {msg && <p className="error">{msg}</p>}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}><button className="btn btn-ghost" onClick={() => setShowPersonal(false)}>Cancelar</button><button className="btn btn-primary" disabled={savingPersonal} onClick={() => void savePersonal()}>{savingPersonal ? 'Guardando...' : 'Guardar'}</button></div>
          </div>
        </Modal>
      )}

      {showPrefs && (
        <Modal title="Preferencias de búsqueda" onClose={() => setShowPrefs(false)}>
          <div className="form-stack">
            <Field label="Ocupantes"><input className="input" type="number" min={1} max={20} value={prefOcc} onChange={(e) => setPrefOcc(e.target.value)} /></Field>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}><span>Tengo mascotas</span><Switch value={prefPets} label="Tengo mascotas" onChange={setPrefPets} /></div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}><span>Soy fumador</span><Switch value={prefSmoke} label="Soy fumador" onChange={setPrefSmoke} /></div>
            {msg && <p className="error">{msg}</p>}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}><button className="btn btn-ghost" onClick={() => setShowPrefs(false)}>Cancelar</button><button className="btn btn-primary" disabled={savingPrefs} onClick={() => void savePrefs()}>{savingPrefs ? 'Guardando...' : 'Guardar'}</button></div>
          </div>
        </Modal>
      )}

      {showPassword && (
        <Modal title="Cambiar contraseña" onClose={() => setShowPassword(false)}>
          <div className="form-stack">
            <Field label="Contraseña actual"><input className="input" type="password" value={curPass} onChange={(e) => setCurPass(e.target.value)} /></Field>
            <Field label="Nueva contraseña"><input className="input" type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} /></Field>
            <Field label="Confirmar nueva contraseña"><input className="input" type="password" value={confPass} onChange={(e) => setConfPass(e.target.value)} /></Field>
            {msg && <p className="error">{msg}</p>}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}><button className="btn btn-ghost" onClick={() => setShowPassword(false)}>Cancelar</button><button className="btn btn-primary" disabled={savingPassword} onClick={() => void submitPassword()}>{savingPassword ? 'Guardando...' : 'Guardar'}</button></div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}><span style={{ color: '#6b7280', marginTop: 2 }}>{icon}</span><div><div className="muted" style={{ fontSize: 12 }}>{label}</div><div className="dp-info-val" style={{ fontWeight: 600 }} title={value}>{value || '-'}</div></div></div>;
}
function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="field"><span className="label">{label}</span>{children}</label>; }
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head"><h2>{title}</h2><button className="btn btn-ghost" onClick={onClose}>Cerrar</button></div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
