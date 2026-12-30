import { useMemo, useState } from 'react';
import { IoBusinessOutline, IoCheckmarkCircle, IoChevronDown, IoChevronForward, IoChevronUp, IoClose, IoEllipseOutline, IoLocation, IoMapOutline, IoNavigateOutline } from 'react-icons/io5';
import { LOCATIONS } from '../data/locations';

export type LocationValue = { region: string; province: string; district: string };
type Level = 'region' | 'province' | 'district';

export function getRegions() { return LOCATIONS.map((l) => l.region); }
export function getProvinces(region: string) { return LOCATIONS.find((l) => l.region === region)?.provincias.map((p) => p.nombre) ?? []; }
export function getDistricts(region: string, province: string) { return LOCATIONS.find((l) => l.region === region)?.provincias.find((p) => p.nombre === province)?.distritos ?? []; }
export function locationSummary(v: LocationValue, empty = 'Todas las ubicaciones') {
  const parts = [v.region, v.province, v.district].filter(Boolean);
  return parts.length ? parts.join(', ') : empty;
}

const META: Record<Level, { label: string; placeholder: string; color: string; bg: string; icon: React.ReactNode }> = {
  region: { label: 'Región', placeholder: 'Seleccionar región', color: '#2563EB', bg: '#EFF6FF', icon: <IoMapOutline size={18} color="#2563EB" /> },
  province: { label: 'Provincia', placeholder: 'Seleccionar provincia', color: '#7C3AED', bg: '#F5F3FF', icon: <IoBusinessOutline size={18} color="#7C3AED" /> },
  district: { label: 'Distrito', placeholder: 'Seleccionar distrito', color: '#0F766E', bg: '#F0FDFA', icon: <IoNavigateOutline size={18} color="#0F766E" /> },
};

export function LocationFields({ value, onChange }: { value: LocationValue; onChange: (next: LocationValue) => void }) {
  const [open, setOpen] = useState<Level | null>(null);
  const options = useMemo(() => {
    if (open === 'region') return getRegions();
    if (open === 'province') return getProvinces(value.region);
    if (open === 'district') return getDistricts(value.region, value.province);
    return [];
  }, [open, value.region, value.province]);
  const current = (l: Level) => (l === 'region' ? value.region : l === 'province' ? value.province : value.district);

  const pick = (opt: string) => {
    if (open === 'region') onChange({ region: opt, province: '', district: '' });
    if (open === 'province') onChange({ ...value, province: opt, district: '' });
    if (open === 'district') onChange({ ...value, district: opt });
    setOpen(null);
  };

  return (
    <div>
      {(['region', 'province', 'district'] as Level[]).map((l) => {
        const meta = META[l];
        const val = current(l);
        const disabled = (l === 'province' && !value.region) || (l === 'district' && !value.province);
        const isOpen = open === l;
        return (
          <div key={l}>
            <div
              className={`loc-select ${disabled ? 'disabled' : ''} ${val ? 'active' : ''} ${isOpen ? 'open' : ''}`}
              onClick={() => !disabled && setOpen(isOpen ? null : l)}
            >
              <span className="loc-select-icon" style={{ backgroundColor: meta.bg }}>{meta.icon}</span>
              <span className="loc-select-body">
                <span className="loc-select-label">{meta.label}</span>
                <span className={`loc-select-value ${!val ? 'placeholder' : ''}`}>{val || meta.placeholder}</span>
              </span>
              {isOpen ? <IoChevronUp size={18} color="#0F766E" /> : val ? <IoCheckmarkCircle size={18} color="#0F766E" /> : <IoChevronForward size={18} color="#9CA3AF" />}
            </div>
            {isOpen && (
              <div className="loc-options">
                {options.length === 0 ? (
                  <div className="loc-empty">Selecciona una opción anterior primero</div>
                ) : options.map((opt) => (
                  <button type="button" key={opt} className={`loc-option ${val === opt ? 'active' : ''}`} onClick={() => pick(opt)}>
                    <span>{opt}</span>
                    {val === opt ? <IoCheckmarkCircle size={20} color="#0F766E" /> : <IoEllipseOutline size={18} color="#D1D5DB" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function LocationButton({ value, onChange, placeholder = 'Seleccionar ubicación' }: { value: LocationValue; onChange: (next: LocationValue) => void; placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const has = !!value.region;
  return (
    <>
      <button type="button" className={`filter-field ${has ? 'active' : ''}`} onClick={() => setOpen(true)}>
        <span className={`filter-field-icon ${has ? 'active' : 'blue'}`}>{has ? <IoLocation size={18} color="#0F766E" /> : <IoLocation size={18} color="#2563EB" />}</span>
        <span className="filter-field-body">
          <span className="filter-field-label">Ubicación</span>
          <span className={`filter-field-value ${!has ? 'placeholder' : ''}`}>{locationSummary(value, placeholder)}</span>
        </span>
        <IoChevronDown size={16} color="#9CA3AF" />
      </button>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div className="modal loc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="icon-badge"><IoLocation size={18} color="#0F766E" /></span>
                <div>
                  <h2>Ubicación</h2>
                  <p className="muted" style={{ margin: '2px 0 0', fontSize: 12 }}>Elige región, provincia y distrito</p>
                </div>
              </div>
              <button type="button" className="icon-close" onClick={() => setOpen(false)} aria-label="Cerrar"><IoClose size={20} color="#6B7280" /></button>
            </div>
            <div className="modal-body">
              <LocationFields value={value} onChange={onChange} />
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-ghost" onClick={() => onChange({ region: '', province: '', district: '' })}>Limpiar</button>
              <button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>Listo</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
