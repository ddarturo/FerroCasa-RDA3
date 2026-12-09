import { Link } from 'react-router-dom';
import { useHomeController } from '../../controllers/useHomeController.js';
import { useCart } from '../../controllers/useAppContexts.js';
import { ProductCard } from '../components/ProductCard.jsx';

export default function HomePage() {
  const { featured, loading, error } = useHomeController();
  const { addItem } = useCart();

  return (
    <>
      <section
        className="hero-banner py-5 border-bottom"
        style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #eef2f7 100%)' }}
      >
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-6">
              <span className="eyebrow d-inline-block mb-2">Ferretería Industrial &amp; Construcción</span>
              <h1 className="text-navy">Herramientas y Materiales con Calidad Profesional</h1>
              <p className="lead text-secondary mb-4">
                Catálogo conectado en tiempo real con nuestro centro de distribución, venta fraccionada a granel y despacho en todo el Ecuador.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/catalogo" className="btn btn-coral btn-lg">
                  <i className="bi bi-grid-fill me-2" aria-hidden="true" />
                  Explorar Catálogo
                </Link>
                <Link to="/nosotros" className="btn btn-outline-navy btn-lg">
                  <i className="bi bi-shop me-2" aria-hidden="true" />
                  Nuestras Tiendas
                </Link>
              </div>
            </div>
            <div className="col-lg-6">
              <img
                src="https://images.unsplash.com/photo-1581147036324-c17ac41dfa6c?auto=format&fit=crop&w=900&q=80"
                alt="Taller profesional equipado con herramientas FerroCasa"
                className="img-fluid rounded-4 shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-4 bg-white border-bottom">
        <div className="container">
          <div className="row g-3 text-center">
            <div className="col-6 col-md-3">
              <div className="p-2">
                <i className="bi bi-truck fs-2 text-navy" aria-hidden="true" />
                <h2 className="h6 mt-2 mb-0 text-navy">Envíos a Todo el País</h2>
                <small className="text-muted">Gratis en pedidos mayores a $50</small>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-2">
                <i className="bi bi-shop-window fs-2 text-navy" aria-hidden="true" />
                <h2 className="h6 mt-2 mb-0 text-navy">Retiro en Sucursal</h2>
                <small className="text-muted">6 tiendas habilitadas sin recargo</small>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-2">
                <i className="bi bi-shield-check fs-2 text-navy" aria-hidden="true" />
                <h2 className="h6 mt-2 mb-0 text-navy">Seguridad OWASP &amp; JWT</h2>
                <small className="text-muted">Pagos cifrados y control de acceso</small>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-2">
                <i className="bi bi-calculator fs-2 text-navy" aria-hidden="true" />
                <h2 className="h6 mt-2 mb-0 text-navy">Venta por Fracciones</h2>
                <small className="text-muted">Material a granel desde 0.25 kg</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
            <div>
              <span className="eyebrow">SELECCIÓN DESTACADA</span>
              <h2 className="h2 text-navy mb-0">Productos Más Solicitados</h2>
            </div>
            <Link to="/catalogo" className="btn btn-outline-navy">
              Ver todo el catálogo <i className="bi bi-arrow-right ms-1" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-5" role="status">
              <div className="spinner-border text-navy" aria-hidden="true" />
              <p className="mt-2 text-muted">Cargando catálogo desde PostgreSQL...</p>
            </div>
          ) : error ? (
            <div className="alert alert-warning" role="alert">
              <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden="true" />
              {error}
            </div>
          ) : (
            <div className="row g-4" id="homeProductsGrid">
              {featured.map((prod) => (
                <ProductCard key={prod.codigo} product={prod} onAddCart={addItem} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-5 bg-navy text-white">
        <div className="container">
          <div className="row align-items-center g-3">
            <div className="col-lg-8">
              <h2 className="h3 text-white mb-1">10% de Descuento en tu Compra en Línea</h2>
              <p className="text-white-50 mb-0">
                Usa el código promocional <strong className="text-white border border-light px-2 py-1 rounded">FERRO10</strong> al confirmar tu carrito.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <Link to="/catalogo" className="btn btn-coral btn-lg">
                <i className="bi bi-bag-check-fill me-2" aria-hidden="true" />
                Comprar Ahora
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
