import { useState } from 'react';
import { Link } from 'react-router-dom';
import { computeMaxPresentationStock } from '../../models/cart.model.js';

export function ProductCard({ product, onAddCart, colClass = 'col-12 col-sm-6 col-lg-3', showSpecsBtn = false }) {
  const presentations = product.presentaciones || [];
  const [selectedCode, setSelectedCode] = useState(
    () => product.presentacionCodigo || presentations[0]?.codigo || ''
  );

  const activePres = presentations.find((pr) => pr.codigo === selectedCode) || presentations[0] || null;
  const unitLabel = activePres?.unmCodigo || product.unmCodigo || product.unidad || 'und';
  const allowsFraction = Boolean(
    activePres ? activePres.permiteFraccion : product.permiteFraccion || product.esGranel
  );
  const minQty = Number(activePres?.ventaMinima || product.ventaMinima || (allowsFraction ? 0.25 : 1));
  const price = activePres ? Number(activePres.precioVenta) : Number(product.precio);
  const oldPrice = activePres ? activePres.precioAnterior : product.precioAnterior;
  const factor = Number(activePres?.factorConversion) > 0 ? Number(activePres.factorConversion) : 1;
  const effectiveStock = computeMaxPresentationStock(product.stock, factor, allowsFraction);
  const outOfStock = effectiveStock <= 0;

  const handleAdd = () => {
    onAddCart({
      ...product,
      precio: price,
      unmCodigo: unitLabel,
      permiteFraccion: allowsFraction,
      ventaMinima: minQty,
      factorConversion: factor,
      presentacionCodigo: activePres?.codigo || product.presentacionCodigo || null,
      presentacionDescripcion: activePres?.descripcion || null,
    });
  };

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
            {outOfStock ? 'Agotado' : `Stock: ${effectiveStock} ${unitLabel}`}
            {!outOfStock && allowsFraction && (
              <span className="text-navy"> · Mín: {minQty} {unitLabel}</span>
            )}
          </div>

          {presentations.length > 1 && (
            <div className="mb-2">
              <label htmlFor={`cardPres_${product.codigo}`} className="visually-hidden">
                Presentación para {product.nombre}
              </label>
              <select
                id={`cardPres_${product.codigo}`}
                className="form-select form-select-sm"
                value={activePres?.codigo || ''}
                onChange={(e) => setSelectedCode(e.target.value)}
              >
                {presentations.map((pr) => (
                  <option key={pr.codigo} value={pr.codigo}>
                    {pr.descripcion} ({pr.unmCodigo}) — ${Number(pr.precioVenta).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="product-pricing">
            <div>
              <span className="current-price">${price.toFixed(2)}</span>
              <small className="text-muted">/{unitLabel}</small>
              {oldPrice && (
                <span className="original-price ms-1">
                  ${Number(oldPrice).toFixed(2)}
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
              onClick={handleAdd}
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
