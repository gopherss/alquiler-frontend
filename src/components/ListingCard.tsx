import { Link } from 'react-router-dom';
import { IoChevronForward, IoLocationOutline } from 'react-icons/io5';
import type { UiListing } from '../lib/listings';

function typeColor(propertyType: string) {
  const t = propertyType.toLowerCase();
  if (t === 'casa') return '#2563EB';
  if (t === 'departamento') return '#0EA5A4';
  return '#D97706';
}

export function ListingCard({ item }: { item: UiListing }) {
  return (
    <Link to={`/listing/${item.id}`} className="m-card">
      <div className="m-image-wrap">
        <img className="m-image" src={item.image} alt={item.title} loading="lazy" />
        <span className="m-badge" style={{ backgroundColor: typeColor(item.propertyType) }}>{item.propertyType}</span>
        <span className="m-price-tag">
          <span className="m-price-text">{item.currency === 'USD' ? '$' : 'S/'} {item.price}</span>
          {item.operationType === 'rent' && <span className="m-price-period">/mes</span>}
        </span>
      </div>
      <div className="m-body">
        <div className="m-title-row">
          <span className="m-title">{item.title}</span>
          <span className={`m-op-badge ${item.operationType === 'rent' ? 'rent' : 'sale'}`}>{item.operationType === 'rent' ? 'Alquiler' : 'Venta'}</span>
        </div>
        <div className="m-location-row">
          <IoLocationOutline size={15} color="#6B7280" />
          <span className="m-location">{item.distrito}, {item.provincia}</span>
          <IoChevronForward size={16} color="#9CA3AF" />
        </div>
      </div>
    </Link>
  );
}
