import { useEffect, useState } from 'react';
import { IoAddOutline, IoArrowBackOutline, IoArrowForwardOutline, IoClose, IoRemoveOutline, IoRefreshOutline } from 'react-icons/io5';

type Props = { images: string[]; index: number; onClose: () => void; onChange: (index: number) => void };

export function ImageLightbox({ images, index, onClose, onChange }: Props) {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && index > 0) onChange(index - 1);
      else if (e.key === 'ArrowRight' && index < images.length - 1) onChange(index + 1);
      else if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(4, z + 0.5));
      else if (e.key === '-') setZoom((z) => Math.max(1, z - 0.5));
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prevOverflow; window.removeEventListener('keydown', onKey); };
  }, [index, images.length, onChange, onClose]);

  if (images.length === 0) return null;
  const src = images[index] || images[0];

  return (
    <div className="lb-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Visor de fotos">
      <div className="lb-top" onClick={(e) => e.stopPropagation()}>
        <span className="lb-counter">{index + 1} / {images.length}</span>
        <div className="lb-tools">
          <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.5))} aria-label="Alejar"><IoRemoveOutline size={20} /></button>
          <span className="lb-zoom">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(4, z + 0.5))} aria-label="Acercar"><IoAddOutline size={20} /></button>
          <button type="button" onClick={() => setZoom(1)} aria-label="Restablecer"><IoRefreshOutline size={18} /></button>
          <button type="button" onClick={onClose} aria-label="Cerrar"><IoClose size={22} /></button>
        </div>
      </div>
      <div className="lb-stage" onClick={(e) => e.stopPropagation()}>
        {index > 0 && <button type="button" className="lb-nav lb-prev" onClick={() => onChange(index - 1)} aria-label="Anterior"><IoArrowBackOutline size={24} /></button>}
        <div className="lb-scroll" onWheel={(e) => { setZoom((z) => Math.min(4, Math.max(1, z + (e.deltaY < 0 ? 0.25 : -0.25)))); }}>
          <img
            className="lb-image"
            src={src}
            alt={`Foto ${index + 1}`}
            style={{ transform: `scale(${zoom})` }}
            onClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
          />
        </div>
        {index < images.length - 1 && <button type="button" className="lb-nav lb-next" onClick={() => onChange(index + 1)} aria-label="Siguiente"><IoArrowForwardOutline size={24} /></button>}
      </div>
    </div>
  );
}
