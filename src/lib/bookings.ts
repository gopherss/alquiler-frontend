import { api } from './api';

export type Booking = {
  id: number; listing_id: number; listing_title?: string; owner_name?: string; owner_phone?: string; owner_whatsapp_url?: string;
  renter_id: number; renter_name?: string; renter_email?: string; renter_phone?: string;
  start_date: string; end_date: string; status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  note?: string; created_at: string; updated_at: string;
};
export type Paginated<T> = { items: T[]; page: number; limit: number; total: number; total_pages: number };

export async function createBooking(input: { listing_id: number; start_date: string; end_date: string; note?: string }): Promise<Booking> {
  const res = await api.post<Booking>('/api/v1/bookings', input); return res.data;
}
export async function fetchMyBookingsPage(params?: { page?: number; limit?: number }): Promise<Paginated<Booking>> {
  const res = await api.get<Booking[] | Paginated<Booking>>('/api/v1/me/bookings', { params: { page: params?.page ?? 1, limit: params?.limit ?? 20 } });
  const data = res.data; if (Array.isArray(data)) return { items: data, page: 1, limit: data.length || 20, total: data.length, total_pages: 1 }; return data;
}
export async function fetchReceivedBookingsPage(params?: { page?: number; limit?: number }): Promise<Paginated<Booking>> {
  const res = await api.get<Booking[] | Paginated<Booking>>('/api/v1/me/bookings/received', { params: { page: params?.page ?? 1, limit: params?.limit ?? 20 } });
  const data = res.data; if (Array.isArray(data)) return { items: data, page: 1, limit: data.length || 20, total: data.length, total_pages: 1 }; return data;
}
export async function updateBookingStatus(id: number, status: Booking['status']): Promise<Booking> {
  const res = await api.patch<Booking>(`/api/v1/bookings/${id}/status`, { status }); return res.data;
}
