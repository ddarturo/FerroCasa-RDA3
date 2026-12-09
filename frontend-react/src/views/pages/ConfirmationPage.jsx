import { Link } from 'react-router-dom';
import { useCart } from '../../controllers/useAppContexts.js';

export default function ConfirmationPage() {
  const { getLastOrder } = useCart();
  const order = getLastOrder();

  if (!order) {
    return (
      <div className="container py-5 text-center">
        <div className="card border-0 shadow-sm p-5 mx-auto" style={{ maxWidth: '580px' }}>
          <h1 className="h4 text-navy">No hay un comprobante reciente</h1>
          <p className="text-muted">Puedes revisar el historial completo en Mis Pedidos.</p>
          <div className="d-flex justify-content-center gap-2">
            <Link to="/mis-pedidos" className="btn btn-coral">
              Ver Mis Pedidos
            </Link>
            <Link to="/catalogo" className="btn btn-outline-navy">
              Ir al Catálogo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="card border-0 shadow-sm p-4 p-md-5 text-center mb-4 bg-white rounded-3">
        <i className="bi bi-check-circle-fill text-success fs-1 mb-2" aria-hidden="true" />
        <span className="eyebrow">FACTURA ELECTRÓNICA REGISTRADA</span>
        <h1 className="h2 text-navy mb-2">
          ¡Gracias por tu compra, {(order.cliente?.nombre || 'Cliente').split(' ')[0]}!
        </h1>
        <p className="text-muted mb-3">
          Número de comprobante: <strong className="text-coral">{order.orderNumber}</strong>
        </p>
        <div className="d-flex justify-content-center gap-3 flex-wrap">
          <Link to="/mis-pedidos" className="btn btn-navy">
            Ver Mis Pedidos
          </Link>
          <Link to="/catalogo" className="btn btn-coral">
            Seguir Comprando
          </Link>
        </div>
      </div>

      <div className="card border-0 shadow-sm p-4 bg-white rounded-3">
        <h2 className="h5 pb-2 border-bottom text-navy mb-4">Comprobante de Compra</h2>

        <div className="row g-4 mb-4">
          <div className="col-md-6">
            <h3 className="h6 fw-bold text-muted text-uppercase">Cliente</h3>
            <ul className="list-unstyled mb-0 small">
              <li>
                <strong>Nombre:</strong> {order.cliente?.nombre}
              </li>
              <li>
                <strong>Cédula / RUC:</strong> {order.cliente?.cedula}
              </li>
              <li>
                <strong>Email:</strong> {order.cliente?.correo}
              </li>
              <li>
                <strong>Teléfono:</strong> {order.cliente?.telefono}
              </li>
            </ul>
          </div>
          <div className="col-md-6">
            <h3 className="h6 fw-bold text-muted text-uppercase">Entrega y Pago</h3>
            <ul className="list-unstyled mb-0 small">
              <li>
                <strong>Sucursal:</strong>{' '}
                {order.tipoEntrega === 'RETIRO_TIENDA'
                  ? `${order.sucursal} (Retiro en Tienda)`
                  : order.sucursal || 'Matriz Quito Norte'}
              </li>
              <li>
                <strong>Dirección:</strong> {order.cliente?.direccion || order.sucursalDireccion}
              </li>
              <li>
                <strong>Método de Pago:</strong> {order.metodoPago}
              </li>
              <li>
                <strong>Fecha:</strong> {new Date(order.fecha).toLocaleString('es-EC')}
              </li>
            </ul>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-bordered align-middle">
            <thead className="table-light">
              <tr>
                <th scope="col">Artículo</th>
                <th scope="col" className="text-center">
                  Cant.
                </th>
                <th scope="col" className="text-end">
                  Precio Unit.
                </th>
                <th scope="col" className="text-end">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map((it, idx) => (
                <tr key={idx}>
                  <td>
                    <strong>{it.nombre}</strong>
                  </td>
                  <td className="text-center">{it.cantidad}</td>
                  <td className="text-end">${Number(it.precioUnitario).toFixed(2)}</td>
                  <td className="text-end">${Number(it.subtotalLinea).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="3" className="text-end fw-bold">
                  Subtotal:
                </td>
                <td className="text-end">${Number(order.subtotal).toFixed(2)}</td>
              </tr>
              {order.descuento > 0 && (
                <tr className="text-success">
                  <td colSpan="3" className="text-end fw-bold">
                    Descuento:
                  </td>
                  <td className="text-end">-${Number(order.descuento).toFixed(2)}</td>
                </tr>
              )}
              <tr>
                <td colSpan="3" className="text-end fw-bold">
                  IVA (15%):
                </td>
                <td className="text-end">${Number(order.iva).toFixed(2)}</td>
              </tr>
              <tr>
                <td colSpan="3" className="text-end fw-bold">
                  Envío:
                </td>
                <td className="text-end">
                  {order.costoEnvio === 0 ? 'Gratis ($0.00)' : `$${Number(order.costoEnvio).toFixed(2)}`}
                </td>
              </tr>
              <tr className="table-light">
                <td colSpan="3" className="text-end fw-bold text-navy">
                  Total Pagado:
                </td>
                <td className="text-end fw-bold text-coral fs-5">${Number(order.total).toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
