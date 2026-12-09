import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../controllers/useAppContexts.js';

/**
 * ProtectedRoute - Guardia de autenticación JWT y autorización por rol (OWASP A01)
 */
export function ProtectedRoute({ children, requiredRole = null }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const redirectTarget = `${location.pathname}${location.search || ''}`;
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
        replace
      />
    );
  }

  if (requiredRole === 'admin' && !isAdmin) {
    return (
      <div className="container py-5">
        <div
          className="card border-0 shadow-sm p-5 text-center mx-auto"
          style={{ maxWidth: '580px', borderTop: '6px solid #dc2626' }}
        >
          <i className="bi bi-shield-exclamation fs-1 text-danger mb-3" aria-hidden="true" />
          <h1 className="h3 text-navy">Acceso Restringido (403 Forbidden)</h1>
          <p className="text-muted mb-4" role="alert">
            Esta sección es exclusiva para usuarios con rol <strong>ADMIN</strong>. Tu sesión actual no tiene privilegios administrativos.
          </p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <Link to="/catalogo" className="btn btn-coral">
              Volver al Catálogo
            </Link>
            <Link to="/" className="btn btn-outline-navy">
              Ir al Inicio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
