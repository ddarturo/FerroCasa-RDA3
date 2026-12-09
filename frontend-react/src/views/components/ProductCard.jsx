import { Link } from 'react-router-dom';

export function ProductCard({ product, onAddCart, colClass = 'col-12 col-sm-6 col-lg-3', showSpecsBtn = false }) {
  const unitLabel = product.unmCodigo || product.unidad || 'und';
  const allowsFraction = Boolean(product.permiteFraccion || product.esGranel);
  const minQty = Number(product.ventaMinima || (allowsFraction ? 0.25 : 1));
  const outOfStock = product.stock <= 0;

  return (
    <div className={colClass}>
      <article className="product-card">
        <div className="product-thumb">
          {product.badge && (
            <span className={`badge-tag ${product.badge}`}>{product.badge}</span>
          )}
          <img
            src={product.imagen}
            alt={`Fotografía de ${product.nombre}`}
            loading="lazy"
          />
        </div>
        <div className="product-info">
          <span className="product-cat">
            {product.categoria}
            {product.marca ? ` · ${product.marca}` : ''}
          </span>
          <h3 className="product-title">
            <Link to={`/producto/${encodeURIComponent(product.codigo)}`}>{product.nombre}</Link>
          </h3>
          <div className="product-rating">
            <span className="stars" aria-hidden="true">
              <i className="bi bi-star-fill" />
            </span>
            <strong>{Number(product.calificacion || 4.5).toFixed(1)}</strong>
            <span className="text-muted small">({product.codigo})</span>
          </div>
          <div className={`stock-indicator ${outOfStock ? 'text-danger' : 'stock-in'}`}>
            <i
              className={`bi ${outOfStock ? 'bi-x-circle-fill' : 'bi-check-circle-fill'}`}
              aria-hidden="true"
            />{' '}
            {outOfStock ? 'Agotado' : `Stock: ${product.stock} ${unitLabel}`}
            {!outOfStock && allowsFraction && (
              <span className="text-navy"> · Mín: {minQty} {unitLabel}</span>
            )}
          </div>
          <div className="product-pricing">
            <div>
              <span className="current-price">${Number(product.precio).toFixed(2)}</span>
              <small className="text-muted">/{unitLabel}</small>
              {product.precioAnterior && (
                <span className="original-price ms-1">
                  ${Number(product.precioAnterior).toFixed(2)}
                </span>
              )}
            </div>
          </div>
          <div className="d-grid gap-2">
            <button
              type="button"
              className="btn btn-coral add-cart-btn"
              disabled={outOfStock}
              aria-label={`Añadir ${product.nombre} al carrito`}
              onClick={() => onAddCart(product)}
            >
              <i className="bi bi-cart-plus me-1" aria-hidden="true" />
              {outOfStock ? 'Sin Stock' : 'Añadir al Carrito'}
            </button>
            {showSpecsBtn && (
              <Link
                to={`/producto/${encodeURIComponent(product.codigo)}`}
                className="btn btn-outline-navy btn-sm"
              >
                Ver Especificaciones
              </Link>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
