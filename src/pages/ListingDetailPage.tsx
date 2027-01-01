import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { IoBedOutline, IoWaterOutline, IoLocationOutline, IoCallOutline, IoLogoWhatsapp, IoCalendarOutline, IoHomeOutline, IoExpandOutline, IoArrowBackOutline } from 'react-icons/io5';
import { ImageLightbox } from '../components/ImageLightbox';
import { fetchListing, type UiListing } from '../lib/listings';
import { createBooking } from '../lib/bookings';
import { useAuthStore } from '../store/authStore';
import { getApiErrorMessage } from '../lib/api';

export function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const [item, setItem] = useState<UiListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [photo, setPhoto] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [note, setNote] = useState('');
  const [bookingMsg, setBookingMsg] = useState<string | null>(null);
  const [bookingErr, setBookingErr] = useState<string | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const goBack = () => { if (location.key === 'default') navigate('/'); else navigate(-1); };
  const backButton = <button type="button" className="detail-back-btn" onClick={goBack}><IoArrowBackOutline aria-hidden="true" /><span>Volver</span></button>;

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchListing(id).then(setItem).catch((e) => setError(getApiErrorMessage(e))).finally(() => setLoading(false));
  }, [id]);

  const onBook = async () => {
    if (!item) return;
    setBookingErr(null); setBookingMsg(null);
    if (!startDate || !endDate) { setBookingErr('Selecciona fechas de inicio y fin.'); return; }
    setBookingLoading(true);
    try {
      await createBooking({ listing_id: Number(item.id), start_date: startDate, end_date: endDate, note: note.trim() || undefined });
      setBookingMsg('Reserva enviada. El propietario debe aprobarla.'); setStartDate(''); setEndDate(''); setNote('');
    } catch (e) { setBookingErr(getApiErrorMessage(e)); }
    finally { setBookingLoading(false); }
  };

  if (loading) return <div className="container"><div className="detail-back-row">{backButton}</div><div style={{ padding: 40, display: 'flex', justifyContent: 'center' }}><span className="spinner" /></div></div>;
  if (error || !item) return <div className="container"><div className="detail-back-row">{backButton}</div><p className="error">{error || 'Publicación no encontrada.'}</p></div>;

  const isSale = item.operationType === 'sale';
  const isOwner = user && item.ownerId === user.id;
  const contactPhone = item.ownerPhone;
  const wa = item.whatsappUrl || (contactPhone ? `https://wa.me/51${contactPhone}` : undefined);

  return (
    <div className="container">
      <div className="detail-back-row">{backButton}</div>
      <div className="detail">
        <div>
          <div className="gallery-main-wrap">
            <img className="gallery-main" src={item.images[photo] || item.image} alt={item.title} onClick={() => setLightbox(true)} />
            <span className="gallery-zoom-hint"><IoExpandOutline size={16} /> Ampliar</span>
          </div>
          {item.images.length > 1 && (
            <div className="gallery-thumbs">
              {item.images.map((img, i) => (
                <img key={img + i} src={img} alt="" className={`gallery-thumb ${i === photo ? 'active' : ''}`} onClick={() => setPhoto(i)} />
              ))}
            </div>
          )}
        </div>
        <div className="card panel">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="chip">{isSale ? 'Venta' : 'Alquiler'}</span>
            <span className="chip">{item.propertyType}</span>
            {item.status !== 'published' && <span className="chip chip-amber">{item.status}</span>}
          </div>
          <h1 style={{ marginTop: 12 }}>{item.title}</h1>
          <div className="listing-loc"><IoLocationOutline /> {item.address}, {item.distrito}, {item.provincia}, {item.region}</div>
          <div className="price-lg">{item.currency === 'USD' ? 'USD ' : 'S/ '}{item.price.toLocaleString('es-PE')}{!isSale ? <span style={{ fontSize: 15, color: '#6b7280', fontWeight: 600 }}> / mes</span> : null}</div>
          <div className="detail-meta">
            {item.propertyType !== 'Terreno' && <><span><IoBedOutline /> {item.bedrooms} dormitorios</span><span><IoWaterOutline /> {item.bathrooms} baños</span></>}
            {item.areaM2 ? <span><IoHomeOutline /> {item.areaM2} m²</span> : null}
          </div>
          <div className="section-box">
            <h3>Descripción</h3>
            <p className="muted" style={{ margin: 0, lineHeight: 1.7 }}>{item.description || 'Sin descripción.'}</p>
          </div>
          {item.amenities.length > 0 && (
            <div className="section-box">
              <h3>Comodidades</h3>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{item.amenities.map((a) => <span key={a} className="chip">{a}</span>)}</div>
            </div>
          )}

          {isOwner && <div className="section-box"><Link className="btn btn-outline" to={`/listing/${item.id}/edit`}>Editar publicación</Link></div>}

          {!isOwner && isSale && (
            <div className="section-box">
              <h3>Contacto del vendedor</h3>
              {!user ? (
                <button className="btn btn-primary" onClick={() => navigate('/login')}>Me interesa</button>
              ) : (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {contactPhone && <a className="btn btn-outline" href={`tel:${contactPhone}`}><IoCallOutline /> Llamar</a>}
                  {wa && <a className="btn btn-primary" href={wa} target="_blank" rel="noreferrer"><IoLogoWhatsapp /> WhatsApp</a>}
                  {!contactPhone && !wa && <p className="muted" style={{ margin: 0 }}>El vendedor no ha dejado contacto disponible.</p>}
                </div>
              )}
            </div>
          )}

          {!isOwner && !isSale && (
            <div className="section-box">
              <h3><IoCalendarOutline style={{ verticalAlign: 'middle' }} /> Reservar</h3>
              {!user ? (
                <p className="muted" style={{ margin: 0 }}>Inicia sesión para solicitar una reserva. <Link className="link" to="/login">Ingresar</Link></p>
              ) : (
                <div className="form-stack">
                  <div className="form-row">
                    <label className="field"><span className="label">Inicio</span><input className="input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></label>
                    <label className="field"><span className="label">Fin</span><input className="input" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></label>
                  </div>
                  <label className="field"><span className="label">Nota (opcional)</span><textarea className="input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></label>
                  {bookingErr && <p className="error">{bookingErr}</p>}
                  {bookingMsg && <p style={{ color: '#047857', fontSize: 14 }}>{bookingMsg}</p>}
                  <button className="btn btn-primary" disabled={bookingLoading} onClick={onBook}>{bookingLoading ? 'Enviando...' : 'Solicitar reserva'}</button>
                  <p className="muted" style={{ margin: 0, fontSize: 13 }}>El contacto del propietario se mostrará en “Mis reservas” cuando la reserva sea aprobada.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      {lightbox && (
        <ImageLightbox
          key={photo}
          images={item.images.length > 0 ? item.images : [item.image]}
          index={photo}
          onChange={setPhoto}
          onClose={() => setLightbox(false)}
        />
      )}
    </div>
  );
}
