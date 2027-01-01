import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { IoPersonOutline, IoCardOutline, IoCallOutline, IoCalendarOutline, IoLocationOutline, IoPeopleOutline, IoPawOutline, IoCloudOutline, IoLockClosedOutline, IoLogoWhatsapp, IoChevronBack, IoChevronForward, IoArrowBackOutline } from 'react-icons/io5';
import { useAuthStore } from '../store/authStore';
import { fetchMyListingsPage } from '../lib/user';
import { fetchMyBookingsPage, fetchReceivedBookingsPage, updateBookingStatus, type Booking } from '../lib/bookings';
import { deleteListing, updateListing, type UiListing } from '../lib/listings';
import { getApiErrorMessage } from '../lib/api';
import { Switch } from '../components/Switch';
import { ProfileListingCard } from '../components/ProfileListingCard';

export function ProfilePage() {
  const { user, profile, logout, setContactWhatsapp, updateProfile, changePassword } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [myListings, setMyListings] = useState<UiListing[]>([]);
  const listingsCarouselRef = useRef<HTMLDivElement>(null);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [received, setReceived] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyBooking, setBusyBooking] = useState<number | null>(null);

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
    } catch (e) { setError(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, [user?.id]);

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
  const goBack = () => { if (location.key === 'default') navigate('/'); else navigate(-1); };
  const scrollListings = (direction: -1 | 1) => {
    const carousel = listingsCarouselRef.current;
    if (!carousel) return;
    const card = carousel.querySelector<HTMLElement>('.listing-card');
    carousel.scrollBy({ left: direction * ((card?.getBoundingClientRect().width ?? carousel.clientWidth) + 16), behavior: 'smooth' });
  };
  const statusChip = (s: string) => <span className={`chip ${s === 'approved' ? 'chip-green' : s === 'pending' ? 'chip-amber' : 'chip-red'}`}>{({pending:'Pendiente',approved:'Aprobada',rejected:'Rechazada',cancelled:'Cancelada'} as Record<string,string>)[s] || s}</span>;

  return (
    <div className="container profile-page">
      <div className="profile-back-row">
        <button type="button" className="detail-back-btn" onClick={goBack}><IoArrowBackOutline aria-hidden="true" /><span>Volver</span></button>
      </div>
      {error && <p className="error">{error}</p>}

      <section className="card panel profile-card">
        <div className="profile-card-heading"><h2 className="profile-card-title">Datos personales</h2><button className="btn btn-ghost" onClick={openPersonal}>Editar</button></div>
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
              <div className="dp-wa-toggle">
                <span className="dp-wa-icon"><IoLogoWhatsapp /></span>
                <span className="dp-wa-label">Contacto por WhatsApp</span>
                <Switch value={profile.contact_whatsapp !== false} label="Contacto por WhatsApp" onChange={async (v) => { try { await setContactWhatsapp(v); } catch (err) { alert(getApiErrorMessage(err)); } }} />
              </div>
              <div className="muted dp-wa-help">Muestra el botón de WhatsApp en tus publicaciones</div>
            </div>
            <button className="btn btn-outline dp-pass-btn" onClick={() => { setMsg(null); setShowPassword(true); }}><IoLockClosedOutline /> Cambiar contraseña</button>
          </div>
        </div>
      </section>

      <section className="card panel profile-card">
        <div className="profile-card-heading"><h2 className="profile-card-title">Preferencias de búsqueda</h2><button className="btn btn-ghost" onClick={openPrefs}>Editar</button></div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 10 }}>
          <Info icon={<IoPeopleOutline />} label="Ocupantes" value={String(profile.occupants)} />
          <Info icon={<IoPawOutline />} label="Mascotas" value={profile.has_pets ? 'Sí' : 'No'} />
          <Info icon={<IoCloudOutline />} label="Fumador" value={profile.is_smoker ? 'Sí' : 'No'} />
        </div>
      </section>



      <section className="card panel profile-card">
        <div className="profile-card-heading profile-listings-heading">
          <div className="profile-listings-title">
            <h2 className="profile-card-title">Mis publicaciones</h2>
            {!loading && myListings.length > 0 && <span className="profile-listing-count">{myListings.length} {myListings.length === 1 ? 'publicación' : 'publicaciones'}</span>}
          </div>
          {!loading && myListings.length > 0 && (
            <div className="profile-listing-actions">
              {myListings.length > 1 && (
                <div className="profile-carousel-controls">
                  <button type="button" className="profile-carousel-button" aria-label="Publicaciones anteriores" onClick={() => scrollListings(-1)}><IoChevronBack /></button>
                  <button type="button" className="profile-carousel-button" aria-label="Más publicaciones" onClick={() => scrollListings(1)}><IoChevronForward /></button>
                </div>
              )}
              {myListings.length > 3 && <Link to="/profile/listings" className="profile-view-all">Ver todo</Link>}
            </div>
          )}
        </div>
        {loading ? <span className="spinner" /> : myListings.length === 0 ? <p className="profile-empty">Aún no has publicado inmuebles.</p> : (
          <div ref={listingsCarouselRef} className="profile-listings-carousel" role="list" aria-label="Mis publicaciones" tabIndex={0}>
            {myListings.map((item) => (
              <ProfileListingCard key={item.id} item={item} onToggle={(listing) => void onToggleListing(listing)} onDelete={(listing) => void onDeleteListing(listing)} />
            ))}
          </div>
        )}
      </section>

      <section className="card panel profile-card">
        <h2 className="profile-card-title">Mis reservas</h2>
        {loading ? <span className="spinner" /> : myBookings.length === 0 ? <p className="profile-empty">No has hecho reservas.</p> : (
          <div className="profile-grid-3">
            {myBookings.map((b) => (
              <div key={b.id} className="card profile-record-card">
                <div className="bk-head"><strong className="bk-title">{b.listing_title || `Publicación #${b.listing_id}`}</strong>{statusChip(b.status)}</div>
                <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{b.start_date} al {b.end_date}</div>
                <Link className="bk-view-listing" to={`/listing/${b.listing_id}`}>Ver publicación</Link>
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

      <section className="card panel profile-card">
        <h2 className="profile-card-title">Reservas recibidas</h2>
        {loading ? <span className="spinner" /> : received.length === 0 ? <p className="profile-empty">No has recibido reservas.</p> : (
          <div className="profile-grid-3">
            {received.map((b) => (
              <div key={b.id} className="card profile-record-card">
                <div className="bk-head"><strong className="bk-title">{b.listing_title || `Publicación #${b.listing_id}`}</strong>{statusChip(b.status)}</div>
                <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{b.renter_name || 'Usuario'} · {b.start_date} al {b.end_date}</div>
                <Link className="bk-view-listing" to={`/listing/${b.listing_id}`}>Ver publicación</Link>
                <div className="bk-actions">
                  {b.status === 'pending' && <><button className="bk-btn btn btn-primary" disabled={busyBooking === b.id} onClick={() => void onBooking(b.id, 'approved')}>Aprobar</button><button className="bk-btn btn btn-danger" disabled={busyBooking === b.id} onClick={() => void onBooking(b.id, 'rejected')}>Rechazar</button></>}
                  {b.status === 'approved' && <><button className="bk-btn btn btn-danger" disabled={busyBooking === b.id} onClick={() => void onBooking(b.id, 'cancelled')}>Cancelar</button>{b.renter_phone && <a className="bk-btn btn btn-outline" href={`tel:${b.renter_phone}`}><IoCallOutline /> Llamar</a>}{b.renter_phone && <a className="bk-btn btn btn-primary" href={`https://wa.me/51${b.renter_phone}`} target="_blank" rel="noreferrer"><IoLogoWhatsapp /> WhatsApp</a>}</>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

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
  return <div className="dp-info-card"><span className="dp-info-icon">{icon}</span><div className="dp-info-content"><div className="dp-info-label">{label}</div><div className="dp-info-val" title={value}>{value || '-'}</div></div></div>;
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
