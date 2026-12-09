import { apiRequest } from './apiClient.js';
import { SecurityModel } from './security.model.js';

export const OrderModel = {
  async createOrder(payload) {
    const clean = {
      ...payload,
      ciudad: SecurityModel.sanitizeText(payload.ciudad, 100),
      direccion: SecurityModel.sanitizeText(payload.direccion, 200),
      notas: payload.notas ? SecurityModel.sanitizeText(payload.notas, 250) : undefined,
      cupon: payload.cupon ? SecurityModel.sanitizeText(payload.cupon, 20).toUpperCase() : null,
    };
    const res = await apiRequest('/pedidos', {
      method: 'POST',
      body: JSON.stringify(clean),
    });
    return res.data;
  },

  async getMyOrders() {
    const res = await apiRequest('/pedidos/mis-pedidos');
    return res.data || [];
  },

  async getAllOrders() {
    const res = await apiRequest('/pedidos');
    return res.data || [];
  },

  async updateStatus(orderId, estadoPedido) {
    const res = await apiRequest(`/pedidos/${encodeURIComponent(orderId)}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estadoPedido }),
    });
    return res.data;
  },
};
