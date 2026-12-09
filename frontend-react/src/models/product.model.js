import { apiRequest } from './apiClient.js';
import { SecurityModel } from './security.model.js';

export const ProductModel = {
  async list({
    page = 1,
    limit = 9,
    categoria = 'all',
    q = '',
    maxPrice = null,
    onlyStock = false,
    sort = 'default',
  } = {}) {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(limit));
    if (categoria && categoria !== 'all') params.set('categoria', categoria);
    if (q && q.trim()) params.set('q', SecurityModel.sanitizeText(q, 80));
    if (maxPrice !== null && maxPrice !== undefined) params.set('maxPrice', String(maxPrice));
    if (onlyStock) params.set('onlyStock', 'true');
    if (sort && sort !== 'default') params.set('sort', sort);

    const res = await apiRequest(`/productos?${params.toString()}`);
    const rawPag = res.pagination || {};
    const currentPage = Number(rawPag.currentPage ?? rawPag.page ?? page);
    const itemsPerPage = Number(rawPag.itemsPerPage ?? rawPag.limit ?? limit);
    const totalItems = Number(rawPag.totalItems ?? rawPag.total ?? (res.data?.length || 0));
    const totalPages = Number(
      rawPag.totalPages ?? Math.max(1, Math.ceil(totalItems / Math.max(1, itemsPerPage)))
    );

    return {
      items: res.data || [],
      pagination: {
        page: currentPage,
        limit: itemsPerPage,
        total: totalItems,
        totalPages,
      },
    };
  },

  async listAllFull({ onlyStock = false } = {}) {
    const { items } = await this.list({ page: 1, limit: 100, onlyStock });
    return items;
  },

  async getById(idOrCode) {
    const res = await apiRequest(`/productos/${encodeURIComponent(idOrCode)}`);
    return res.data;
  },

  async create(payload) {
    const clean = {
      ...payload,
      codigo: payload.codigo ? SecurityModel.sanitizeText(payload.codigo, 13).toUpperCase() : undefined,
      nombre: SecurityModel.sanitizeText(payload.nombre, 120),
      descripcion: SecurityModel.sanitizeText(payload.descripcion, 1000),
    };
    const res = await apiRequest('/productos', {
      method: 'POST',
      body: JSON.stringify(clean),
    });
    return res.data;
  },

  async update(codigo, payload) {
    const clean = {
      ...payload,
      nombre: payload.nombre !== undefined ? SecurityModel.sanitizeText(payload.nombre, 120) : undefined,
      descripcion:
        payload.descripcion !== undefined ? SecurityModel.sanitizeText(payload.descripcion, 1000) : undefined,
    };
    const res = await apiRequest(`/productos/${encodeURIComponent(codigo)}`, {
      method: 'PUT',
      body: JSON.stringify(clean),
    });
    return res.data;
  },

  async remove(codigo) {
    return apiRequest(`/productos/${encodeURIComponent(codigo)}`, {
      method: 'DELETE',
    });
  },
};
