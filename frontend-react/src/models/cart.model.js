const CART_KEY = 'ferrocasa_cart_rda3';
const COUPON_KEY = 'ferrocasa_coupon_rda3';
const ORDER_KEY = 'ferrocasa_last_order_rda3';

export function parseNormalizedQty(rawQty, permiteFraccion, minQty, maxStock) {
  const num = permiteFraccion ? parseFloat(rawQty) : parseInt(rawQty, 10);
  if (Number.isNaN(num) || num <= 0) return minQty;
  const clamped = Math.min(Math.max(num, minQty), maxStock);
  return permiteFraccion ? Number(clamped.toFixed(4)) : Math.floor(clamped);
}

/**
 * CartModel - Lógica de negocio del carrito (soporte entero, fraccionado 0.25kg, compra mínima, cupones e IVA 15%)
 */
export const CartModel = {
  getItems() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  saveItems(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  },

  addItem(product, quantity = null) {
    const permiteFraccion = Boolean(product.permiteFraccion || product.esGranel);
    const minQty = Number(product.ventaMinima || (permiteFraccion ? 0.25 : 1));
    const maxStock = Number(product.stock || 0);
    const requested = quantity === null || quantity === undefined ? minQty : quantity;
    const qty = parseNormalizedQty(requested, permiteFraccion, minQty, maxStock || requested);

    const items = this.getItems();
    const productId = String(product.id || product.codigo);
    const existingIdx = items.findIndex((i) => String(i.id) === productId);

    let capped = false;
    if (existingIdx > -1) {
      let nextQty = Number((Number(items[existingIdx].quantity) + qty).toFixed(4));
      if (nextQty > maxStock) {
        nextQty = maxStock;
        capped = true;
      }
      items[existingIdx] = {
        ...items[existingIdx],
        quantity: permiteFraccion ? Number(nextQty.toFixed(4)) : Math.floor(nextQty),
        stock: maxStock,
        precio: Number(product.precio),
        permiteFraccion,
        ventaMinima: minQty,
        unmCodigo: product.unmCodigo || product.unidad || items[existingIdx].unmCodigo || 'UND',
        presentacionCodigo:
          product.presentacionCodigo || items[existingIdx].presentacionCodigo || null,
      };
    } else {
      const initialQty = Math.min(qty, maxStock);
      if (Number(requested) > maxStock && maxStock > 0) capped = true;
      items.push({
        id: productId,
        nombre: product.nombre,
        precio: Number(product.precio),
        imagen: product.imagen,
        categoria: product.categoria || 'Ferretería',
        stock: maxStock,
        permiteFraccion,
        ventaMinima: minQty,
        unmCodigo: product.unmCodigo || product.unidad || 'UND',
        presentacionCodigo: product.presentacionCodigo || null,
        quantity: permiteFraccion ? Number(initialQty.toFixed(4)) : Math.floor(initialQty),
      });
    }

    this.saveItems(items);
    const savedItem = items[existingIdx > -1 ? existingIdx : items.length - 1];
    return {
      added: true,
      capped,
      maxStock,
      nombre: product.nombre,
      quantity: savedItem.quantity,
      unmCodigo: savedItem.unmCodigo,
      items,
    };
  },

  updateQuantity(productId, quantity) {
    const items = this.getItems();
    const idx = items.findIndex((i) => String(i.id) === String(productId));
    if (idx === -1) return { updated: false, items };

    const item = items[idx];
    const permiteFraccion = Boolean(item.permiteFraccion);
    const minQty = Number(item.ventaMinima || (permiteFraccion ? 0.25 : 1));
    const maxStock = Number(item.stock || 99);
    const parsed = permiteFraccion ? parseFloat(quantity) : parseInt(quantity, 10);

    if (Number.isNaN(parsed) || parsed <= 0) {
      const filtered = items.filter((i) => String(i.id) !== String(productId));
      this.saveItems(filtered);
      return { removed: true, items: filtered };
    }

    let belowMin = false;
    let target = parsed;
    if (target < minQty) {
      target = minQty;
      belowMin = true;
    }
    target = Math.min(target, maxStock);
    items[idx].quantity = permiteFraccion ? Number(target.toFixed(4)) : Math.floor(target);
    this.saveItems(items);
    return {
      updated: true,
      belowMin,
      minQty,
      quantity: items[idx].quantity,
      items,
    };
  },

  removeItem(productId) {
    const items = this.getItems();
    const target = items.find((i) => String(i.id) === String(productId)) || null;
    const filtered = items.filter((i) => String(i.id) !== String(productId));
    this.saveItems(filtered);
    return { removed: target, items: filtered };
  },

  clearCart() {
    localStorage.removeItem(CART_KEY);
    localStorage.removeItem(COUPON_KEY);
  },

  getTotalCount(items = this.getItems()) {
    return items.reduce(
      (sum, item) => sum + (item.permiteFraccion ? 1 : Number(item.quantity || 1)),
      0
    );
  },

  getAppliedCoupon() {
    try {
      const raw = localStorage.getItem(COUPON_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  applyCoupon(code) {
    const clean = String(code || '').trim().toUpperCase();
    if (clean === 'FERRO10' || clean === 'DESCUENTO10') {
      const coupon = { code: clean, percentage: 0.1, valid: true, description: '10% de Descuento' };
      localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
      return { success: true, coupon, message: 'Cupón del 10% aplicado exitosamente.' };
    }
    if (clean === 'ENVIOGRATIS') {
      const coupon = { code: clean, percentage: 0.05, valid: true, description: '5% + Envío Gratis' };
      localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
      return { success: true, coupon, message: 'Cupón ENVIOGRATIS aplicado.' };
    }
    return { success: false, coupon: null, message: 'Cupón inválido o expirado. Prueba FERRO10.' };
  },

  removeCoupon() {
    localStorage.removeItem(COUPON_KEY);
  },

  getTotals(deliveryType = 'DOMICILIO', items = this.getItems(), coupon = this.getAppliedCoupon()) {
    const subtotal = items.reduce((sum, item) => sum + Number(item.precio) * Number(item.quantity), 0);
    const discount = coupon && coupon.valid ? subtotal * coupon.percentage : 0;
    const taxable = Math.max(0, subtotal - discount);
    const iva = taxable * 0.15;
    const shipping =
      deliveryType === 'RETIRO_TIENDA' ||
      taxable >= 50 ||
      taxable === 0 ||
      coupon?.code === 'ENVIOGRATIS'
        ? 0
        : 5.0;
    const total = taxable + iva + shipping;

    return {
      subtotal: Number(subtotal.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      iva: Number(iva.toFixed(2)),
      shipping: Number(shipping.toFixed(2)),
      total: Number(total.toFixed(2)),
      itemCount: this.getTotalCount(items),
    };
  },

  saveLastOrder(order) {
    localStorage.setItem(ORDER_KEY, JSON.stringify(order));
  },

  getLastOrder() {
    try {
      const raw = localStorage.getItem(ORDER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
};
