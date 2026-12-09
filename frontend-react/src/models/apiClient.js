const envUrl = import.meta.env.VITE_API_URL;
const isLocalBrowser =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const API_BASE_URL = envUrl
  ? envUrl.replace(/\/+$/, '')
  : isLocalBrowser
    ? 'http://localhost:4000/api'
    : 'https://ferrocasa-reto2-api.onrender.com/api';

const TOKEN_KEY = 'ferrocasa_jwt_rda3';
const USER_KEY = 'ferrocasa_user_rda3';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function logClientError(context, err) {
  const entry = {
    timestamp: new Date().toISOString(),
    context,
    status: err?.status || null,
    code: err?.code || 'CLIENT_ERROR',
    message: err?.message || 'Error desconocido',
  };
  if (import.meta.env.DEV) {
    console.error('[FerroCasa Monitor]', entry);
  }
  try {
    const prev = JSON.parse(sessionStorage.getItem('ferrocasa_error_logs') || '[]');
    prev.unshift(entry);
    sessionStorage.setItem('ferrocasa_error_logs', JSON.stringify(prev.slice(0, 20)));
  } catch {
    // Ignorar error de cuota en sessionStorage
  }
}

/**
 * Cliente HTTP centralizado (capa Model) con Bearer JWT, timeout defensivo y logging
 */
export async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs || 25000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: options.signal || controller.signal,
    });
  } catch (networkErr) {
    clearTimeout(timer);
    const err = new Error(
      networkErr?.name === 'AbortError'
        ? 'El servidor tardó demasiado en responder. Si está iniciando en Render, reintenta en unos segundos.'
        : 'No se pudo conectar con la API de FerroCasa.'
    );
    err.status = 0;
    err.code = 'NETWORK_ERROR';
    logClientError(endpoint, err);
    throw err;
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const errMsg =
      data?.error?.message ||
      data?.message ||
      `Error HTTP ${response.status} al comunicarse con el servidor.`;
    const err = new Error(errMsg);
    err.status = response.status;
    err.code = data?.error?.code || 'HTTP_ERROR';
    err.details = data?.error?.details || [];

    if (response.status === 401 && !endpoint.startsWith('/auth/login')) {
      clearAuthSession();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('ferrocasa:unauthorized'));
      }
    }

    logClientError(endpoint, err);
    throw err;
  }

  return data;
}
