import { useState, useCallback, useMemo } from 'react';
import { CartModel } from '../models/cart.model.js';
import { CartContext } from './contexts.js';
import { useToast } from './useAppContexts.js';

export function CartProvider({ children }) {
  const { showToast } = useToast();
  const [items, setItems] = useState(() => CartModel.getItems());
  const [coupon, setCoupon] = useState(() => CartModel.getAppliedCoupon());

  const addItem = useCallback(
    (product, quantity = null) => {
      const res = CartModel.addItem(product, quantity);
      setItems([...res.items]);
      if (showToast) {
        if (res.capped) {
          showToast(
            `Llegaste al límite de stock (${res.maxStock} ${res.unmCodigo || ''}) de ${res.nombre}`,
            'warning'
          );
        } else {
          showToast(
            `"${res.nombre}" agregado a tu carrito (${res.quantity} ${res.unmCodigo || 'und'}).`
          );
        }
      }
      return res;
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (productId, nextQty, presentacionCodigo = null) => {
      const res = CartModel.updateQuantity(productId, nextQty, presentacionCodigo);
      setItems([...res.items]);
      if (res.belowMin && showToast) {
        showToast(`La compra mínima para este producto es ${res.minQty}.`, 'warning');
      }
      return res;
    },
    [showToast]
  );

  const removeItem = useCallback(
    (productId, presentacionCodigo = null) => {
      const res = CartModel.removeItem(productId, presentacionCodigo);
      setItems([...res.items]);
      if (res.removed && showToast) {
        showToast(`"${res.removed.nombre}" eliminado del carrito.`);
      }
      return res;
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    CartModel.clearCart();
    setItems([]);
    setCoupon(null);
  }, []);

  const applyCoupon = useCallback((code) => {
    const res = CartModel.applyCoupon(code);
    if (res.success) {
      setCoupon(res.coupon);
    }
    return res;
  }, []);

  const getTotals = useCallback(
    (deliveryType = 'DOMICILIO') => CartModel.getTotals(deliveryType, items, coupon),
    [items, coupon]
  );

  const totalCount = useMemo(() => CartModel.getTotalCount(items), [items]);

  const value = useMemo(
    () => ({
      items,
      coupon,
      totalCount,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      getTotals,
      saveLastOrder: (order) => CartModel.saveLastOrder(order),
      getLastOrder: () => CartModel.getLastOrder(),
    }),
    [items, coupon, totalCount, addItem, updateQuantity, removeItem, clearCart, applyCoupon, getTotals]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
