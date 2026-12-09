import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { OrderModel } from '../models/order.model.js';
import { StoreModel } from '../models/store.model.js';
import { SecurityModel } from '../models/security.model.js';
import { useAuth, useCart, useStore, useToast } from './useAppContexts.js';

function shortCityValue(cityStr) {
  return String(cityStr || 'Quito').split(',')[0].trim() || 'Quito';
}

export function useCheckoutController() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, coupon, getTotals, saveLastOrder, clearCart } = useCart();
  const { stores, cities, selectedStore, selectedCity, selectStoreOrCity } = useStore();
  const { showToast } = useToast();

  const [custName, setCustName] = useState(() => user?.nombre || '');
  const [custId, setCustId] = useState(() => user?.cedula || '');
  const [custEmail, setCustEmail] = useState(() => user?.email || '');
  const [custPhone, setCustPhone] = useState(() => user?.telefono || '');

  const [deliveryType, setDeliveryType] = useState('DOMICILIO');
  const [pickupStoreCode, setPickupStoreCode] = useState(() => selectedStore?.codigo || 'SUC-UIO1');
  const [shippingCity, setShippingCity] = useState(() => shortCityValue(selectedCity));
  const [shippingAddress, setShippingAddress] = useState(() => user?.direccion || '');
  const [shippingNotes, setShippingNotes] = useState('');
  const [savedHomeAddress, setSavedHomeAddress] = useState(() => user?.direccion || '');
  const [savedHomeNotes, setSavedHomeNotes] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('TARJETA');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      navigate('/catalogo', { replace: true });
    }
  }, [items.length, navigate]);

  // Sincronizar tienda seleccionada cuando el usuario activa Retiro en Tienda
  const activePickupStore = useMemo(
    () => StoreModel.findStoreByCode(pickupStoreCode, stores) || selectedStore || stores[0],
    [pickupStoreCode, stores, selectedStore]
  );

  const cityOptions = useMemo(() => {
    const seen = new Set();
    const list = [];
    cities.forEach((c) => {
      const fullName = String(c.nombre || '').trim();
      if (!fullName) return;
      const val = shortCityValue(fullName);
      if (seen.has(val.toLowerCase())) return;
      seen.add(val.toLowerCase());
      list.push({
        value: val,
        label: c.provincia && !fullName.includes(c.provincia) ? `${fullName} (${c.provincia})` : fullName,
      });
    });
    if (!seen.has('santo domingo')) {
      list.push({ value: 'Santo Domingo', label: 'Santo Domingo' });
    }
    return list;
  }, [cities]);

  const applyPickupStoreFields = useCallback((store) => {
    if (!store) return;
    setPickupStoreCode(store.codigo);
    setShippingCity(shortCityValue(store.ciudad));
    setShippingAddress(`${store.descripcion} - ${store.direccion}`);
    setShippingNotes(`Retiro en tienda: ${store.descripcion} (${store.horario || 'Horario comercial'})`);
    setFieldErrors((prev) => ({ ...prev, shippingAddress: undefined }));
  }, []);

  const handleDeliveryTypeChange = useCallback(
    (nextType) => {
      if (nextType === 'RETIRO_TIENDA' && deliveryType === 'DOMICILIO') {
        setSavedHomeAddress(shippingAddress);
        setSavedHomeNotes(shippingNotes);
        const preferred = selectedStore || StoreModel.findStoreByCity(selectedCity, stores);
        applyPickupStoreFields(preferred);
      } else if (nextType === 'DOMICILIO' && deliveryType === 'RETIRO_TIENDA') {
        setShippingAddress(savedHomeAddress);
        setShippingNotes(savedHomeNotes);
        setShippingCity(shortCityValue(selectedCity));
      }
      setDeliveryType(nextType);
    },
    [
      deliveryType,
      shippingAddress,
      shippingNotes,
      selectedStore,
      selectedCity,
      stores,
      applyPickupStoreFields,
      savedHomeAddress,
      savedHomeNotes,
    ]
  );

  const handlePickupStoreChange = useCallback(
    (code) => {
      const store = selectStoreOrCity({ codigo: code, silent: true });
      applyPickupStoreFields(store);
    },
    [selectStoreOrCity, applyPickupStoreFields]
  );

  const handleAddressChange = useCallback(
    (val) => {
      setShippingAddress(val);
      if (deliveryType === 'DOMICILIO') setSavedHomeAddress(val);
    },
    [deliveryType]
  );

  const handleNotesChange = useCallback(
    (val) => {
      setShippingNotes(val);
      if (deliveryType === 'DOMICILIO') setSavedHomeNotes(val);
    },
    [deliveryType]
  );

  const totals = useMemo(() => getTotals(deliveryType), [getTotals, deliveryType]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setApiError('');
      const errs = {};

      if (custName.trim().length < 3) errs.custName = 'Ingresa un nombre válido (mínimo 3 letras).';
      if (!SecurityModel.validateCedulaOrRuc(custId)) {
        errs.custId = 'Ingresa una cédula (10 dígitos) o RUC válido (13 dígitos).';
      }
      if (!SecurityModel.validateEmail(custEmail)) {
        errs.custEmail = 'Ingresa un correo electrónico válido.';
      }
      if (!SecurityModel.validatePhone(custPhone)) {
        errs.custPhone = 'Ingresa un teléfono celular válido.';
      }
      if (shippingAddress.trim().length < 4) {
        errs.shippingAddress = 'Ingresa tu dirección de entrega.';
      }
      if (!acceptTerms) {
        errs.acceptTerms = 'Debes aceptar los términos para continuar.';
      }

      setFieldErrors(errs);
      if (Object.keys(errs).length > 0) return;

      setSubmitting(true);
      try {
        const chosenStore =
          deliveryType === 'RETIRO_TIENDA'
            ? activePickupStore
            : StoreModel.findStoreByCity(shippingCity, stores);

        const orderPayload = {
          items: items.map((i) => ({
            productoId: i.id,
            presentacionCodigo: i.presentacionCodigo || undefined,
            cantidad: i.quantity,
          })),
          tipoEntrega: deliveryType,
          metodoPago: paymentMethod,
          cupon: coupon?.code || null,
          ciudad: shippingCity,
          sucursalCodigo: chosenStore?.codigo || undefined,
          direccion: shippingAddress.trim(),
          notas: shippingNotes.trim() || undefined,
        };

        const created = await OrderModel.createOrder(orderPayload);
        saveLastOrder(created);
        clearCart();
        showToast(`Pedido ${created.orderNumber} confirmado correctamente.`);
        navigate(`/confirmacion?order=${encodeURIComponent(created.orderNumber)}`);
      } catch (err) {
        setApiError(err.message);
        showToast(err.message, 'error');
      } finally {
        setSubmitting(false);
      }
    },
    [
      custName,
      custId,
      custEmail,
      custPhone,
      shippingAddress,
      acceptTerms,
      deliveryType,
      activePickupStore,
      shippingCity,
      stores,
      items,
      paymentMethod,
      coupon,
      shippingNotes,
      saveLastOrder,
      clearCart,
      showToast,
      navigate,
    ]
  );

  return {
    items,
    totals,
    stores,
    cityOptions,
    activePickupStore,
    custName,
    setCustName,
    custId,
    setCustId,
    custEmail,
    setCustEmail,
    custPhone,
    setCustPhone,
    deliveryType,
    handleDeliveryTypeChange,
    pickupStoreCode,
    handlePickupStoreChange,
    shippingCity,
    setShippingCity,
    shippingAddress,
    handleAddressChange,
    shippingNotes,
    handleNotesChange,
    paymentMethod,
    setPaymentMethod,
    acceptTerms,
    setAcceptTerms,
    fieldErrors,
    apiError,
    submitting,
    handleSubmit,
  };
}
