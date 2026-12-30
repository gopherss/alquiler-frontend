import { api } from './api';

export type ApiListing = {
  id: number; owner_id: number; owner_name?: string; owner_phone?: string; whatsapp_url?: string;
  operation_type: 'rent' | 'sale'; property_type: string; title: string; description: string; price: number;
  currency: 'PEN' | 'USD'; region: string; province: string; district: string; address: string;
  bedrooms: number; bathrooms: number; area_m2?: number; amenities: string[]; images?: string[]; status: string;
  created_at: string; updated_at: string;
};
export type UiListing = {
  id: string; ownerId: number; ownerName?: string; ownerPhone?: string; whatsappUrl?: string;
  operationType: 'rent' | 'sale'; title: string; description: string; price: number; currency: 'PEN' | 'USD';
  propertyType: string; region: string; provincia: string; distrito: string; address: string;
  bedrooms: number; bathrooms: number; areaM2?: number; amenities: string[]; status: string; image: string; images: string[];
};
export type CreateListingInput = {
  operation_type: 'rent' | 'sale'; property_type: string; title: string; description: string; price: number; currency: 'PEN' | 'USD';
  region: string; province: string; district: string; address: string; bedrooms: number; bathrooms: number; area_m2?: number;
  amenities: string[]; status: 'draft' | 'published' | 'paused';
};
export type ListingFilters = {
  operationType?: 'rent' | 'sale'; propertyType?: string; region?: string; province?: string; district?: string;
  q?: string; minPrice?: number; maxPrice?: number; bedrooms?: number; bathrooms?: number; dateStart?: string; dateEnd?: string;
};
export type Paginated<T> = { items: T[]; page: number; limit: number; total: number; total_pages: number };

const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1200&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80&auto=format&fit=crop',
];

export const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '';

export function resolveImageUrl(path?: string | null): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function normalizeListing(item: ApiListing): UiListing {
  const images = (item.images || []).map(resolveImageUrl).filter(Boolean);
  const image = images[0] || PLACEHOLDER_IMAGES[item.id % PLACEHOLDER_IMAGES.length];
  return {
    id: String(item.id), ownerId: item.owner_id, ownerName: item.owner_name, ownerPhone: item.owner_phone, whatsappUrl: item.whatsapp_url,
    operationType: item.operation_type, title: item.title, description: item.description, price: item.price, currency: item.currency,
    propertyType: item.property_type, region: item.region, provincia: item.province, distrito: item.district, address: item.address,
    bedrooms: item.bedrooms, bathrooms: item.bathrooms, areaM2: item.area_m2, amenities: item.amenities || [], status: item.status,
    image, images: images.length ? images : [image],
  };
}

const FILTER_QUERY_KEYS: Record<keyof ListingFilters, string> = {
  operationType: 'operation_type', propertyType: 'property_type', region: 'region', province: 'province', district: 'district',
  q: 'q', minPrice: 'min_price', maxPrice: 'max_price', bedrooms: 'bedrooms', bathrooms: 'bathrooms', dateStart: 'start_date', dateEnd: 'end_date',
};

export async function fetchListingsPage(params?: ListingFilters & { page?: number; limit?: number }): Promise<Paginated<UiListing>> {
  const { page = 1, limit = 20, ...filters } = params || {};
  const query: Record<string, string | number> = { page, limit };
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '') query[FILTER_QUERY_KEYS[key as keyof ListingFilters]] = value;
  }
  const res = await api.get<ApiListing[] | Paginated<ApiListing>>('/api/v1/listings', { params: query });
  const data = res.data;
  if (Array.isArray(data)) {
    const items = data.map(normalizeListing);
    return { items, page: 1, limit: items.length || limit, total: items.length, total_pages: 1 };
  }
  return { ...data, items: data.items.map(normalizeListing) };
}

export async function fetchListing(id: string): Promise<UiListing> {
  const res = await api.get<ApiListing>(`/api/v1/listings/${id}`);
  return normalizeListing(res.data);
}
export async function createListing(input: CreateListingInput): Promise<ApiListing> {
  const res = await api.post<ApiListing>('/api/v1/listings', input); return res.data;
}
export async function updateListing(id: string, input: Partial<CreateListingInput> & { images?: string[] }): Promise<ApiListing> {
  const res = await api.patch<ApiListing>(`/api/v1/listings/${id}`, input); return res.data;
}
export async function deleteListing(id: string): Promise<void> { await api.delete(`/api/v1/listings/${id}`); }

export function splitIntoUploadBatches(files: File[], maxFiles = 3, maxBytes = 9 * 1024 * 1024): File[][] {
  const batches: File[][] = []; let current: File[] = []; let bytes = 0;
  for (const file of files) {
    const size = file.size || 0;
    if (current.length > 0 && (current.length + 1 > maxFiles || bytes + size > maxBytes)) { batches.push(current); current = []; bytes = 0; }
    current.push(file); bytes += size;
  }
  if (current.length) batches.push(current);
  return batches;
}

export async function uploadListingImages(id: string, files: File[]): Promise<ApiListing> {
  let last: ApiListing | undefined;
  for (const batch of splitIntoUploadBatches(files)) {
    const form = new FormData();
    for (const file of batch) form.append('images', file, file.name || 'foto.jpg');
    const res = await api.post<ApiListing>(`/api/v1/listings/${id}/images`, form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 });
    last = res.data;
  }
  return last!;
}
