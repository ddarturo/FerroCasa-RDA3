import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProductModel } from '../models/product.model.js';
import { computeMaxPresentationStock } from '../models/cart.model.js';
import { useCart } from './useAppContexts.js';

export function useProductDetailController(productId) {
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedPresCode, setSelectedPresCode] = useState('');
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
        const firstPres = prod.presentaciones?.[0] || null;
        setSelectedPresCode(firstPres?.codigo || prod.presentacionCodigo || '');
        const allowsFrac = Boolean(
          firstPres ? firstPres.permiteFraccion : prod.permiteFraccion || prod.esGranel
        );
        const minQ = Number(firstPres?.ventaMinima || prod.ventaMinima || (allowsFrac ? 0.25 : 1));
        setQuantity(String(minQ));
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

  const presentations = useMemo(() => product?.presentaciones || [], [product]);

  const activePresentation = useMemo(
    () => presentations.find((pr) => pr.codigo === selectedPresCode) || presentations[0] || null,
    [presentations, selectedPresCode]
  );

  const activePrice = activePresentation
    ? Number(activePresentation.precioVenta)
    : Number(product?.precio || 0);
  const activeOldPrice = activePresentation
    ? activePresentation.precioAnterior
    : product?.precioAnterior;
  const allowsFraction = Boolean(
    activePresentation
      ? activePresentation.permiteFraccion
      : product?.permiteFraccion || product?.esGranel
  );
  const minQty = Number(
    activePresentation?.ventaMinima || product?.ventaMinima || (allowsFraction ? 0.25 : 1)
  );
  const stepQty = allowsFraction ? (minQty < 1 ? minQty : 0.25) : 1;
  const unitLabel = activePresentation?.unmCodigo || product?.unmCodigo || product?.unidad || 'und';
  const factorConversion = Number(activePresentation?.factorConversion || 1) > 0
    ? Number(activePresentation?.factorConversion || 1)
    : 1;
  const effectiveMaxStock = computeMaxPresentationStock(
    product?.stock || 0,
    factorConversion,
    allowsFraction
  );

  const handlePresentationChange = useCallback(
    (newCode) => {
      setSelectedPresCode(newCode);
      const nextPres = presentations.find((pr) => pr.codigo === newCode) || null;
      const nextFrac = Boolean(
        nextPres ? nextPres.permiteFraccion : product?.permiteFraccion || product?.esGranel
      );
      const nextMin = Number(nextPres?.ventaMinima || (nextFrac ? 0.25 : 1));
      setQuantity(String(nextMin));
      setQtyError('');
    },
    [presentations, product]
  );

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
    if (raw > effectiveMaxStock) {
      setQtyError(`Stock máximo disponible: ${effectiveMaxStock} ${unitLabel}.`);
      setQuantity(String(Math.max(minQty, effectiveMaxStock)));
      return null;
    }
    setQtyError('');
    return allowsFraction ? Number(raw.toFixed(4)) : Math.floor(raw);
  }, [product, allowsFraction, quantity, minQty, unitLabel, effectiveMaxStock]);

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
    const next = Math.min(effectiveMaxStock, val + stepQty);
    setQuantity(String(allowsFraction ? Number(next.toFixed(4)) : Math.floor(next)));
    setQtyError('');
  }, [product, allowsFraction, quantity, minQty, stepQty, effectiveMaxStock]);

  const buildCartPayload = useCallback(() => {
    if (!product) return null;
    return {
      ...product,
      precio: activePrice,
      unmCodigo: unitLabel,
      permiteFraccion: allowsFraction,
      ventaMinima: minQty,
      factorConversion,
      presentacionCodigo: activePresentation?.codigo || product.presentacionCodigo || null,
      presentacionDescripcion: activePresentation?.descripcion || null,
    };
  }, [product, activePrice, unitLabel, allowsFraction, minQty, factorConversion, activePresentation]);

  const handleAddToCart = useCallback(() => {
    const valid = validateAndReadQty();
    const payload = buildCartPayload();
    if (valid !== null && payload) {
      addItem(payload, valid);
    }
  }, [validateAndReadQty, buildCartPayload, addItem]);

  const handleBuyNow = useCallback(() => {
    const valid = validateAndReadQty();
    const payload = buildCartPayload();
    if (valid !== null && payload) {
      addItem(payload, valid);
      navigate('/carrito');
    }
  }, [validateAndReadQty, buildCartPayload, addItem, navigate]);

  return {
    product,
    related,
    loading,
    error,
    presentations,
    activePresentation,
    selectedPresCode,
    handlePresentationChange,
    activePrice,
    activeOldPrice,
    factorConversion,
    effectiveMaxStock,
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
