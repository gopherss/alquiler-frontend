import { create } from 'zustand';
import { api, getApiErrorMessage, setAuthToken, setSessionExpiredHandler } from '../lib/api';
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from '../lib/session';

export type Profile = {
  user_id: number;
  first_name: string;
  paternal_last_name: string;
  maternal_last_name: string;
  dni: string;
  birth_date: string;
  phone: string;
  contact_whatsapp: boolean;
  address: string;
  is_tenant: boolean;
  is_owner: boolean;
  occupants: number;
  has_pets: boolean;
  is_smoker: boolean;
  status: string;
};

export type User = { id: number; name: string; email: string; role?: string; created_at: string };

type AuthResponse = { token: string; token_type: string; expires_at: string; user: User; profile: Profile; refresh_token: string };

export type RegisterPayload = {
  email: string; password: string; first_name: string; paternal_last_name: string; maternal_last_name: string;
  dni: string; birth_date: string; phone: string; address: string; occupants: number; has_pets: boolean; is_smoker: boolean;
};

export type ProfileUpdatePayload = {
  first_name?: string; paternal_last_name?: string; maternal_last_name?: string; dni?: string; birth_date?: string;
  phone?: string; address?: string; occupants?: number; has_pets?: boolean; is_smoker?: boolean; contact_whatsapp?: boolean;
};

type AuthState = {
  token: string | null; user: User | null; profile: Profile | null; hydrated: boolean; loading: boolean; error: string | null;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  setContactWhatsapp: (enabled: boolean) => Promise<void>;
  updateProfile: (payload: ProfileUpdatePayload) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null, user: null, profile: null, hydrated: false, loading: false, error: null,

  hydrate: async () => {
    if (get().hydrated) return;
    setSessionExpiredHandler(() => set({ token: null, user: null, profile: null }));
    let token = getAccessToken();
    if (!token) {
      const refresh = getRefreshToken();
      if (refresh) {
        try {
          const res = await api.post<AuthResponse>('/api/v1/auth/refresh', { refresh_token: refresh });
          saveTokens(res.data.token, res.data.refresh_token);
          token = res.data.token;
        } catch { clearTokens(); }
      }
    }
    if (!token) { set({ hydrated: true }); return; }
    setAuthToken(token);
    try {
      const [meRes, profileRes] = await Promise.all([api.get<User>('/api/v1/auth/me'), api.get<Profile>('/api/v1/me/profile')]);
      set({ token, user: meRes.data, profile: profileRes.data, hydrated: true });
    } catch {
      clearTokens(); setAuthToken(null); set({ token: null, user: null, profile: null, hydrated: true });
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post<AuthResponse>('/api/v1/auth/login', { email, password });
      saveTokens(res.data.token, res.data.refresh_token); setAuthToken(res.data.token);
      set({ token: res.data.token, user: res.data.user, profile: res.data.profile, loading: false });
    } catch (error) { set({ loading: false, error: getApiErrorMessage(error) }); throw error; }
  },

  register: async (payload) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post<AuthResponse>('/api/v1/auth/register', payload);
      saveTokens(res.data.token, res.data.refresh_token); setAuthToken(res.data.token);
      set({ token: res.data.token, user: res.data.user, profile: res.data.profile, loading: false });
    } catch (error) { set({ loading: false, error: getApiErrorMessage(error) }); throw error; }
  },

  logout: async () => {
    const refresh = getRefreshToken();
    if (refresh) await api.post('/api/v1/auth/logout', { refresh_token: refresh }).catch(() => undefined);
    clearTokens(); setAuthToken(null); set({ token: null, user: null, profile: null, error: null });
  },

  clearError: () => set({ error: null }),

  setContactWhatsapp: async (enabled) => {
    const res = await api.patch<Profile>('/api/v1/me/profile', { contact_whatsapp: enabled });
    set({ profile: res.data });
  },

  updateProfile: async (payload) => {
    const res = await api.patch<Profile>('/api/v1/me/profile', payload);
    set({ profile: res.data });
  },

  changePassword: async (currentPassword, newPassword) => {
    await api.patch('/api/v1/auth/password', { current_password: currentPassword, new_password: newPassword });
  },
}));
