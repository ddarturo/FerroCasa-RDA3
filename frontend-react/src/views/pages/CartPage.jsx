import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useCart, useToast } from '../../controllers/useAppContexts.js';

export default function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { items, coupon, updateQuantity, removeItem, clearCart, applyCoupon, getTotals } = useCart();
  const { showToast } = useToast();

  const [couponInput, setCouponInput] = useState(() => coupon?.code || '');
  const [couponFeedback, setCouponFeedback] = useState(null);

  const totals = getTotals();

  const handleCouponSubmit = (e) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback(res);
  };

  const handleProceedCheckout = () => {
    if (!isAuthenticated) {
      showToast('Debes iniciar sesión para confirmar tu pedido. Redirigiendo...', 'warning');
      navigate('/login?redirect=%2Fcheckout');
      return;
    }
    navigate('/checkout');
  };

  return (
    <>
      <nav aria-label="Miga de pan" className="breadcrumb-wrapper">
        <div className="container">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/">Inicio</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/catalogo">Catálogo</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Mi Carrito
            </li>
          </ol>
        </div>
      </nav>

      <div className="container py-4">
        <div className="mb-4">
          <span className="eyebrow">RESUMEN DE COMPRA</span>
          <h1 className="h2 text-navy mb-0">Tu Carrito de Compras</h1>
        </div>

        {items.length === 0 ? (
          <div className="card border-0 shadow-sm p-5 text-center bg-white rounded-3">
            <i className="bi bi-cart-x fs-1 text-muted mb-3" aria-hidden="true" />
            <h2 className="h4 text-navy">Tu carrito está vacío</h2>
            <p className="text-muted mb-4">
              Explora nuestras herramientas y materiales para comenzar tu compra.
            </p>
            <div>
              <Link to="/catalogo" className="btn btn-coral btn-lg">
                Ir al Catálogo
              </Link>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-8">
              {!isAuthenticated && (
                <div className="alert alert-warning d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                  <div>
                    <i className="bi bi-shield-lock-fill me-2" aria-hidden="true" />
                    <strong>Inicio de sesión requerido:</strong> Inicia sesión antes de finalizar tu compra.
                  </div>
                  <Link to="/login?redirect=%2Fcheckout" className="btn btn-sm btn-navy">
                    Ingresar Ahora
                  </Link>
                </div>
              )}

              <div className="card border-0 shadow-sm bg-white rounded-3 overflow-hidden">
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th scope="col">Producto</th>
                        <th scope="col" className="text-center">
                          Precio
                        </th>
                        <th scope="col" className="text-center">
                          Cantidad
                        </th>
                        <th scope="col" className="text-end">
                          Subtotal
                        </th>
                        <th scope="col" className="text-center">
                          Quitar
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => {
                        const allowsFraction = Boolean(item.permiteFraccion);
                        const minQty = Number(item.ventaMinima || (allowsFraction ? 0.25 : 1));
                        const stepQty = allowsFraction ? (minQty < 1 ? minQty : 0.25) : 1;
                        const unitLabel = item.unmCodigo || 'UND';
                        const presCode = item.presentacionCodigo || null;
                        return (
                          <tr key={`${item.id}::${presCode || 'STD'}`}>
                            <td>
                              <div className="cart-item-info">
                                <img src={item.imagen} alt="" className="cart-item-img" />
                                <div>
                                  <span className="product-cat">{item.categoria}</span>
                                  <h3 className="h6 mb-1">
                                    <Link
                                      to={`/producto/${encodeURIComponent(item.id)}`}
                                      className="text-navy text-decoration-none"
                                    >
                                      {item.nombre}
                                    </Link>
                                  </h3>
                                  {item.presentacionDescripcion && (
                                    <div>
                                      <small className="text-muted">
                                        {item.presentacionDescripcion}
                                      </small>
                                    </div>
                                  )}
                                  <small className="text-success">
                                    Stock máx: {item.stock} {unitLabel}
                                  </small>
                                  {allowsFraction && (
                                    <div>
                                      <small className="text-muted">
                                        Granel · Mín: {minQty} {unitLabel}
                                      </small>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="text-center fw-bold">
                              ${Number(item.precio).toFixed(2)}
                              <small className="text-muted fw-normal d-block">/ {unitLabel}</small>
                            </td>
                            <td className="text-center">
                              <div className="quantity-control">
                                <button
                                  type="button"
                                  className="quantity-btn"
                                  aria-label={`Disminuir cantidad de ${item.nombre}`}
                                  onClick={() =>
                                    updateQuantity(
                                      item.id,
                                      Number((Number(item.quantity) - stepQty).toFixed(4)),
                                      presCode
                                    )
                                  }
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  className="quantity-input"
                                  value={item.quantity}
                                  min={minQty}
                                  max={item.stock || 99}
                                  step={allowsFraction ? '0.01' : '1'}
                                  aria-label={`Cantidad de ${item.nombre}`}
                                  onChange={(e) => updateQuantity(item.id, e.target.value, presCode)}
                                />
                                <button
                                  type="button"
                                  className="quantity-btn"
                                  aria-label={`Aumentar cantidad de ${item.nombre}`}
                                  onClick={() =>
                                    updateQuantity(
                                      item.id,
                                      Number((Number(item.quantity) + stepQty).toFixed(4)),
                                      presCode
                                    )
                                  }
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            <td className="text-end fw-bold text-navy">
                              ${(Number(item.precio) * Number(item.quantity)).toFixed(2)}
                            </td>
                            <td className="text-center">
                              <button
                                type="button"
                                className="btn btn-link text-danger p-1"
                                aria-label={`Eliminar ${item.nombre}`}
                                onClick={() => removeItem(item.id, presCode)}
                              >
                                <i className="bi bi-trash fs-5" aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="card-footer bg-white d-flex justify-content-between flex-wrap gap-2 py-3">
                  <Link to="/catalogo" className="btn btn-outline-navy btn-sm">
                    Seguir Comprando
                  </Link>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => {
                      clearCart();
                      showToast('El carrito ha sido vaciado.');
                    }}
                  >
                    Vaciar Carrito
                  </button>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="order-summary-card">
                <h2 className="h5 text-navy pb-2 border-bottom mb-3">Resumen del Pedido</h2>

                <form className="mb-3" onSubmit={handleCouponSubmit}>
                  <label htmlFor="couponInput" className="form-label small fw-bold">
                    ¿Tienes un cupón? (Prueba FERRO10)
                  </label>
                  <div className="input-group input-group-sm">
                    <input
                      type="text"
                      className="form-control"
                      id="couponInput"
                      placeholder="FERRO10"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                    />
                    <button className="btn btn-navy" type="submit">
                      Aplicar
                    </button>
                  </div>
                  {couponFeedback && (
                    <div
                      className={`mt-1 small fw-bold ${couponFeedback.success ? 'text-success' : 'text-danger'}`}
                      role="status"
                    >
                      {couponFeedback.message}
                    </div>
                  )}
                  {totals.couponBelowMin && (
                    <div className="mt-1 small text-warning fw-bold" role="status">
                      El cupón activo requiere al menos ${Number(totals.couponMinAmount).toFixed(2)} en tu compra.
                    </div>
                  )}
                </form>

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
                  <span>Envío estimado:</span>
                  <strong>{totals.shipping === 0 ? 'Gratis' : `$${totals.shipping.toFixed(2)}`}</strong>
                </div>
                <div className="summary-row total-row">
                  <span>Total:</span>
                  <span style={{ color: 'var(--coral)' }}>${totals.total.toFixed(2)}</span>
                </div>

                <div className="d-grid mt-3">
                  <button
                    type="button"
                    className="btn btn-coral btn-lg"
                    onClick={handleProceedCheckout}
                  >
                    Continuar al Pago <i className="bi bi-arrow-right ms-1" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
