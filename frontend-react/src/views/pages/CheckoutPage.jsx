import { Link } from 'react-router-dom';
import { useCheckoutController } from '../../controllers/useCheckoutController.js';

export default function CheckoutPage() {
  const {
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
  } = useCheckoutController();

  return (
    <>
      <nav aria-label="Miga de pan" className="breadcrumb-wrapper">
        <div className="container">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/">Inicio</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/carrito">Carrito</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Finalizar Compra
            </li>
          </ol>
        </div>
      </nav>

      <div className="container py-4">
        <div className="mb-4">
          <span className="eyebrow">PAGO Y FACTURACIÓN ELECTRÓNICA</span>
          <h1 className="h2 text-navy mb-0">Finalizar Compra</h1>
        </div>

        <div className="row g-4">
          <div className="col-lg-7">
            <form onSubmit={handleSubmit} noValidate aria-label="Formulario de facturación y despacho">
              {/* Bloque 1: Datos del cliente */}
              <div className="card border-0 shadow-sm p-4 bg-white rounded-3 mb-4">
                <h2 className="h5 pb-2 border-bottom text-navy mb-3">
                  <i className="bi bi-person-lines-fill me-2" style={{ color: 'var(--coral)' }} aria-hidden="true" />
                  1. Datos de Facturación
                </h2>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="custName" className="form-label">
                      Nombres y Apellidos *
                    </label>
                    <input
                      type="text"
                      id="custName"
                      className={`form-control ${fieldErrors.custName ? 'is-invalid' : ''}`}
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                    />
                    {fieldErrors.custName && <div className="invalid-feedback">{fieldErrors.custName}</div>}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="custId" className="form-label">
                      Cédula o RUC *
                    </label>
                    <input
                      type="text"
                      id="custId"
                      className={`form-control ${fieldErrors.custId ? 'is-invalid' : ''}`}
                      value={custId}
                      onChange={(e) => setCustId(e.target.value)}
                    />
                    {fieldErrors.custId && <div className="invalid-feedback">{fieldErrors.custId}</div>}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="custEmail" className="form-label">
                      Correo Electrónico *
                    </label>
                    <input
                      type="email"
                      id="custEmail"
                      className={`form-control ${fieldErrors.custEmail ? 'is-invalid' : ''}`}
                      value={custEmail}
                      onChange={(e) => setCustEmail(e.target.value)}
                    />
                    {fieldErrors.custEmail && <div className="invalid-feedback">{fieldErrors.custEmail}</div>}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="custPhone" className="form-label">
                      Teléfono Celular *
                    </label>
                    <input
                      type="tel"
                      id="custPhone"
                      className={`form-control ${fieldErrors.custPhone ? 'is-invalid' : ''}`}
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                    />
                    {fieldErrors.custPhone && <div className="invalid-feedback">{fieldErrors.custPhone}</div>}
                  </div>
                </div>
              </div>

              {/* Bloque 2: Entrega y Autocompletado de Tienda */}
              <div className="card border-0 shadow-sm p-4 bg-white rounded-3 mb-4">
                <h2 className="h5 pb-2 border-bottom text-navy mb-3">
                  <i className="bi bi-geo-alt-fill me-2" style={{ color: 'var(--coral)' }} aria-hidden="true" />
                  2. Modalidad y Dirección de Entrega
                </h2>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="deliveryType" className="form-label">
                      Modalidad de Entrega *
                    </label>
                    <select
                      id="deliveryType"
                      className="form-select"
                      value={deliveryType}
                      onChange={(e) => handleDeliveryTypeChange(e.target.value)}
                    >
                      <option value="DOMICILIO">Envío a Domicilio / Obra</option>
                      <option value="RETIRO_TIENDA">Retiro en Tienda (Gratis)</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="shippingCity" className="form-label">
                      {deliveryType === 'RETIRO_TIENDA' ? 'Ciudad de la Tienda *' : 'Ciudad de Destino *'}
                    </label>
                    <select
                      id="shippingCity"
                      className="form-select"
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                    >
                      {cityOptions.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {deliveryType === 'RETIRO_TIENDA' && (
                    <div className="col-12" id="pickupStoreGroup">
                      <label htmlFor="pickupStore" className="form-label">
                        Tienda / Sucursal Seleccionada para Retiro *
                      </label>
                      <select
                        id="pickupStore"
                        className="form-select"
                        value={pickupStoreCode}
                        onChange={(e) => handlePickupStoreChange(e.target.value)}
                      >
                        {stores.map((s) => (
                          <option key={s.codigo} value={s.codigo}>
                            {s.descripcion} ({s.ciudad})
                          </option>
                        ))}
                      </select>

                      {activePickupStore && (
                        <div className="alert alert-success py-2 px-3 mt-2 mb-0 small d-flex align-items-start gap-2" role="status">
                          <i className="bi bi-shop-window fs-5" aria-hidden="true" />
                          <div>
                            <div className="fw-bold text-dark">
                              {activePickupStore.descripcion}{' '}
                              <span className="badge bg-success ms-1">Tienda seleccionada</span>
                            </div>
                            <div>
                              {activePickupStore.direccion} · {activePickupStore.ciudad}
                            </div>
                            <div className="text-muted">
                              {activePickupStore.horario || 'Lun-Sáb 08:30 - 18:30'} · Tel:{' '}
                              {activePickupStore.telefono}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="col-md-12">
                    <label htmlFor="shippingAddress" className="form-label">
                      {deliveryType === 'RETIRO_TIENDA'
                        ? 'Dirección de la Tienda Seleccionada *'
                        : 'Calle Principal y Número *'}
                    </label>
                    <input
                      type="text"
                      id="shippingAddress"
                      className={`form-control ${deliveryType === 'RETIRO_TIENDA' ? 'bg-light' : ''} ${
                        fieldErrors.shippingAddress ? 'is-invalid' : ''
                      }`}
                      readOnly={deliveryType === 'RETIRO_TIENDA'}
                      value={shippingAddress}
                      onChange={(e) => handleAddressChange(e.target.value)}
                    />
                    {fieldErrors.shippingAddress && (
                      <div className="invalid-feedback">{fieldErrors.shippingAddress}</div>
                    )}
                  </div>

                  <div className="col-12">
                    <label htmlFor="shippingNotes" className="form-label">
                      {deliveryType === 'RETIRO_TIENDA'
                        ? 'Indicaciones para Retiro en Tienda'
                        : 'Referencia u Horario de Recepción'}
                    </label>
                    <input
                      type="text"
                      id="shippingNotes"
                      className="form-control"
                      value={shippingNotes}
                      onChange={(e) => handleNotesChange(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Bloque 3: Método de pago */}
              <div className="card border-0 shadow-sm p-4 bg-white rounded-3 mb-4">
                <h2 className="h5 pb-2 border-bottom text-navy mb-3">
                  <i className="bi bi-credit-card-2-front-fill me-2" style={{ color: 'var(--coral)' }} aria-hidden="true" />
                  3. Método de Pago
                </h2>

                <div className="d-flex flex-column gap-2 mb-3">
                  {[
                    { id: 'TARJETA', label: 'Tarjeta de Crédito / Débito (Visa / Mastercard)', icon: 'bi-credit-card' },
                    { id: 'TRANSFERENCIA', label: 'Transferencia Bancaria Directa', icon: 'bi-bank' },
                    { id: 'CONTRAENTREGA', label: 'Pago Contraentrega en Efectivo', icon: 'bi-cash-stack' },
                  ].map((pm) => (
                    <label
                      key={pm.id}
                      className="form-check p-3 border rounded-3 bg-light d-flex justify-content-between align-items-center"
                    >
                      <span>
                        <input
                          className="form-check-input me-2"
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === pm.id}
                          onChange={() => setPaymentMethod(pm.id)}
                        />
                        <strong>{pm.label}</strong>
                      </span>
                      <i className={`bi ${pm.icon} fs-5 text-navy`} aria-hidden="true" />
                    </label>
                  ))}
                </div>

                <div className="form-check">
                  <input
                    className={`form-check-input ${fieldErrors.acceptTerms ? 'is-invalid' : ''}`}
                    type="checkbox"
                    id="acceptTerms"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                  />
                  <label className="form-check-label small" htmlFor="acceptTerms">
                    Acepto los términos de servicio, garantías y políticas de privacidad de FerroCasa S.A.
                  </label>
                  {fieldErrors.acceptTerms && (
                    <div className="invalid-feedback d-block">{fieldErrors.acceptTerms}</div>
                  )}
                </div>
              </div>

              {apiError && (
                <div className="alert alert-danger mb-3" role="alert">
                  {apiError}
                </div>
              )}

              <div className="d-grid">
                <button type="submit" className="btn btn-coral btn-lg" disabled={submitting}>
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                      Procesando Pedido...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-circle-fill me-2" aria-hidden="true" /> Confirmar Pedido y Facturar
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="col-lg-5">
            <div className="order-summary-card sticky-top" style={{ top: '100px' }}>
              <h2 className="h5 pb-2 border-bottom text-navy mb-3">Detalle de tu Compra</h2>

              <div className="mb-3" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                {items.map((item) => (
                  <div
                    key={`${item.id}::${item.presentacionCodigo || 'STD'}`}
                    className="d-flex align-items-center gap-2 mb-2 pb-2 border-bottom"
                  >
                    <img
                      src={item.imagen}
                      alt=""
                      style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '4px' }}
                    />
                    <div className="flex-grow-1 small">
                      <strong className="d-block text-navy text-truncate" style={{ maxWidth: '200px' }}>
                        {item.nombre}
                      </strong>
                      <span className="text-muted">
                        {item.quantity} {item.unmCodigo || 'und'} x ${Number(item.precio).toFixed(2)}
                      </span>
                    </div>
                    <strong className="text-navy small">
                      ${(Number(item.quantity) * Number(item.precio)).toFixed(2)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="summary-row">
                <span>Subtotal:</span>
                <strong>${totals.subtotal.toFixed(2)}</strong>
              </div>
              {totals.discount > 0 && (
                <div className="summary-row text-success">
                  <span>Descuento:</span>
                  <strong>-${totals.discount.toFixed(2)}</strong>
                </div>
              )}
              <div className="summary-row">
                <span>IVA (15%):</span>
                <strong>${totals.iva.toFixed(2)}</strong>
              </div>
              <div className="summary-row">
                <span>Costo de Envío:</span>
                <strong>{totals.shipping === 0 ? 'Gratis' : `$${totals.shipping.toFixed(2)}`}</strong>
              </div>
              <div className="summary-row total-row">
                <span>Total a Pagar:</span>
                <span style={{ color: 'var(--coral)' }}>${totals.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
