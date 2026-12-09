import { describe, it, expect, beforeEach } from 'vitest';
import { CartModel } from '../models/cart.model.js';

const GRANEL_PRODUCT = {
  codigo: 'CON-004',
  nombre: 'Clavo de Acero 2" a Granel',
  precio: 4.5,
  stock: 50,
  permiteFraccion: true,
  ventaMinima: 0.25,
  unmCodigo: 'KG',
  presentacionCodigo: 'PRES-CON004-KG',
};

const UNIT_PRODUCT = {
  codigo: 'HER-001',
  nombre: 'Taladro Percutor 750W',
  precio: 85.0,
  stock: 10,
  permiteFraccion: false,
  ventaMinima: 1,
  unmCodigo: 'UND',
};

describe('CartModel (Fracciones, Mínimos, Cupones e IVA 15%)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('permite agregar producto fraccionado desde su compra mínima (0.25 kg)', () => {
    const res = CartModel.addItem(GRANEL_PRODUCT, 0.25);
    expect(res.added).toBe(true);
    expect(res.quantity).toBe(0.25);
    expect(res.items[0].unmCodigo).toBe('KG');
    expect(res.items[0].presentacionCodigo).toBe('PRES-CON004-KG');
  });

  it('ajusta cantidades por debajo de la compra mínima al mínimo permitido', () => {
    CartModel.addItem(GRANEL_PRODUCT, 1);
    const updateRes = CartModel.updateQuantity('CON-004', 0.1);
    expect(updateRes.updated).toBe(true);
    expect(updateRes.belowMin).toBe(true);
    expect(updateRes.quantity).toBe(0.25);
  });

  it('trunca a enteros para productos no fraccionables y limita al stock disponible', () => {
    const res = CartModel.addItem(UNIT_PRODUCT, 15);
    expect(res.capped).toBe(true);
    expect(res.quantity).toBe(10);

    const fractionalAttempt = CartModel.addItem({ ...UNIT_PRODUCT, codigo: 'HER-002' }, 2.7);
    expect(fractionalAttempt.quantity).toBe(2);
  });

  it('aplica cupón FERRO10, IVA 15% y envío gratis al elegir RETIRO_TIENDA', () => {
    CartModel.addItem({ ...UNIT_PRODUCT, precio: 100 }, 1); // $100.00
    const couponRes = CartModel.applyCoupon('FERRO10');
    expect(couponRes.success).toBe(true);

    const pickupTotals = CartModel.getTotals('RETIRO_TIENDA');
    expect(pickupTotals.subtotal).toBe(100);
    expect(pickupTotals.discount).toBe(10);
    expect(pickupTotals.iva).toBe(13.5); // 90 * 0.15
    expect(pickupTotals.shipping).toBe(0);
    expect(pickupTotals.total).toBe(103.5);
  });

  it('cobra envío de $5.00 en DOMICILIO cuando la compra gravable es menor a $50', () => {
    CartModel.addItem(GRANEL_PRODUCT, 1); // $4.50
    const homeTotals = CartModel.getTotals('DOMICILIO');
    expect(homeTotals.shipping).toBe(5);
    expect(homeTotals.subtotal).toBe(4.5);
  });

  it('mantiene presentaciones distintas del mismo producto por separado y convierte stock según factorConversion', () => {
    const granelKg = {
      ...GRANEL_PRODUCT,
      stock: 80,
      factorConversion: 1,
      presentacionCodigo: 'PRP-CON-004',
      presentacionDescripcion: 'Por Kilogramo (KG)',
    };
    const saco25Kg = {
      ...GRANEL_PRODUCT,
      stock: 80,
      precio: 40,
      permiteFraccion: false,
      ventaMinima: 1,
      unmCodigo: 'SACO',
      factorConversion: 25,
      presentacionCodigo: 'PRP-CON004-S25',
      presentacionDescripcion: 'Saco Completo 25 KG',
    };

    const r1 = CartModel.addItem(granelKg, 0.5);
    const r2 = CartModel.addItem(saco25Kg, 5); // 80 / 25 = máx 3 sacos

    expect(r1.items).toHaveLength(1);
    expect(r2.items).toHaveLength(2);
    expect(r2.capped).toBe(true);
    expect(r2.quantity).toBe(3);

    CartModel.updateQuantity('CON-004', 2, 'PRP-CON004-S25');
    const itemsAfterUpdate = CartModel.getItems();
    expect(itemsAfterUpdate.find((i) => i.presentacionCodigo === 'PRP-CON-004').quantity).toBe(0.5);
    expect(itemsAfterUpdate.find((i) => i.presentacionCodigo === 'PRP-CON004-S25').quantity).toBe(2);
  });

  it('no aplica descuento de FERRO10 si el subtotal es menor a $20.00', () => {
    CartModel.addItem(GRANEL_PRODUCT, 1); // $4.50
    CartModel.applyCoupon('FERRO10');
    const totals = CartModel.getTotals('DOMICILIO');
    expect(totals.couponBelowMin).toBe(true);
    expect(totals.couponMinAmount).toBe(20);
    expect(totals.discount).toBe(0);
  });
});
