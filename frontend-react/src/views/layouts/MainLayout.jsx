import { useState, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth, useCart, useStore, useToast } from '../../controllers/useAppContexts.js';
import { LocationModal } from '../components/LocationModal.jsx';
import { ToastContainer } from '../components/ToastContainer.jsx';

export function MainLayout({ children }) {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalCount } = useCart();
  const { selectedCity, selectedStore } = useStore();
  const { showToast } = useToast();

  const [locModalOpen, setLocModalOpen] = useState(false);
  const [navCollapsed, setNavCollapsed] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState(false);
  const locTriggerRef = useRef(null);

  const storeMatchesCity =
    selectedStore &&
    selectedStore.ciudad.split(',')[0].trim().toLowerCase() ===
      selectedCity.split(',')[0].trim().toLowerCase();

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const q = headerSearch.trim();
    navigate(q ? `/catalogo?q=${encodeURIComponent(q)}` : '/catalogo');
  };

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout();
    showToast('Sesión cerrada correctamente.');
    navigate('/');
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      setNewsletterError(true);
      return;
    }
    setNewsletterError(false);
    setNewsletterEmail('');
    showToast('¡Gracias por suscribirte al boletín FerroCasa!');
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>

      {/* Barra Superior */}
      <div className="topbar">
        <div className="container">
          <div className="topbar-content">
            <div>
              <i className="bi bi-truck me-1" aria-hidden="true" />
              <span>
                <strong>Envío gratis</strong> en compras superiores a $50 en todo el país
              </span>
            </div>
            <div className="topbar-links">
              <button
                ref={locTriggerRef}
                type="button"
                id="currentLocationBtn"
                className="btn btn-sm btn-outline-light py-0 px-2"
                style={{ fontSize: '0.8rem', borderColor: 'rgba(255,255,255,0.3)' }}
                aria-label="Cambiar ubicación o tienda de entrega"
                onClick={() => setLocModalOpen(true)}
              >
                <i className="bi bi-geo-alt-fill me-1" aria-hidden="true" style={{ color: 'var(--lime)' }} />
                <span id="locationLabel">{selectedCity}</span>
                {storeMatchesCity && selectedStore?.descripcion && (
                  <span id="locationStoreName" className="ms-1 opacity-75 d-none d-md-inline">
                    · {selectedStore.descripcion}
                  </span>
                )}
              </button>
              <a href="tel:+593998765432">
                <i className="bi bi-telephone-fill" aria-hidden="true" /> (02) 299-8800
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Header & Navbar */}
      <header className="site-header">
        <nav className="navbar navbar-expand-lg" aria-label="Navegación principal">
          <div className="container gap-3">
            <Link className="brand" to="/" aria-label="FerroCasa, volver al inicio">
              <span className="brand-mark">
                <i className="bi bi-tools" aria-hidden="true" />
              </span>
              <span>
                Ferro<span>Casa</span>
              </span>
            </Link>

            <form
              className="search-box order-3 order-lg-2 flex-grow-1"
              role="search"
              onSubmit={handleGlobalSearch}
            >
              <label htmlFor="headerSearchInput" className="visually-hidden">
                Buscar herramientas, cemento, pinturas o marcas
              </label>
              <input
                type="search"
                id="headerSearchInput"
                className="form-control"
                placeholder="¿Qué herramienta o material necesitas hoy?"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
              />
              <button type="submit" className="btn-search" aria-label="Buscar en catálogo">
                <i className="bi bi-search" aria-hidden="true" />
              </button>
            </form>

            <button
              className="navbar-toggler order-2 order-lg-3"
              type="button"
              aria-expanded={!navCollapsed}
              aria-label="Abrir menú de navegación"
              onClick={() => setNavCollapsed((prev) => !prev)}
            >
              <span className="navbar-toggler-icon" />
            </button>

            <div
              className={`collapse navbar-collapse flex-grow-0 order-4 ${!navCollapsed ? 'show' : ''}`}
              id="navbarMain"
            >
              <ul className="navbar-nav align-items-lg-center gap-1">
                <li className="nav-item">
                  <NavLink className="nav-link" to="/" end onClick={() => setNavCollapsed(true)}>
                    Inicio
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/catalogo" onClick={() => setNavCollapsed(true)}>
                    Catálogo
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/nosotros" onClick={() => setNavCollapsed(true)}>
                    Nosotros
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/contacto" onClick={() => setNavCollapsed(true)}>
                    Contacto &amp; FAQ
                  </NavLink>
                </li>

                {isAdmin && (
                  <li className="nav-item">
                    <NavLink
                      className="nav-link admin-nav-link"
                      to="/admin"
                      onClick={() => setNavCollapsed(true)}
                    >
                      <i className="bi bi-shield-lock-fill me-1" aria-hidden="true" />
                      Admin
                    </NavLink>
                  </li>
                )}

                <li className="nav-item ms-lg-1">
                  {!isAuthenticated ? (
                    <Link
                      className="auth-nav-pill"
                      to="/login"
                      aria-label="Iniciar sesión o registrarse"
                      onClick={() => setNavCollapsed(true)}
                    >
                      <i className="bi bi-person-circle" aria-hidden="true" />
                      <span>Ingresar</span>
                    </Link>
                  ) : (
                    <div className="dropdown">
                      <button
                        type="button"
                        className="auth-nav-pill logged-in dropdown-toggle"
                        aria-expanded={userMenuOpen}
                        onClick={() => setUserMenuOpen((prev) => !prev)}
                      >
                        <i className="bi bi-person-check-fill" aria-hidden="true" />
                        <span>{user.username}</span>
                        <span
                          className={`badge ${isAdmin ? 'badge-role-admin' : 'badge-role-user'} ms-1`}
                          style={{ fontSize: '0.65rem' }}
                        >
                          {isAdmin ? 'ADMIN' : 'USER'}
                        </span>
                      </button>
                      {userMenuOpen && (
                        <ul className="dropdown-menu dropdown-menu-end shadow-sm show" style={{ right: 0 }}>
                          <li>
                            <span className="dropdown-item-text small text-muted">{user.email}</span>
                          </li>
                          <li>
                            <hr className="dropdown-divider" />
                          </li>
                          <li>
                            <Link
                              className="dropdown-item"
                              to="/mis-pedidos"
                              onClick={() => {
                                setUserMenuOpen(false);
                                setNavCollapsed(true);
                              }}
                            >
                              <i className="bi bi-bag-check me-2" aria-hidden="true" />
                              Mis Pedidos
                            </Link>
                          </li>
                          {isAdmin && (
                            <li>
                              <Link
                                className="dropdown-item fw-bold"
                                style={{ color: 'var(--coral)' }}
                                to="/admin"
                                onClick={() => {
                                  setUserMenuOpen(false);
                                  setNavCollapsed(true);
                                }}
                              >
                                <i className="bi bi-gear-fill me-2" aria-hidden="true" />
                                Panel Admin
                              </Link>
                            </li>
                          )}
                          <li>
                            <hr className="dropdown-divider" />
                          </li>
                          <li>
                            <button
                              type="button"
                              className="dropdown-item text-danger"
                              onClick={handleLogout}
                            >
                              <i className="bi bi-box-arrow-right me-2" aria-hidden="true" />
                              Cerrar Sesión
                            </button>
                          </li>
                        </ul>
                      )}
                    </div>
                  )}
                </li>

                <li className="nav-item ms-lg-2">
                  <Link
                    className="cart-nav-btn"
                    to="/carrito"
                    aria-label="Ver carrito de compras"
                    onClick={() => setNavCollapsed(true)}
                  >
                    <i className="bi bi-cart3 fs-5" aria-hidden="true" />
                    <span className="d-none d-xl-inline">Carrito</span>
                    <span className="cart-badge" id="cartCount" aria-live="polite">
                      {totalCount}
                    </span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </nav>
      </header>

      <main id="main-content" className="flex-grow-1" tabIndex={-1}>
        {children}
      </main>

      <LocationModal
        isOpen={locModalOpen}
        onClose={() => setLocModalOpen(false)}
        returnFocusRef={locTriggerRef}
      />
      <ToastContainer />

      {/* Footer Universal */}
      <footer className="site-footer mt-auto">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-4">
              <Link className="brand text-white mb-3" to="/">
                <span className="brand-mark">
                  <i className="bi bi-tools" aria-hidden="true" />
                </span>
                <span className="text-white">
                  Ferro<span style={{ color: 'var(--coral)' }}>Casa</span>
                </span>
              </Link>
              <p className="text-white-50 mb-3">
                Plataforma e-commerce y ERP ferretero en React MVC conectada a API REST segura en PostgreSQL.
              </p>
            </div>
            <div className="col-6 col-lg-2">
              <h2>Secciones</h2>
              <ul className="footer-links">
                <li>
                  <Link to="/">Inicio</Link>
                </li>
                <li>
                  <Link to="/catalogo">Catálogo Completo</Link>
                </li>
                <li>
                  <Link to="/nosotros">Tiendas y Nosotros</Link>
                </li>
                <li>
                  <Link to="/contacto">Contacto &amp; FAQ</Link>
                </li>
                <li>
                  <Link to="/carrito">Mi Carrito</Link>
                </li>
              </ul>
            </div>
            <div className="col-6 col-lg-2">
              <h2>Categorías</h2>
              <ul className="footer-links">
                <li>
                  <Link to="/catalogo?categoria=Herramientas">Herramientas</Link>
                </li>
                <li>
                  <Link to="/catalogo?categoria=Construcción">Construcción</Link>
                </li>
                <li>
                  <Link to="/catalogo?categoria=Pintura">Pintura</Link>
                </li>
                <li>
                  <Link to="/catalogo?categoria=Jardín">Jardinería</Link>
                </li>
              </ul>
            </div>
            <div className="col-lg-4">
              <h2>Boletín de Ofertas</h2>
              <p className="text-white-50 small">Recibe promociones semanales y códigos de descuento.</p>
              <form onSubmit={handleNewsletter} noValidate>
                <label htmlFor="newsletterEmail" className="visually-hidden">
                  Correo Electrónico
                </label>
                <div className="input-group mb-2">
                  <input
                    type="email"
                    className={`form-control ${newsletterError ? 'is-invalid' : ''}`}
                    id="newsletterEmail"
                    placeholder="tu.correo@ejemplo.com"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                  />
                  <button className="btn btn-coral" type="submit" aria-label="Suscribirse">
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </button>
                </div>
                {newsletterError && (
                  <div className="text-danger small fw-bold" role="alert">
                    Ingresa un correo electrónico válido.
                  </div>
                )}
              </form>
            </div>
          </div>
          <div className="footer-bottom">
            <div>© 2026 FerroCasa S.A. · React MVC + JWT + PostgreSQL (RDA 3).</div>
            <div>Seguridad OWASP Top 10 · Accesibilidad WCAG 2.2 AA</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
