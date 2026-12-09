/**
 * SecurityModel - Utilidades OWASP Top 10 en el cliente
 * - A01: Validación estricta de rutas internas (anti-Open Redirect)
 * - A03: Sanitización preventiva de entradas y validación de URLs
 */
export const SecurityModel = {
  sanitizeText(value, maxLength = 500) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/[<>]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .trim()
      .slice(0, maxLength);
  },

  safeRedirectPath(rawRedirect, fallback = '/catalogo') {
    if (!rawRedirect || typeof rawRedirect !== 'string') return fallback;
    const cleaned = rawRedirect.trim();
    if (
      !cleaned.startsWith('/') ||
      cleaned.startsWith('//') ||
      cleaned.includes('://') ||
      /javascript:/i.test(cleaned)
    ) {
      return fallback;
    }
    return cleaned;
  },

  isSafeImageUrl(url) {
    if (!url || typeof url !== 'string') return false;
    const trimmed = url.trim();
    if (trimmed.startsWith('/')) return true;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  },

  validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  },

  validateCedulaOrRuc(value) {
    const digits = String(value || '').replace(/\D/g, '');
    return digits.length === 10 || digits.length === 13;
  },

  validatePhone(value) {
    const digits = String(value || '').replace(/\D/g, '');
    return digits.length >= 9 && digits.length <= 15;
  },

  validatePassword(password) {
    return typeof password === 'string' && password.length >= 6;
  },
};
