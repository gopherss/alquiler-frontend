import axios from 'axios';
import { clearTokens, getRefreshToken, saveTokens } from './session';

const baseURL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '';

export const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

let refreshPromise: Promise<string | null> | null = null;
let onSessionExpired: (() => void) | null = null;

export function setSessionExpiredHandler(handler: (() => void) | null) {
  onSessionExpired = handler;
}

export function setAuthToken(token: string | null) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refresh = getRefreshToken();
      if (!refresh) {
        clearTokens();
        setAuthToken(null);
        onSessionExpired?.();
        return null;
      }
      try {
        const res = await axios.post<{ token: string; refresh_token: string }>(
          `${baseURL}/api/v1/auth/refresh`,
          { refresh_token: refresh },
          { timeout: 10000, headers: { 'Content-Type': 'application/json' } },
        );
        saveTokens(res.data.token, res.data.refresh_token);
        setAuthToken(res.data.token);
        return res.data.token;
      } catch {
        clearTokens();
        setAuthToken(null);
        onSessionExpired?.();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config as (typeof error.config & { _retry?: boolean }) | undefined;
    const url = config?.url || '';
    const isAuthPath = ['/auth/refresh', '/auth/login', '/auth/register', '/auth/logout'].some((p) => url.includes(p));
    if (error.response?.status === 401 && config && !config._retry && !isAuthPath) {
      config._retry = true;
      const token = await refreshAccessToken();
      if (token) {
        config.headers = { ...(config.headers || {}), Authorization: `Bearer ${token}` };
        return api(config);
      }
    }
    return Promise.reject(error);
  },
);

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: unknown } | undefined)?.message;
    if (typeof message === 'string' && message.trim()) return message;
    if (error.message) return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Ocurrió un error inesperado';
}
