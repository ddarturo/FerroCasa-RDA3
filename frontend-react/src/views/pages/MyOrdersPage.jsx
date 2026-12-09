import { Link } from 'react-router-dom';
import { useOrdersController } from '../../controllers/useOrdersController.js';

export default function MyOrdersPage() {
  const { orders, loading, error, reload } = useOrdersController();

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <span className="eyebrow">HISTORIAL DEL CLIENTE</span>
          <h1 className="h2 text-navy mb-0">Mis Pedidos y Facturas</h1>
        </div>
        <button type="button" className="btn btn-outline-navy btn-sm" onClick={reload}>
          <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" /> Actualizar
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5" role="status">
          <div className="spinner-border text-navy" aria-hidden="true" />
        </div>
      ) : error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="card border-0 shadow-sm p-5 text-center bg-white rounded-3">
          <h2 className="h5 text-navy">Aún no registras pedidos</h2>
          <p className="text-muted small">Cuando confirmes una compra aparecerá aquí.</p>
          <div>
            <Link to="/catalogo" className="btn btn-coral">
              Explorar Catálogo
            </Link>
          </div>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {orders.map((ord) => (
            <article key={ord.id} className="card border-0 shadow-sm p-4 bg-white rounded-3">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom pb-2 mb-3">
                <div>
                  <strong className="text-navy fs-5">{ord.orderNumber}</strong>
                  <div className="small text-muted">
                    {new Date(ord.fecha).toLocaleString('es-EC')} · {ord.sucursal} ({ord.tipoEntrega})
                  </div>
                </div>
                <div className="text-end">
                  <span
                    className={`badge ${
                      ord.estadoPedido === 'CANCELADO'
                        ? 'bg-danger'
                        : ord.estadoPedido === 'ENTREGADO'
                          ? 'bg-success'
                          : 'bg-navy'
                    } mb-1`}
                  >
                    {ord.estadoPedido}
                  </span>
                  <div className="fw-bold text-coral fs-5">${Number(ord.total).toFixed(2)}</div>
                </div>
              </div>
              <ul className="list-unstyled mb-0 small">
                {(ord.items || []).map((it, idx) => (
                  <li key={idx}>
                    • <strong>{it.nombre}</strong> — {it.cantidad} × ${Number(it.precioUnitario).toFixed(2)} ={' '}
                    <strong>${Number(it.subtotalLinea).toFixed(2)}</strong>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
