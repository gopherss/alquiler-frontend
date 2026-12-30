import { api } from './api';
import type { Paginated, UiListing, ApiListing } from './listings';
import { normalizeListing } from './listings';

export async function fetchMyListingsPage(params?: { page?: number; limit?: number }): Promise<Paginated<UiListing>> {
  const res = await api.get<ApiListing[] | Paginated<ApiListing>>('/api/v1/me/listings', { params: { page: params?.page ?? 1, limit: params?.limit ?? 20 } });
  const data = res.data;
  if (Array.isArray(data)) { const items = data.map(normalizeListing); return { items, page: 1, limit: items.length || 20, total: items.length, total_pages: 1 }; }
  return { ...data, items: data.items.map(normalizeListing) };
}
