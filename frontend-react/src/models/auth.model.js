import {
  apiRequest,
  getAuthToken,
  getStoredUser,
  saveAuthSession,
  clearAuthSession,
} from './apiClient.js';
import { SecurityModel } from './security.model.js';

function decodeJwtPayload(token) {
  try {
    const parts = String(token).split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export const AuthModel = {
  isTokenExpired(token) {
    const payload = decodeJwtPayload(token);
    if (!payload || !payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  },

  getToken() {
    const token = getAuthToken();
    if (!token) return null;
    if (this.isTokenExpired(token)) {
      clearAuthSession();
      return null;
    }
    return token;
  },

  getUser() {
    if (!this.getToken()) return null;
    return getStoredUser();
  },

  isAuthenticated() {
    return Boolean(this.getToken() && this.getUser());
  },

  isAdmin() {
    const user = this.getUser();
    if (!user) return false;
    return (
      String(user.role || '').toLowerCase() === 'admin' ||
      (Array.isArray(user.roles) && user.roles.some((r) => String(r).toLowerCase() === 'admin'))
    );
  },

  async login(identifier, password) {
    const cleanIdentifier = SecurityModel.sanitizeText(identifier, 120);
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: cleanIdentifier, password }),
    });
    saveAuthSession(data.token, data.user);
    return data.user;
  },

  async register(payload) {
    const cleanPayload = {
      username: SecurityModel.sanitizeText(payload.username, 50),
      email: SecurityModel.sanitizeText(payload.email, 120).toLowerCase(),
      password: payload.password,
      nombre: SecurityModel.sanitizeText(payload.nombre, 100),
      cedula: SecurityModel.sanitizeText(payload.cedula, 13).replace(/\D/g, ''),
      telefono: SecurityModel.sanitizeText(payload.telefono, 15).replace(/\D/g, ''),
      direccion: SecurityModel.sanitizeText(payload.direccion, 200),
    };
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(cleanPayload),
    });
    saveAuthSession(data.token, data.user);
    return data.user;
  },

  logout() {
    clearAuthSession();
  },
};
