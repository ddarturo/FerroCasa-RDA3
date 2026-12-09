import { apiRequest } from './apiClient.js';

export const AdminModel = {
  async getAllTables() {
    const res = await apiRequest('/admin/tablas');
    return res.data;
  },

  async getSchema() {
    const res = await apiRequest('/admin/schema');
    return res.data;
  },

  async listEntity(entity) {
    const res = await apiRequest(`/admin/entities/${encodeURIComponent(entity)}`);
    const payload = res?.data || {};
    return {
      meta: payload.meta || res?.meta || null,
      fkOptions: payload.fkOptions || res?.fkOptions || {},
      rows: Array.isArray(payload.rows) ? payload.rows : Array.isArray(payload) ? payload : [],
    };
  },

  async createEntity(entity, payload) {
    const res = await apiRequest(`/admin/entities/${encodeURIComponent(entity)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateEntity(entity, pk, payload) {
    const res = await apiRequest(
      `/admin/entities/${encodeURIComponent(entity)}/${encodeURIComponent(pk)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );
    return res.data;
  },

  async deleteEntity(entity, pk) {
    return apiRequest(
      `/admin/entities/${encodeURIComponent(entity)}/${encodeURIComponent(pk)}`,
      {
        method: 'DELETE',
      }
    );
  },

  async getPurchases() {
    const res = await apiRequest('/compras');
    return res.data || [];
  },

  async createPurchase(payload) {
    const res = await apiRequest('/compras', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async receivePurchase(ocId, bodCodigo = 'BOD1') {
    const res = await apiRequest(`/compras/${encodeURIComponent(ocId)}/recibir`, {
      method: 'POST',
      body: JSON.stringify({ bodCodigo }),
    });
    return res.data;
  },

  async getKardex(productoId = '') {
    const q = productoId && productoId !== 'ALL' ? `?productoId=${encodeURIComponent(productoId)}` : '';
    const res = await apiRequest(`/compras/kardex${q}`);
    return res.data || [];
  },
};
