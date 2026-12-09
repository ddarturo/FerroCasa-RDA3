import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProductModel } from '../models/product.model.js';
import { useCart } from './useAppContexts.js';

export function useProductDetailController(productId) {
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState('1');
  const [qtyError, setQtyError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const prod = await ProductModel.getById(productId || 'HER-001');
        if (!active) return;
        setProduct(prod);
        const allowsFraction = Boolean(prod.permiteFraccion || prod.esGranel);
        const minQty = Number(prod.ventaMinima || (allowsFraction ? 0.25 : 1));
        setQuantity(String(minQty));
        setQtyError('');

        const all = await ProductModel.list({ page: 1, limit: 6, onlyStock: true });
        if (active) {
          setRelated(all.items.filter((p) => p.codigo !== prod.codigo).slice(0, 3));
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [productId]);

  const allowsFraction = Boolean(product?.permiteFraccion || product?.esGranel);
  const minQty = Number(product?.ventaMinima || (allowsFraction ? 0.25 : 1));
  const stepQty = allowsFraction ? (minQty < 1 ? minQty : 0.25) : 1;
  const unitLabel = product?.unmCodigo || product?.unidad || 'und';

  const validateAndReadQty = useCallback(() => {
    if (!product) return null;
    const raw = allowsFraction ? parseFloat(quantity) : parseInt(quantity, 10);
    if (Number.isNaN(raw) || raw < minQty) {
      setQtyError(`La compra mínima es ${minQty} ${unitLabel}.`);
      setQuantity(String(minQty));
      return null;
    }
    if (!allowsFraction && !Number.isInteger(Number(quantity))) {
      setQtyError('Este producto solo admite unidades enteras.');
      setQuantity(String(Math.max(minQty, Math.floor(raw))));
      return null;
    }
    if (raw > product.stock) {
      setQtyError(`Stock máximo disponible: ${product.stock} ${unitLabel}.`);
      setQuantity(String(product.stock));
      return null;
    }
    setQtyError('');
    return allowsFraction ? Number(raw.toFixed(4)) : Math.floor(raw);
  }, [product, allowsFraction, quantity, minQty, unitLabel]);

  const decreaseQty = useCallback(() => {
    if (!product) return;
    const val = allowsFraction ? parseFloat(quantity) || minQty : parseInt(quantity, 10) || minQty;
    const next = Math.max(minQty, val - stepQty);
    setQuantity(String(allowsFraction ? Number(next.toFixed(4)) : Math.floor(next)));
    setQtyError('');
  }, [product, allowsFraction, quantity, minQty, stepQty]);

  const increaseQty = useCallback(() => {
    if (!product) return;
    const val = allowsFraction ? parseFloat(quantity) || minQty : parseInt(quantity, 10) || minQty;
    const next = Math.min(product.stock, val + stepQty);
    setQuantity(String(allowsFraction ? Number(next.toFixed(4)) : Math.floor(next)));
    setQtyError('');
  }, [product, allowsFraction, quantity, minQty, stepQty]);

  const handleAddToCart = useCallback(() => {
    const valid = validateAndReadQty();
    if (valid !== null && product) {
      addItem(product, valid);
    }
  }, [validateAndReadQty, product, addItem]);

  const handleBuyNow = useCallback(() => {
    const valid = validateAndReadQty();
    if (valid !== null && product) {
      addItem(product, valid);
      navigate('/carrito');
    }
  }, [validateAndReadQty, product, addItem, navigate]);

  return {
    product,
    related,
    loading,
    error,
    quantity,
    setQuantity,
    qtyError,
    allowsFraction,
    minQty,
    unitLabel,
    decreaseQty,
    increaseQty,
    validateAndReadQty,
    handleAddToCart,
    handleBuyNow,
  };
}
