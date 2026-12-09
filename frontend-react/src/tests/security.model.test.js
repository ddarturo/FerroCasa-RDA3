import { describe, it, expect } from 'vitest';
import { SecurityModel } from '../models/security.model.js';

describe('SecurityModel (OWASP Top 10 Client Controls)', () => {
  it('sanitiza etiquetas XSS, manejadores inline y esquemas javascript:', () => {
    const dirty = '<script>alert(1)</script>Taladro <img onerror=hack()> javascript:void(0)';
    const clean = SecurityModel.sanitizeText(dirty);
    expect(clean).not.toContain('<');
    expect(clean).not.toContain('>');
    expect(clean.toLowerCase()).not.toContain('javascript:');
    expect(clean.toLowerCase()).not.toContain('onerror=');
  });

  it('recorta entradas a maxLength configurado', () => {
    const longText = 'A'.repeat(200);
    expect(SecurityModel.sanitizeText(longText, 50)).toHaveLength(50);
  });

  it('bloquea Open Redirects externos o maliciosos en safeRedirectPath', () => {
    expect(SecurityModel.safeRedirectPath('/checkout')).toBe('/checkout');
    expect(SecurityModel.safeRedirectPath('/producto/CON-004?qty=0.25')).toBe('/producto/CON-004?qty=0.25');
    expect(SecurityModel.safeRedirectPath('https://evil.com/phish', '/catalogo')).toBe('/catalogo');
    expect(SecurityModel.safeRedirectPath('//evil.com', '/catalogo')).toBe('/catalogo');
    expect(SecurityModel.safeRedirectPath('javascript:alert(1)', '/catalogo')).toBe('/catalogo');
    expect(SecurityModel.safeRedirectPath(null, '/catalogo')).toBe('/catalogo');
  });

  it('valida URLs seguras de imágenes permitidas', () => {
    expect(SecurityModel.isSafeImageUrl('/assets/img.png')).toBe(true);
    expect(SecurityModel.isSafeImageUrl('https://cdn.ferrocasa.com.ec/martillo.webp')).toBe(true);
    expect(SecurityModel.isSafeImageUrl('javascript:alert(1)')).toBe(false);
    expect(SecurityModel.isSafeImageUrl('data:text/html,<script>')).toBe(false);
  });

  it('valida formatos ecuatorianos de cédula/RUC, correo, teléfono y contraseña', () => {
    expect(SecurityModel.validateCedulaOrRuc('1712345678')).toBe(true);
    expect(SecurityModel.validateCedulaOrRuc('1790011223001')).toBe(true);
    expect(SecurityModel.validateCedulaOrRuc('12345')).toBe(false);

    expect(SecurityModel.validateEmail('carlos@ferrocasa.com.ec')).toBe(true);
    expect(SecurityModel.validateEmail('correo-invalido')).toBe(false);

    expect(SecurityModel.validatePhone('0991234567')).toBe(true);
    expect(SecurityModel.validatePhone('123')).toBe(false);

    expect(SecurityModel.validatePassword('User123*')).toBe(true);
    expect(SecurityModel.validatePassword('123')).toBe(false);
  });
});
