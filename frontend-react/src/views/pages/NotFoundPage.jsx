import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container py-5">
      <div
        className="card border-0 shadow-sm p-5 text-center mx-auto bg-white rounded-3"
        style={{ maxWidth: '580px', borderTop: '6px solid var(--coral)' }}
      >
        <i className="bi bi-signpost-split fs-1 text-coral mb-3" style={{ color: 'var(--coral)' }} aria-hidden="true" />
        <span className="eyebrow">ERROR 404</span>
        <h1 className="h2 text-navy mb-2">Página no encontrada</h1>
        <p className="text-muted mb-4">
          La ruta que intentaste abrir no existe o fue movida dentro de la plataforma FerroCasa.
        </p>
        <div className="d-flex justify-content-center gap-3 flex-wrap">
          <Link to="/catalogo" className="btn btn-coral">
            <i className="bi bi-grid-fill me-2" aria-hidden="true" />
            Explorar Catálogo
          </Link>
          <Link to="/" className="btn btn-outline-navy">
            <i className="bi bi-house-fill me-2" aria-hidden="true" />
            Volver al Inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
