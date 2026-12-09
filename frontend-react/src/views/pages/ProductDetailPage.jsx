import { Link, useParams } from 'react-router-dom';
import { useProductDetailController } from '../../controllers/useProductDetailController.js';
import { useCart } from '../../controllers/useAppContexts.js';
import { ProductCard } from '../components/ProductCard.jsx';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const {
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
  } = useProductDetailController(id);

  if (loading) {
    return (
      <div className="container py-5 text-center" role="status">
        <div className="spinner-border text-navy" aria-hidden="true" />
        <p className="mt-3 text-muted">Cargando ficha técnica...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden="true" />
          {error || 'Producto no encontrado.'}{' '}
          <Link to="/catalogo" className="alert-link">
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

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
              {product.nombre}
            </li>
          </ol>
        </div>
      </nav>

      <div className="container py-4">
        <div className="row g-5">
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm p-4 bg-white rounded-3">
              <div
                className="position-relative overflow-hidden rounded bg-light"
                style={{ minHeight: '420px', display: 'grid', placeItems: 'center' }}
              >
                {product.badge && <span className={`badge-tag ${product.badge}`}>{product.badge}</span>}
                <img
                  src={product.imagen}
                  alt={`Imagen detallada de ${product.nombre}`}
                  className="img-fluid"
                  style={{ maxHeight: '380px', objectFit: 'contain' }}
                />
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <span className="eyebrow">
              {product.categoria} · MARCA: {product.marca}
            </span>
            <h1 className="h2 mb-2 text-navy">{product.nombre}</h1>
            <p className="text-muted small mb-2">
              Código SKU: <strong>{product.codigo}</strong> · Unidad: <strong>{unitLabel}</strong>
            </p>

            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="stars text-warning fs-5" aria-hidden="true">
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-half" />
              </div>
              <span className="fw-bold">{Number(product.calificacion || 4.5).toFixed(1)}</span>
              <span className="text-muted">(Producto verificado)</span>
            </div>

            <div className="p-3 bg-light rounded-3 mb-4 d-flex flex-wrap align-items-baseline gap-3">
              <span className="display-6 fw-bold text-navy" style={{ fontFamily: 'var(--font-display)' }}>
                ${Number(activePrice).toFixed(2)}{' '}
                <small className="fs-6 text-muted fw-normal">/ {unitLabel}</small>
              </span>
              {activeOldPrice && (
                <span className="fs-5 text-muted text-decoration-line-through">
                  ${Number(activeOldPrice).toFixed(2)}
                </span>
              )}
              <span className="badge bg-success-subtle text-success border border-success-subtle">
                IVA 15% desglosado en checkout
              </span>
            </div>

            <p className="lead mb-4" style={{ fontSize: '1.05rem' }}>
              {product.descripcion}
            </p>

            {presentations.length > 1 ? (
              <div className="mb-4 p-3 rounded-3 border bg-white shadow-sm">
                <label htmlFor="productPresentationSelect" className="form-label fw-bold text-navy small mb-1">
                  <i className="bi bi-boxes me-1" style={{ color: 'var(--coral)' }} aria-hidden="true" />
                  Presentación / Forma de Venta:
                </label>
                <select
                  id="productPresentationSelect"
                  className="form-select"
                  value={selectedPresCode}
                  onChange={(e) => handlePresentationChange(e.target.value)}
                >
                  {presentations.map((pr) => (
                    <option key={pr.codigo} value={pr.codigo}>
                      {pr.descripcion} ({pr.unmCodigo}) — ${Number(pr.precioVenta).toFixed(2)}
                    </option>
                  ))}
                </select>
                {factorConversion !== 1 && (
                  <small className="text-muted d-block mt-1">
                    Equivalencia en bodega: <strong>1 {unitLabel}</strong> ={' '}
                    <strong>{factorConversion} {product.unmCodigo}</strong> (código{' '}
                    <code>{activePresentation?.codigo}</code>).
                  </small>
                )}
              </div>
            ) : (
              activePresentation && (
                <p className="small text-muted mb-3">
                  Presentación activa: <strong>{activePresentation.descripcion}</strong> (
                  <code>{activePresentation.codigo}</code>)
                </p>
              )
            )}

            <div className="mb-3">
              <div
                className={`d-flex align-items-center gap-2 ${effectiveMaxStock > 0 ? 'text-success' : 'text-danger'} fw-bold`}
              >
                <i className="bi bi-box-seam-fill fs-5" aria-hidden="true" />
                <span>
                  {effectiveMaxStock > 0
                    ? `En stock: ${effectiveMaxStock} ${unitLabel} disponibles${
                        factorConversion !== 1 ? ` (${product.stock} ${product.unmCodigo} en bodega)` : ''
                      }`
                    : `Stock insuficiente para esta presentación (${product.stock} ${product.unmCodigo} en bodega)`}
                </span>
              </div>

              {allowsFraction ? (
                <div className="alert alert-info py-2 px-3 mt-2 mb-0 small" role="status">
                  <i className="bi bi-calculator me-1" aria-hidden="true" />
                  <strong>Venta fraccionada / a granel:</strong> puedes ingresar decimales (ej.{' '}
                  <code>{minQty}</code> {unitLabel}). Compra mínima:{' '}
                  <strong>
                    {minQty} {unitLabel}
                  </strong>
                  .
                </div>
              ) : (
                minQty > 1 && (
                  <div className="small text-muted mt-1">
                    Compra mínima:{' '}
                    <strong>
                      {minQty} {unitLabel}
                    </strong>{' '}
                    (solo enteros).
                  </div>
                )
              )}
            </div>

            <div className="d-flex flex-wrap gap-3 align-items-end mb-4">
              <div>
                <label htmlFor="productQuantityInput" className="form-label small fw-bold mb-1">
                  Cantidad ({unitLabel}):
                </label>
                <div className="quantity-control">
                  <button
                    type="button"
                    className="quantity-btn"
                    aria-label="Disminuir cantidad"
                    onClick={decreaseQty}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    id="productQuantityInput"
                    className="quantity-input"
                    value={quantity}
                    min={minQty}
                    max={Math.max(minQty, effectiveMaxStock)}
                    step={allowsFraction ? '0.01' : '1'}
                    readOnly={!allowsFraction}
                    onChange={(e) => setQuantity(e.target.value)}
                    onBlur={validateAndReadQty}
                    aria-label={`Cantidad a comprar en ${unitLabel}`}
                  />
                  <button
                    type="button"
                    className="quantity-btn"
                    aria-label="Aumentar cantidad"
                    onClick={increaseQty}
                  >
                    +
                  </button>
                </div>
                {qtyError && (
                  <div className="small text-danger mt-1" role="alert">
                    {qtyError}
                  </div>
                )}
              </div>

              <div className="flex-grow-1 d-flex flex-column gap-2" style={{ minWidth: '220px' }}>
                <button
                  type="button"
                  className="btn btn-coral btn-lg w-100"
                  disabled={effectiveMaxStock <= 0}
                  onClick={handleAddToCart}
                >
                  <i className="bi bi-cart-plus-fill me-2 fs-5" aria-hidden="true" /> Añadir al Carrito
                </button>
                <button
                  type="button"
                  className="btn btn-navy w-100"
                  disabled={effectiveMaxStock <= 0}
                  onClick={handleBuyNow}
                >
                  Comprar Ahora
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 card border-0 shadow-sm bg-white p-4 rounded-3">
          <h2 className="h4 mb-4 pb-2 border-bottom text-navy">Especificaciones Técnicas</h2>
          <div className="table-responsive">
            <table className="table table-striped align-middle mb-0">
              <tbody>
                {(product.specs && product.specs.length > 0
                  ? product.specs
                  : [
                      { label: 'Código SKU', value: product.codigo },
                      { label: 'Categoría', value: product.categoria },
                      { label: 'Marca', value: product.marca },
                      { label: 'Unidad Base', value: unitLabel },
                    ]
                ).map((spec, idx) => (
                  <tr key={idx}>
                    <th scope="row" className="text-navy w-25">
                      {spec.label}
                    </th>
                    <td>{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-5">
            <h2 className="h4 text-navy mb-3">También te puede interesar</h2>
            <div className="row g-4">
              {related.map((item) => (
                <ProductCard
                  key={item.codigo}
                  product={item}
                  colClass="col-12 col-md-4"
                  onAddCart={addItem}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
