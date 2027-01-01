import { Link } from 'react-router-dom';
import { IoCreateOutline, IoPauseOutline, IoPlayOutline, IoTrashOutline } from 'react-icons/io5';
import type { UiListing } from '../lib/listings';

type Props = {
  item: UiListing;
  onToggle: (item: UiListing) => void;
  onDelete: (item: UiListing) => void;
};

export function ProfileListingCard({ item, onToggle, onDelete }: Props) {
  return (
    <div className="card listing-card" role="listitem">
      <Link to={`/listing/${item.id}`}><img className="listing-card-img" src={item.image} alt={item.title} loading="lazy" /></Link>
      <div className="listing-card-body">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="chip">{item.operationType === 'rent' ? 'Alquiler' : 'Venta'}</span>
          <span className={`chip ${item.status === 'published' ? 'chip-green' : 'chip-amber'}`}>{item.status}</span>
        </div>
        <div className="listing-title">{item.title}</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
          <Link className="btn btn-outline" to={`/listing/${item.id}/edit`}><IoCreateOutline /> Editar</Link>
          <button className="btn btn-outline" onClick={() => onToggle(item)}>
            {item.status === 'published' ? <><IoPauseOutline /> Pausar</> : <><IoPlayOutline /> Publicar</>}
          </button>
          <button className="btn btn-danger" aria-label={`Eliminar ${item.title}`} onClick={() => onDelete(item)}><IoTrashOutline /></button>
        </div>
      </div>
    </div>
  );
}
