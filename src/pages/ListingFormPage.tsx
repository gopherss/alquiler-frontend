import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { IoCheckmarkCircle, IoChevronDown, IoClose, IoEllipseOutline, IoHomeOutline, IoImagesOutline } from 'react-icons/io5';
import { toast } from 'sonner';
import { createListing, fetchListing, resolveImageUrl, updateListing, uploadListingImages, type CreateListingInput } from '../lib/listings';
import { PROPERTY_TYPES } from '../data/propertyTypes';
import { preparePhotos } from '../lib/images';
import { getApiErrorMessage } from '../lib/api';
import { CategoryIcon } from '../components/CategoryIcon';
import { LocationButton } from '../components/LocationSelector';

type Form = {
  operation_type: 'rent' | 'sale'; property_type: string; title: string; description: string; price: string; currency: 'PEN' | 'USD';
  region: string; province: string; district: string; address: string; bedrooms: string; bathrooms: string; area_m2: string;
  amenities: string; status: 'draft' | 'published' | 'paused';
};

function Chip({ label, active, onClick, small = false }: { label: string; active: boolean; onClick: () => void; small?: boolean }) {
  return <button type="button" className={`lf-chip ${active ? 'active' : ''} ${small ? 'small' : ''}`} onClick={onClick}>{label}</button>;
}

function FieldNumber({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return <div className="field"><span className="label">{label}</span><input className="input" inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value)} /></div>;
}

