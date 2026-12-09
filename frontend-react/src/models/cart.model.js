const CART_KEY = 'ferrocasa_cart_rda3';
const COUPON_KEY = 'ferrocasa_coupon_rda3';
const ORDER_KEY = 'ferrocasa_last_order_rda3';

export function computeMaxPresentationStock(baseStock, factorConversion = 1, permiteFraccion = false) {
  const stockNum = Number(baseStock || 0);
  const parsedFactor = Number(factorConversion);
  const factor = Number.isFinite(parsedFactor) && parsedFactor > 0 ? parsedFactor : 1;
  const converted = stockNum / factor;
  if (converted <= 0) return 0;
  return permiteFraccion ? Number(converted.toFixed(4)) : Math.floor(converted + 1e-9);
}

export function parseNormalizedQty(rawQty, permiteFraccion, minQty, maxStock) {
  const num = permiteFraccion ? parseFloat(rawQty) : parseInt(rawQty, 10);
  if (Number.isNaN(num) || num <= 0) return minQty;
  const clamped = Math.min(Math.max(num, minQty), maxStock);
  return permiteFraccion ? Number(clamped.toFixed(4)) : Math.floor(clamped);
}

function matchesCartLine(item, productId, presentacionCodigo = null) {
  if (String(item.id) !== String(productId)) return false;
  if (!presentacionCodigo) return true;
  return String(item.presentacionCodigo || '') === String(presentacionCodigo);
}

/**
 * CartModel - Lógica de negocio del carrito:
 * soporte de múltiples presentaciones por producto, conversión a stock base,
 * fracciones (0.25kg), compra mínima, cupones e IVA 15%.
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
    const parsedFactor = Number(product.factorConversion);
    const factorConversion = Number.isFinite(parsedFactor) && parsedFactor > 0 ? parsedFactor : 1;
    const baseStock = Number(product.stock || 0);
    const maxStock = computeMaxPresentationStock(baseStock, factorConversion, permiteFraccion);
    const requested = quantity === null || quantity === undefined ? minQty : quantity;
    const qty = parseNormalizedQty(requested, permiteFraccion, minQty, maxStock || requested);

    const items = this.getItems();
    const productId = String(product.id || product.codigo);
    const presCode = product.presentacionCodigo ? String(product.presentacionCodigo) : null;
    const existingIdx = items.findIndex((i) => matchesCartLine(i, productId, presCode));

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
        stockBase: baseStock,
        factorConversion,
        precio: Number(product.precio),
        permiteFraccion,
        ventaMinima: minQty,
        unmCodigo: product.unmCodigo || product.unidad || items[existingIdx].unmCodigo || 'UND',
        presentacionCodigo: presCode || items[existingIdx].presentacionCodigo || null,
        presentacionDescripcion:
          product.presentacionDescripcion || items[existingIdx].presentacionDescripcion || null,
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
        stockBase: baseStock,
        factorConversion,
        permiteFraccion,
        ventaMinima: minQty,
        unmCodigo: product.unmCodigo || product.unidad || 'UND',
        presentacionCodigo: presCode,
        presentacionDescripcion: product.presentacionDescripcion || null,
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
      presentacionCodigo: savedItem.presentacionCodigo,
      items,
    };
  },

  updateQuantity(productId, quantity, presentacionCodigo = null) {
    const items = this.getItems();
    const idx = items.findIndex((i) => matchesCartLine(i, productId, presentacionCodigo));
    if (idx === -1) return { updated: false, items };

    const item = items[idx];
    const permiteFraccion = Boolean(item.permiteFraccion);
    const minQty = Number(item.ventaMinima || (permiteFraccion ? 0.25 : 1));
    const maxStock = Number(item.stock || 99);
    const parsed = permiteFraccion ? parseFloat(quantity) : parseInt(quantity, 10);

    if (Number.isNaN(parsed) || parsed <= 0) {
      const filtered = items.filter((i) => !matchesCartLine(i, productId, presentacionCodigo));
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

  removeItem(productId, presentacionCodigo = null) {
    const items = this.getItems();
    const target = items.find((i) => matchesCartLine(i, productId, presentacionCodigo)) || null;
    const filtered = items.filter((i) => !matchesCartLine(i, productId, presentacionCodigo));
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
    if (clean === 'FERRO10') {
      const coupon = {
        code: clean,
        percentage: 0.1,
        minAmount: 20,
        valid: true,
        description: '10% de Descuento (compra mín. $20)',
      };
      localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
      return { success: true, coupon, message: 'Cupón FERRO10 aplicado (compra mínima $20.00).' };
    }
    if (clean === 'DESCUENTO10') {
      const coupon = { code: clean, percentage: 0.1, minAmount: 0, valid: true, description: '10% de Descuento' };
      localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
      return { success: true, coupon, message: 'Cupón del 10% aplicado exitosamente.' };
    }
    if (clean === 'ENVIOGRATIS') {
      const coupon = { code: clean, percentage: 0.05, minAmount: 0, valid: true, description: '5% + Envío Gratis' };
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
    const minReq = Number(coupon?.minAmount || 0);
    const couponEligible = Boolean(coupon && coupon.valid && subtotal + 1e-9 >= minReq);
    const couponBelowMin = Boolean(coupon && coupon.valid && minReq > 0 && subtotal + 1e-9 < minReq);
    const discount = couponEligible ? subtotal * coupon.percentage : 0;
    const taxable = Math.max(0, subtotal - discount);
    const iva = taxable * 0.15;
    const shipping =
      deliveryType === 'RETIRO_TIENDA' ||
      taxable >= 50 ||
      taxable === 0 ||
      (couponEligible && coupon?.code === 'ENVIOGRATIS')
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
      couponBelowMin,
      couponMinAmount: minReq,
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
