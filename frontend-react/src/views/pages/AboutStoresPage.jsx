import { Link } from 'react-router-dom';
import { useStore } from '../../controllers/useAppContexts.js';

export default function AboutStoresPage() {
  const { stores, selectedStore, selectStoreOrCity } = useStore();

  return (
    <>
      <nav aria-label="Miga de pan" className="breadcrumb-wrapper">
        <div className="container">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/">Inicio</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Nosotros y Tiendas
            </li>
          </ol>
        </div>
      </nav>

      <section className="py-5 bg-white">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-6">
              <span className="eyebrow">SOBRE FERROCASA ECUADOR</span>
              <h1 className="h2 text-navy">Más de 20 años impulsando la construcción ecuatoriana</h1>
              <p className="text-muted">
                FerroCasa S.A. integra logística nacional, venta de materiales fraccionados y una plataforma React MVC moderna conectada en tiempo real con nuestro ERP en PostgreSQL.
              </p>
            </div>
            <div className="col-lg-6">
              <div className="p-4 bg-light rounded-3 border">
                <h2 className="h5 text-navy">¿Cómo funciona el Retiro en Tienda?</h2>
                <p className="small text-muted mb-0">
                  Elige cualquiera de nuestras sucursales abajo (o desde el botón superior de ubicación). Al pasar al Checkout y seleccionar <strong>Retiro en Tienda (Gratis)</strong>, la tienda que escogiste se cargará automáticamente.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5 border-top">
        <div className="container">
          <span className="eyebrow">PUNTOS DE ATENCIÓN DIRECTA</span>
          <h2 className="h2 text-navy mb-4">Nuestras Tiendas Físicas</h2>

          <div className="row g-4">
            {stores.map((s) => {
              const isSelected = selectedStore?.codigo === s.codigo;
              return (
                <div className="col-md-6 col-lg-4" key={s.codigo}>
                  <article className="card h-100 border p-3 rounded-3 shadow-sm bg-white">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h3 className="h5 text-navy mb-0">{s.descripcion}</h3>
                      <span className="badge bg-success-subtle text-success border border-success-subtle">
                        Abierto
                      </span>
                    </div>
                    <p className="text-muted small mb-2">
                      <i className="bi bi-geo-alt-fill text-coral me-1" aria-hidden="true" />
                      {s.direccion} · {s.ciudad}
                    </p>
                    <p className="text-muted small mb-2">
                      <i className="bi bi-clock me-1" aria-hidden="true" />
                      {s.horario || 'Lun - Sáb 08:30 - 18:30'}
                    </p>
                    <p className="text-muted small mb-3">
                      <i className="bi bi-telephone me-1" aria-hidden="true" />
                      {s.telefono}
                    </p>
                    <div className="mt-auto">
                      <button
                        type="button"
                        className={`btn btn-sm w-100 ${isSelected ? 'btn-success' : 'btn-coral'}`}
                        onClick={() => selectStoreOrCity({ codigo: s.codigo })}
                      >
                        <i
                          className={`bi ${isSelected ? 'bi-check-circle-fill' : 'bi-shop'} me-1`}
                          aria-hidden="true"
                        />
                        {isSelected ? 'Tienda Seleccionada' : 'Seleccionar para Retiro'}
                      </button>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