export function ListingFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [form, setForm] = useState<Form>({ operation_type: 'rent', property_type: 'Cuarto', title: '', description: '', price: '', currency: 'PEN', region: '', province: '', district: '', address: '', bedrooms: '1', bathrooms: '1', area_m2: '', amenities: '', status: 'published' });
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [picked, setPicked] = useState<{ file: File; preview: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingItem, setLoadingItem] = useState(editing);
  const [error, setError] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchListing(id).then((item) => {
      setForm({ operation_type: item.operationType, property_type: item.propertyType, title: item.title, description: item.description, price: String(item.price), currency: item.currency, region: item.region, province: item.provincia, district: item.distrito, address: item.address, bedrooms: String(item.bedrooms), bathrooms: String(item.bathrooms), area_m2: item.areaM2 ? String(item.areaM2) : '', amenities: item.amenities.join(', '), status: (item.status as Form['status']) || 'published' });
      setExistingImages(item.images.map(resolveImageUrl));
    }).catch((e) => setError(getApiErrorMessage(e))).finally(() => setLoadingItem(false));
  }, [id]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((p) => ({ ...p, [k]: v }));
  const isLand = form.property_type === 'Terreno';
  const selectedType = PROPERTY_TYPES.find((p) => p.key === form.property_type);
  const totalPhotos = existingImages.length + picked.length;

  const pickProperty = (value: string) => {
    set('property_type', value);
    if (value === 'Terreno') { set('bedrooms', '0'); set('bathrooms', '0'); set('amenities', ''); }
    setPicker(false);
  };

  const onPickFiles = async (pickedFiles: FileList | null) => {
    if (!pickedFiles || pickedFiles.length === 0) return;
    setLoading(true); setError(null);
    const tid = toast.loading('Preparando fotos...');
    try {
      const remaining = Math.max(0, 4 - totalPhotos);
      const prepared = await preparePhotos(Array.from(pickedFiles).slice(0, remaining));
      setPicked((prev) => [...prev, ...prepared].slice(0, remaining));
      toast.success(prepared.length === 1 ? 'Foto lista' : `${prepared.length} fotos listas`, { id: tid });
    } catch (e) { const msg = getApiErrorMessage(e); setError(msg); toast.error(msg, { id: tid }); }
    finally { setLoading(false); }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault(); setError(null);
    const price = Number(form.price);
    if (!form.title.trim() || !form.address.trim() || !form.region || !form.province || !form.district || !Number.isFinite(price) || price <= 0) {
      const msg = 'Completa título, precio, ubicación y dirección.';
      setError(msg); toast.error(msg); return;
    }
    const payload: CreateListingInput = {
      operation_type: form.operation_type, property_type: form.property_type, title: form.title.trim(), description: form.description.trim(),
      price, currency: form.currency, region: form.region, province: form.province, district: form.district, address: form.address.trim(),
      bedrooms: isLand ? 0 : Number(form.bedrooms || 0), bathrooms: isLand ? 0 : Number(form.bathrooms || 0),
      area_m2: form.area_m2 ? Number(form.area_m2) : undefined,
      amenities: isLand ? [] : form.amenities.split(',').map((s) => s.trim()).filter(Boolean),
      status: form.status,
    };
    setLoading(true);
    const tid = toast.loading(editing ? 'Guardando cambios...' : 'Creando publicación...');
    try {
      let listingId = id;
      if (editing && id) { await updateListing(id, payload); listingId = id; }
      else { const created = await createListing(payload); listingId = String(created.id); }
      if (picked.length > 0 && listingId) {
        toast.loading(`Subiendo ${picked.length} foto${picked.length === 1 ? '' : 's'}...`, { id: tid });
        await uploadListingImages(listingId, picked.map((p) => p.file));
      }
      toast.success(editing ? 'Publicación actualizada' : 'Publicación creada', { id: tid });
      navigate(`/listing/${listingId}`);
    } catch (err) { const msg = getApiErrorMessage(err); setError(msg); toast.error(msg, { id: tid }); }
    finally { setLoading(false); }
  };

  if (loadingItem) return <div className="container" style={{ padding: 40, display: 'flex', justifyContent: 'center' }}><span className="spinner" /></div>;

  return (
    <div className="container" style={{ maxWidth: 900 }}>
      <div className="page-head"><h1>{editing ? 'Editar inmueble' : 'Publicar inmueble'}</h1></div>
      <form className="lf-form" onSubmit={onSubmit}>
        <fieldset disabled={loading} style={{ border: 0, padding: 0, margin: 0, display: 'contents' }}>
        <span className="lf-label">Tipo de operación</span>
        <div className="lf-row"><Chip label="Alquilar" active={form.operation_type === 'rent'} onClick={() => set('operation_type', 'rent')} /><Chip label="Vender" active={form.operation_type === 'sale'} onClick={() => set('operation_type', 'sale')} /></div>

        <span className="lf-label">Tipo de inmueble</span>
        <button type="button" className="lf-select" onClick={() => setPicker(true)}>
          <span className="lf-select-icon" style={{ backgroundColor: `${selectedType?.color || '#0F766E'}18` }}>
            <CategoryIcon name={selectedType?.icon || 'home'} size={18} color={selectedType?.color || '#0F766E'} />
          </span>
          <span className={`lf-select-text ${!form.property_type ? 'placeholder' : ''}`}>{form.property_type || 'Seleccionar'}</span>
          <IoChevronDown size={18} color="#6B7280" />
        </button>

        <span className="lf-label">Título</span>
        <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Ej. Depa moderno cerca al parque" />

        <span className="lf-label">Descripción</span>
        <textarea className="input lf-textarea" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Describe el inmueble" />

        <div className="lf-row">
          <div className="field" style={{ flex: 1 }}><span className="lf-label">Precio</span><input className="input" inputMode="numeric" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="1500" /></div>
          <div className="field" style={{ width: 110 }}><span className="lf-label">Moneda</span><div className="lf-row"><Chip label="PEN" active={form.currency === 'PEN'} onClick={() => set('currency', 'PEN')} small /><Chip label="USD" active={form.currency === 'USD'} onClick={() => set('currency', 'USD')} small /></div></div>
        </div>

        <span className="lf-label">Ubicación</span>
        <LocationButton
          value={{ region: form.region, province: form.province, district: form.district }}
          onChange={(v) => setForm((p) => ({ ...p, region: v.region, province: v.province, district: v.district }))}
          placeholder="Seleccionar región, provincia y distrito"
        />

        <span className="lf-label">Dirección / referencia</span>
        <input className="input" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Av. Ejemplo 123" />

        <div className="lf-row">
          {!isLand && <div style={{ flex: 1 }}><FieldNumber label="Dormitorios" value={form.bedrooms} onChange={(v) => set('bedrooms', v)} /></div>}
          {!isLand && <div style={{ flex: 1 }}><FieldNumber label="Baños" value={form.bathrooms} onChange={(v) => set('bathrooms', v)} /></div>}
          <div style={{ flex: 1 }}><FieldNumber label="Área m²" value={form.area_m2} onChange={(v) => set('area_m2', v)} /></div>
        </div>

        {!isLand && <><span className="lf-label">Amenidades (separadas por coma)</span><input className="input" value={form.amenities} onChange={(e) => set('amenities', e.target.value)} placeholder="Amoblado, WiFi, Cochera" /></>}

        <span className="lf-label">Fotos (máx. 4)</span>
        <span className="lf-hint">Máx. 5 MB por foto; las fotos pesadas se comprimen automáticamente.</span>
        <label className={`lf-picker-btn ${totalPhotos >= 4 ? 'disabled' : ''}`}>
          <IoImagesOutline size={20} color="#0F766E" />
          <span>Elegir fotos ({totalPhotos}/4)</span>
          <input type="file" accept="image/*" multiple hidden disabled={totalPhotos >= 4} onChange={(e) => void onPickFiles(e.target.files)} />
        </label>
        {totalPhotos > 0 && (
          <div className="lf-thumbs">
            {existingImages.map((src, i) => <img key={`e-${src}-${i}`} className="lf-thumb" src={src} alt="" />)}
            {picked.map((p, i) => (
              <div key={`p-${i}`} style={{ position: 'relative' }}>
                <img className="lf-thumb" src={p.preview} alt="" />
                <button type="button" className="lf-thumb-remove" onClick={() => setPicked((prev) => prev.filter((_, idx) => idx !== i))} aria-label="Quitar foto"><IoClose size={14} color="#B91C1C" /></button>
              </div>
            ))}
          </div>
        )}

        <span className="lf-label">Estado</span>
        <div className="lf-row">
          <Chip label="Publicar" active={form.status === 'published'} onClick={() => set('status', 'published')} />
          <Chip label="Pausar" active={form.status === 'paused'} onClick={() => set('status', 'paused')} />
          <Chip label="Borrador" active={form.status === 'draft'} onClick={() => set('status', 'draft')} />
        </div>

        {error && <p className="lf-error">{error}</p>}
        <button className="lf-primary-btn" disabled={loading} type="submit">
          {loading && <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />}
          {loading ? (picked.length > 0 ? 'Guardando y subiendo...' : 'Guardando...') : (editing ? 'Guardar cambios' : 'Crear publicación')}
        </button>
        </fieldset>
      </form>

      {picker && (
        <div className="modal-backdrop" onClick={() => setPicker(false)}>
          <div className="modal lf-picker-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="icon-badge"><IoHomeOutline size={18} color="#0F766E" /></span>
                <div><h2>Tipo de inmueble</h2><p className="muted" style={{ margin: '2px 0 0', fontSize: 12 }}>Selecciona una categoría</p></div>
              </div>
              <button type="button" className="icon-close" onClick={() => setPicker(false)} aria-label="Cerrar"><IoClose size={20} color="#6B7280" /></button>
            </div>
            <div className="modal-body" style={{ padding: '6px 16px' }}>
              {PROPERTY_TYPES.map((opt) => {
                const active = form.property_type === opt.key;
                return (
                  <button type="button" key={opt.key} className={`lf-picker-option ${active ? 'active' : ''}`} onClick={() => pickProperty(opt.key)}>
                    <span className="lf-picker-option-icon" style={{ backgroundColor: `${opt.color}18` }}><CategoryIcon name={opt.icon} size={18} color={opt.color} /></span>
                    <span className="lf-picker-option-text">{opt.label}</span>
                    {active ? <IoCheckmarkCircle size={20} color="#0F766E" /> : <IoEllipseOutline size={18} color="#D1D5DB" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
