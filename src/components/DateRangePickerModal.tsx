import { useMemo, useState } from 'react';
import { IoArrowForward, IoChevronBack, IoChevronForward, IoClose } from 'react-icons/io5';

function formatDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function formatDisplay(iso: string) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${d} ${months[m - 1]} ${y}`;
}
function buildMonthDays(year: number, month: number) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const days: (Date | null)[] = [];
  for (let i = 0; i < first.getDay(); i++) days.push(null);
  for (let d = 1; d <= last.getDate(); d++) days.push(new Date(year, month, d));
  while (days.length % 7 !== 0) days.push(null);
  return days;
}
export function formatDateRangeLabel(startDate: string, endDate: string) {
  if (startDate && endDate) return startDate === endDate ? formatDisplay(startDate) : `${formatDisplay(startDate)} - ${formatDisplay(endDate)}`;
  if (startDate) return `Desde ${formatDisplay(startDate)}`;
  return 'Elegir fechas';
}

export function DateRangePickerModal({ visible, onClose, startDate, endDate, onChange, title = 'Selecciona fechas' }: {
  visible: boolean; onClose: () => void; startDate: string; endDate: string; onChange: (s: string, e: string) => void; title?: string;
}) {
  const [monthOffset, setMonthOffset] = useState(0);
  const today = useMemo(() => new Date(), []);
  const todayIso = formatDate(today);
  const viewDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const days = buildMonthDays(viewDate.getFullYear(), viewDate.getMonth());
  const monthLabel = viewDate.toLocaleString('es-PE', { month: 'long', year: 'numeric' });
  const canGoPrev = viewDate.getFullYear() > today.getFullYear() || (viewDate.getFullYear() === today.getFullYear() && viewDate.getMonth() > today.getMonth());

  const onPickDate = (iso: string) => {
    if (!startDate || (startDate && endDate)) { onChange(iso, ''); return; }
    if (iso < startDate) { onChange(iso, ''); return; }
    onChange(startDate, iso);
  };

  if (!visible) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal date-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Cerrar"><IoClose size={20} color="#6B7280" /></button>
        </div>
        <div className="modal-body">
          <div className="range-info">
            <div className="range-box"><span className="range-label">Ingreso</span><span className="range-value">{startDate ? formatDisplay(startDate) : 'Seleccionar'}</span></div>
            <IoArrowForward size={18} color="#9CA3AF" style={{ marginTop: 18 }} />
            <div className="range-box"><span className="range-label">Salida</span><span className="range-value">{endDate ? formatDisplay(endDate) : 'Seleccionar'}</span></div>
          </div>
          <div className="cal-header">
            <button type="button" className="cal-nav" disabled={!canGoPrev} onClick={() => canGoPrev && setMonthOffset((v) => v - 1)}><IoChevronBack size={20} color={canGoPrev ? '#1F2937' : '#D1D5DB'} /></button>
            <span className="cal-month" style={{ textTransform: 'capitalize' }}>{monthLabel}</span>
            <button type="button" className="cal-nav" onClick={() => setMonthOffset((v) => v + 1)}><IoChevronForward size={20} color="#1F2937" /></button>
          </div>
          <div className="cal-grid">
            {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((d, i) => <span key={`${d}-${i}`} className="cal-week">{d}</span>)}
            {days.map((d, i) => {
              if (!d) return <span key={`empty-${i}`} />;
              const iso = formatDate(d);
              const isPast = iso < todayIso;
              const isStart = startDate === iso;
              const isEnd = endDate === iso;
              const inRange = !!startDate && !!endDate && iso > startDate && iso < endDate;
              const isEdge = isStart || isEnd;
              return (
                <span key={iso} className={`cal-cell ${inRange ? 'in-range' : ''} ${isStart && endDate ? 'range-start' : ''} ${isEnd && startDate ? 'range-end' : ''}`}>
                  <button type="button" className={`cal-day ${isEdge ? 'edge' : ''} ${isPast ? 'disabled' : ''}`} disabled={isPast} onClick={() => onPickDate(iso)}>{d.getDate()}</button>
                </span>
              );
            })}
          </div>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={() => onChange('', '')}>Limpiar</button>
          <button type="button" className="btn btn-primary" onClick={onClose}>Aplicar</button>
        </div>
      </div>
    </div>
  );
}
