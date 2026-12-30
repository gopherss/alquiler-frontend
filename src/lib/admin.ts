import { api } from './api';

export type AdminUser = { id: number; email: string; name: string; role: string; status: string; created_at: string };
export type Paginated<T> = { items: T[]; page: number; limit: number; total: number; total_pages: number };

export async function fetchAdminUsersPage(params?: { page?: number; limit?: number }): Promise<Paginated<AdminUser>> {
  const res = await api.get<AdminUser[] | Paginated<AdminUser>>('/api/v1/admin/users', { params: { page: params?.page ?? 1, limit: params?.limit ?? 20 } });
  const data = res.data;
  if (Array.isArray(data)) return { items: data, page: 1, limit: data.length || 20, total: data.length, total_pages: 1 };
  return data;
}

export async function updateUserStatus(id: number, status: 'active' | 'disabled'): Promise<AdminUser> {
  const res = await api.patch<AdminUser>(`/api/v1/admin/users/${id}/status`, { status });
  return res.data;
}
