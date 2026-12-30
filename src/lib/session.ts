const ACCESS_KEY = 'alquilerperu_access_token';
const REFRESH_KEY = 'alquilerperu_refresh_token';
const LEGACY_KEY = 'alquilerperu_token';

const ACCESS_MAX_AGE = 60 * 15; // 15 min
const REFRESH_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function isSecure() {
  return typeof window !== 'undefined' && window.location.protocol === 'https:';
}

function setCookie(name: string, value: string, maxAge: number) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${maxAge}`,
    'SameSite=Lax',
  ];
  if (isSecure()) parts.push('Secure');
  document.cookie = parts.join('; ');
}

function getCookie(name: string): string | null {
  const needle = `${name}=`;
  const entries = document.cookie ? document.cookie.split('; ') : [];
  for (const entry of entries) {
    if (entry.startsWith(needle)) return decodeURIComponent(entry.slice(needle.length));
  }
  return null;
}

function deleteCookie(name: string) {
  const parts = [`${name}=`, 'Path=/', 'Max-Age=0', 'SameSite=Lax'];
  if (isSecure()) parts.push('Secure');
  document.cookie = parts.join('; ');
}

export function saveAccessToken(token: string) {
  setCookie(ACCESS_KEY, token, ACCESS_MAX_AGE);
}

export function getAccessToken(): string | null {
  const access = getCookie(ACCESS_KEY);
  if (access) return access;
  const legacy = getCookie(LEGACY_KEY);
  if (legacy) {
    saveAccessToken(legacy);
    deleteCookie(LEGACY_KEY);
    return legacy;
  }
  return null;
}

export function saveRefreshToken(token: string) {
  setCookie(REFRESH_KEY, token, REFRESH_MAX_AGE);
}

export function getRefreshToken() {
  return getCookie(REFRESH_KEY);
}

export function saveTokens(access: string, refresh: string) {
  saveAccessToken(access);
  saveRefreshToken(refresh);
}

export function clearTokens() {
  deleteCookie(ACCESS_KEY);
  deleteCookie(REFRESH_KEY);
  deleteCookie(LEGACY_KEY);
}
