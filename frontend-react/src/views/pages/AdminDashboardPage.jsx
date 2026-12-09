import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAdminController } from '../../controllers/useAdminController.js';
import { useToast } from '../../controllers/useAppContexts.js';
import { PaginationBar } from '../components/PaginationBar.jsx';

const INSPECTOR_TABS = [
  { id: 'pedidos', label: 'Facturas / Pedidos' },
  { id: 'usuarios', label: 'Usuarios y Roles' },
  { id: 'stockBodega', label: 'Stock en Bodega' },
  { id: 'categorias', label: 'Categorías' },
  { id: 'marcas', label: 'Marcas' },
  { id: 'cupones', label: 'Cupones' },
  { id: 'clientes', label: 'Clientes' },
];

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const {
    loading,
    error,
    stats,
    filteredDirectoryGroups,
    directoryQuery,
    setDirectoryQuery,
    purchases,
    providers,
    poPage,
    setPoPage,
    kardexRows,
    kardexFilter,
    handleKardexFilterChange,
    kardexPage,
    setKardexPage,
    products,
    filteredProducts,
    productsQuery,
    setProductsQuery,
    productsPage,
    setProductsPage,
    activeDbTab,
    setActiveDbTab,
    dbTabPage,
    setDbTabPage,
    activeDbRows,
    handleCreatePurchaseOrder,
    handleReceivePurchase,
    handleSaveProduct,
    handleDeleteProduct,
    handleOrderStatusChange,
  } = useAdminController();

  // Estado del formulario Orden de Compra
  const [poProveedor, setPoProveedor] = useState('');
  const [poProducto, setPoProducto] = useState('');
  const [poCantidad, setPoCantidad] = useState(10);
  const [poCosto, setPoCosto] = useState('');

  useEffect(() => {
    if (!poProveedor && providers.length > 0) setPoProveedor(providers[0].prv_ci_ruc);
  }, [providers, poProveedor]);

  useEffect(() => {
    if (!poProducto && products.length > 0) {
      setPoProducto(products[0].codigo);
      setPoCosto(Number(products[0].precioCompra || products[0].precio * 0.7).toFixed(2));
    }
  }, [products, poProducto]);

  // Modal de Producto
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingCode, setEditingCode] = useState(null);
  const [prodModalError, setProdModalError] = useState('');
  const [prodForm, setProdForm] = useState({
    codigo: '',
    categoria: 'HERR',
    nombre: '',
    precio: '',
    stock: '',
    unmCodigo: 'UND',
    permiteFraccion: 'N',
    ventaMinima: '1',
    imagen:
      'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=700&q=80',
    descripcion: '',
  });

  const openCreateModal = () => {
    setEditingCode(null);
    setProdModalError('');
    setProdForm({
      codigo: '',
      categoria: 'HERR',
      nombre: '',
      precio: '',
      stock: '10',
      unmCodigo: 'UND',
      permiteFraccion: 'N',
      ventaMinima: '1',
      imagen:
        'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=700&q=80',
      descripcion: '',
    });
    setProdModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingCode(prod.codigo);
    setProdModalError('');
    setProdForm({
      codigo: prod.codigo,
      categoria: prod.catCodigo || 'HERR',
      nombre: prod.nombre,
      precio: String(prod.precio),
      stock: String(prod.stock),
      unmCodigo: prod.unmCodigo || 'UND',
      permiteFraccion: prod.permiteFraccion || prod.esGranel ? 'S' : 'N',
      ventaMinima: String(prod.ventaMinima || 1),
      imagen: prod.imagen || '',
      descripcion: prod.descripcion || '',
    });
    setProdModalOpen(true);
  };

  const submitProductModal = async (e) => {
    e.preventDefault();
    setProdModalError('');
    try {
      const payload = {
        codigo: editingCode ? undefined : prodForm.codigo.trim() || undefined,
        nombre: prodForm.nombre.trim(),
        categoria: prodForm.categoria,
        precio: parseFloat(prodForm.precio),
        stock: parseFloat(prodForm.stock),
        unmCodigo: prodForm.unmCodigo,
        esGranel: prodForm.permiteFraccion,
        permiteFraccion: prodForm.permiteFraccion,
        ventaMinima: parseFloat(prodForm.ventaMinima) || 1,
        imagen: prodForm.imagen.trim(),
        descripcion: prodForm.descripcion.trim(),
      };
      await handleSaveProduct(editingCode, payload);
      setProdModalOpen(false);
    } catch (err) {
      const details = err.details?.map((d) => d.message).join(' ') || '';
      setProdModalError(`${err.message} ${details}`.trim());
    }
  };

  const submitPurchaseOrder = async (e) => {
    e.preventDefault();
    try {
      await handleCreatePurchaseOrder({
        prvCiRuc: poProveedor,
        productoId: poProducto,
        cantidad: parseFloat(poCantidad),
        costoUnitario: poCosto ? parseFloat(poCosto) : undefined,
      });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading && !stats.tablesCount) {
    return (
      <div className="container py-5 text-center" role="status">
        <div className="spinner-border text-navy" aria-hidden="true" />
        <p className="mt-2 text-muted">Cargando Panel Administrativo FerroCasa...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  const poSlice = purchases.slice((poPage - 1) * 8, poPage * 8);
  const krdSlice = kardexRows.slice((kardexPage - 1) * 10, kardexPage * 10);
  const prodSlice = filteredProducts.slice((productsPage - 1) * 10, productsPage * 10);
  const dbSlice = activeDbRows.slice((dbTabPage - 1) * 10, dbTabPage * 10);

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <span className="eyebrow">GESTIÓN OPERATIVA Y ADMINISTRACIÓN</span>
          <h1 className="h2 mb-0 text-navy">Panel de Control FerroCasa</h1>
        </div>
        <button type="button" className="btn btn-coral" onClick={openCreateModal}>
          <i className="bi bi-plus-circle-fill me-2" aria-hidden="true" />
          Nuevo Producto
        </button>
      </div>

      {/* KPIs */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="admin-stat-card">
            <small className="text-muted text-uppercase fw-bold">Productos Activos</small>
            <div className="fs-2 fw-bold text-navy">{stats.productsCount}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="admin-stat-card coral">
            <small className="text-muted text-uppercase fw-bold">Pedidos / Facturas</small>
            <div className="fs-2 fw-bold text-navy">{stats.ordersCount}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="admin-stat-card">
            <small className="text-muted text-uppercase fw-bold">Usuarios Registrados</small>
            <div className="fs-2 fw-bold text-navy">{stats.usersCount}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="admin-stat-card coral">
            <small className="text-muted text-uppercase fw-bold">Ventas Facturadas</small>
            <div className="fs-2 fw-bold text-navy">${stats.revenue.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {/* Sección 0: Módulos Operativos (35 tablas) */}
      <section className="card border-0 shadow-sm mb-5" aria-labelledby="dir35Heading">
        <div className="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="h5 mb-0 text-navy fw-bold" id="dir35Heading">
              <i className="bi bi-grid-3x3-gap-fill me-2" style={{ color: 'var(--coral)' }} aria-hidden="true" />
              Módulos Operativos y Catálogos del Sistema
              <span className="badge bg-navy ms-2">{stats.tablesCount}</span>
            </h2>
            <small className="text-muted">
              Administra cada catálogo maestro y entidad operativa directamente desde su módulo dedicado.
            </small>
          </div>
          <div style={{ minWidth: '240px' }}>
            <label htmlFor="screenDirectorySearch" className="visually-hidden">
              Filtrar módulos administrativos
            </label>
            <input
              type="search"
              id="screenDirectorySearch"
              className="form-control form-control-sm"
              placeholder="Buscar módulo (ej. ciudad, sucursal, kardex)..."
              value={directoryQuery}
              onChange={(e) => setDirectoryQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="card-body">
          {filteredDirectoryGroups.map(([groupName, items]) => (
            <div className="mb-3" key={groupName}>
              <h3 className="h6 text-uppercase fw-bold text-navy border-bottom pb-1 mb-2">
                {groupName} ({items.length})
              </h3>
              <div className="row g-2">
                {items.map((t) => (
                  <div className="col-6 col-md-4 col-lg-3 col-xl-2" key={t.key}>
                    <Link
                      to={`/admin/tabla/${encodeURIComponent(t.key)}`}
                      className="card h-100 border text-decoration-none p-2 shadow-sm screen-dir-card"
                    >
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="badge bg-light text-dark border">#{t.num}</span>
                        <span className="badge bg-navy text-white">{t.count} reg.</span>
                      </div>
                      <strong className="text-navy small d-block">{t.label}</strong>
                      <code className="small text-muted">{t.key}</code>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sección 1: Orden de Compra */}
      <section className="card border-0 shadow-sm mb-5" aria-labelledby="flowHeading">
        <div className="card-header bg-white py-3">
          <h2 className="h5 mb-1 text-navy fw-bold" id="flowHeading">
            <i className="bi bi-clipboard2-check-fill me-2" style={{ color: 'var(--coral)' }} aria-hidden="true" />
            Orden de Compra
          </h2>
          <small className="text-muted">
            Emisión de órdenes de compra a proveedores y recepción de mercadería en bodega.
          </small>
        </div>
        <div className="card-body">
          <form onSubmit={submitPurchaseOrder} className="row g-2 align-items-end mb-4 p-3 bg-light rounded border">
            <div className="col-md-4">
              <label htmlFor="poProveedor" className="form-label fw-bold small">
                Proveedor *
              </label>
              <select
                id="poProveedor"
                className="form-select form-select-sm"
                value={poProveedor}
                onChange={(e) => setPoProveedor(e.target.value)}
              >
                {providers.map((p) => (
                  <option key={p.prv_ci_ruc} value={p.prv_ci_ruc}>
                    {p.prv_nombre} ({p.prv_ci_ruc})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label htmlFor="poProducto" className="form-label fw-bold small">
                Producto *
              </label>
              <select
                id="poProducto"
                className="form-select form-select-sm"
                value={poProducto}
                onChange={(e) => {
                  const code = e.target.value;
                  setPoProducto(code);
                  const found = products.find((p) => p.codigo === code);
                  if (found) setPoCosto(Number(found.precioCompra || found.precio * 0.7).toFixed(2));
                }}
              >
                {products.map((p) => (
                  <option key={p.codigo} value={p.codigo}>
                    {p.codigo} — {p.nombre} (Stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-6 col-md-1">
              <label htmlFor="poCantidad" className="form-label fw-bold small">
                Cant. *
              </label>
              <input
                type="number"
                id="poCantidad"
                className="form-control form-control-sm"
                min="1"
                value={poCantidad}
                onChange={(e) => setPoCantidad(e.target.value)}
              />
            </div>
            <div className="col-6 col-md-1">
              <label htmlFor="poCosto" className="form-label fw-bold small">
                Costo $
              </label>
              <input
                type="number"
                step="0.01"
                id="poCosto"
                className="form-control form-control-sm"
                value={poCosto}
                onChange={(e) => setPoCosto(e.target.value)}
              />
            </div>
            <div className="col-md-2 d-grid">
              <button type="submit" className="btn btn-navy btn-sm">
                <i className="bi bi-cart-plus me-1" aria-hidden="true" />
                Nueva OC
              </button>
            </div>
          </form>

          <div className="table-responsive">
            <table className="table table-sm table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col">N° Orden</th>
                  <th scope="col">Proveedor</th>
                  <th scope="col">Detalle</th>
                  <th scope="col">Estado</th>
                  <th scope="col" className="text-end">
                    Monto
                  </th>
                  <th scope="col" className="text-end">
                    Recepción en Bodega
                  </th>
                </tr>
              </thead>
              <tbody>
                {poSlice.map((o) => {
                  const isPending = o.estado !== 'R';
                  return (
                    <tr key={o.numero}>
                      <td>
                        <strong>{o.codigo}</strong>
                      </td>
                      <td>{o.proveedorNombre}</td>
                      <td>
                        <small>{(o.items || []).map((i) => `${i.productoCodigo} × ${i.cantidad}`).join(', ')}</small>
                      </td>
                      <td>
                        <span className={`badge ${o.estado === 'R' ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {o.estadoLabel}
                        </span>
                      </td>
                      <td className="text-end fw-bold">${Number(o.monto).toFixed(2)}</td>
                      <td className="text-end">
                        {isPending ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-coral"
                            onClick={() => handleReceivePurchase(o.numero)}
                          >
                            <i className="bi bi-box-arrow-in-down me-1" aria-hidden="true" />
                            Recibir en Bodega
                          </button>
                        ) : (
                          <small className="text-success fw-bold">
                            {(o.lotes || []).map((l) => `Lote #${l.lotNumero} (Saldo: ${l.saldo})`).join(', ') ||
                              'Ingresado en BOD1'}
                          </small>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <PaginationBar
          page={poPage}
          pageSize={8}
          totalItems={purchases.length}
          itemLabel="órdenes de compra"
          onPageChange={setPoPage}
        />
      </section>

      {/* Sección 2: Kardex de Inventario (Contenedor separado) */}
      <section className="card border-0 shadow-sm mb-5" aria-labelledby="kardexHeading">
        <div className="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <h2 className="h5 mb-0 text-navy fw-bold" id="kardexHeading">
              <i className="bi bi-journal-text me-2" style={{ color: 'var(--coral)' }} aria-hidden="true" />
              Kardex de Inventario
            </h2>
            <small className="text-muted">
              Control cronológico de ingresos por compras y egresos por ventas con trazabilidad de lote.
            </small>
          </div>
          <div className="d-flex align-items-center gap-2">
            <label htmlFor="kardexProductFilter" className="small fw-bold mb-0">
              Filtrar producto:
            </label>
            <select
              id="kardexProductFilter"
              className="form-select form-select-sm"
              style={{ width: 'auto', maxWidth: '260px' }}
              value={kardexFilter}
              onChange={(e) => handleKardexFilterChange(e.target.value)}
            >
              <option value="ALL">Todos los productos</option>
              {products.map((p) => (
                <option key={p.codigo} value={p.codigo}>
                  {p.codigo} — {p.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="table-responsive">
          <table className="table table-sm table-striped align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col">Kardex</th>
                <th scope="col">Fecha</th>
                <th scope="col">Producto</th>
                <th scope="col">Movimiento</th>
                <th scope="col">Bodega</th>
                <th scope="col">Lote</th>
                <th scope="col">Documento</th>
                <th scope="col" className="text-end">
                  Cantidad
                </th>
              </tr>
            </thead>
            <tbody>
              {krdSlice.map((m) => {
                const isIng = m.transaccionTipo === 'I';
                const docRef = m.facturaCodigo
                  ? `Venta ${m.facturaCodigo}`
                  : m.ordenCompraNumero
                    ? `Compra OC-${String(m.ordenCompraNumero).padStart(4, '0')}`
                    : 'Ajuste';
                return (
                  <tr key={m.numero}>
                    <td>
                      <strong>#{m.numero}</strong>
                    </td>
                    <td>
                      <small>{new Date(m.fecha).toLocaleString('es-EC')}</small>
                    </td>
                    <td>
                      <code>{m.productoCodigo}</code> <small>{m.productoNombre}</small>
                    </td>
                    <td>
                      <span className={`badge ${isIng ? 'bg-success' : 'bg-danger'}`}>
                        {m.transaccionCodigo} ({isIng ? 'INGRESO' : 'EGRESO'})
                      </span>
                    </td>
                    <td>{m.bodCodigo}</td>
                    <td>{m.loteNumero ? <code>Lote #{m.loteNumero}</code> : '—'}</td>
                    <td>
                      <small>{docRef}</small>
                    </td>
                    <td className={`text-end fw-bold ${isIng ? 'text-success' : 'text-danger'}`}>
                      {isIng ? '+' : '-'}
                      {m.cantidad}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={kardexPage}
          pageSize={10}
          totalItems={kardexRows.length}
          itemLabel="movimientos"
          onPageChange={setKardexPage}
        />
      </section>

      {/* Sección 3: Gestión de Catálogo de Productos (Paginada) */}
      <section className="card border-0 shadow-sm mb-5" aria-labelledby="crudHeading">
        <div className="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <h2 className="h5 mb-0 text-navy fw-bold" id="crudHeading">
              <i className="bi bi-box-seam-fill me-2" style={{ color: 'var(--coral)' }} aria-hidden="true" />
              Gestión de Catálogo de Productos
            </h2>
            <small className="text-muted">Edición rápida de inventario, fracciones y precios por SKU.</small>
          </div>
          <div style={{ minWidth: '240px' }}>
            <label htmlFor="adminProductsSearch" className="visually-hidden">
              Buscar producto en catálogo
            </label>
            <input
              type="search"
              id="adminProductsSearch"
              className="form-control form-control-sm"
              placeholder="Buscar por SKU, nombre o categoría..."
              value={productsQuery}
              onChange={(e) => setProductsQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col">SKU</th>
                <th scope="col">Img</th>
                <th scope="col">Nombre</th>
                <th scope="col">Categoría</th>
                <th scope="col" className="text-end">
                  Precio
                </th>
                <th scope="col" className="text-center">
                  Stock
                </th>
                <th scope="col" className="text-end">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {prodSlice.map((p) => (
                <tr key={p.codigo}>
                  <td>
                    <code>{p.codigo}</code>
                  </td>
                  <td>
                    <img
                      src={p.imagen}
                      alt=""
                      style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '6px' }}
                    />
                  </td>
                  <td>
                    <strong>{p.nombre}</strong>
                    {(p.permiteFraccion || p.esGranel) && (
                      <div>
                        <small className="text-muted">
                          Granel ({p.unmCodigo}) · Mín {p.ventaMinima}
                        </small>
                      </div>
                    )}
                  </td>
                  <td>{p.categoria}</td>
                  <td className="text-end fw-bold">${Number(p.precio).toFixed(2)}</td>
                  <td className="text-center">
                    <span className={`badge ${p.stock > 5 ? 'bg-success' : 'bg-warning text-dark'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="text-end text-nowrap">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-navy me-1"
                      aria-label={`Editar ${p.nombre}`}
                      onClick={() => openEditModal(p)}
                    >
                      <i className="bi bi-pencil-square" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      aria-label={`Eliminar ${p.nombre}`}
                      onClick={() => {
                        if (window.confirm(`¿Eliminar el producto ${p.codigo}?`)) {
                          handleDeleteProduct(p.codigo);
                        }
                      }}
                    >
                      <i className="bi bi-trash" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={productsPage}
          pageSize={10}
          totalItems={filteredProducts.length}
          itemLabel="productos"
          onPageChange={setProductsPage}
        />
      </section>

      {/* Sección 4: Inspector de Tablas del Sistema (Paginado) */}
      <section className="card border-0 shadow-sm" aria-labelledby="tablesHeading">
        <div className="card-header bg-white py-3">
          <h2 className="h5 mb-3 text-navy fw-bold" id="tablesHeading">
            <i className="bi bi-database-fill-gear me-2" style={{ color: 'var(--coral)' }} aria-hidden="true" />
            Inspector de Tablas del Sistema
          </h2>
          <div className="d-flex flex-wrap gap-2" role="tablist" aria-label="Tablas del sistema">
            {INSPECTOR_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeDbTab === t.id}
                className={`btn btn-sm btn-outline-navy admin-table-tab ${activeDbTab === t.id ? 'active' : ''}`}
                onClick={() => setActiveDbTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="table-responsive" role="tabpanel">
          <table className="table table-striped align-middle mb-0">
            <thead className="table-light">
              {activeDbTab === 'pedidos' && (
                <tr>
                  <th>N° Pedido</th>
                  <th>Cliente</th>
                  <th>Fecha</th>
                  <th>Pago / Entrega</th>
                  <th>Estado</th>
                  <th className="text-end">Total</th>
                </tr>
              )}
              {activeDbTab === 'usuarios' && (
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Roles</th>
                  <th>Estado</th>
                </tr>
              )}
              {activeDbTab === 'stockBodega' && (
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Bodega</th>
                  <th>Pasillo</th>
                  <th className="text-end">Existencia</th>
                </tr>
              )}
              {activeDbTab === 'categorias' && (
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Estado</th>
                </tr>
              )}
              {activeDbTab === 'marcas' && (
                <tr>
                  <th>Código</th>
                  <th>Marca</th>
                  <th>Garantía</th>
                  <th>Estado</th>
                </tr>
              )}
              {activeDbTab === 'cupones' && (
                <tr>
                  <th>Código</th>
                  <th>Descripción</th>
                  <th>Descuento</th>
                  <th>Estado</th>
                </tr>
              )}
              {activeDbTab === 'clientes' && (
                <tr>
                  <th>Cédula / RUC</th>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Teléfono</th>
                  <th>Tipo</th>
                </tr>
              )}
            </thead>
            <tbody>
              {dbSlice.map((row, idx) => {
                if (activeDbTab === 'pedidos') {
                  return (
                    <tr key={row.numero || idx}>
                      <td>
                        <strong>{row.codigo}</strong>
                      </td>
                      <td>{row.cliente}</td>
                      <td>{new Date(row.fecha).toLocaleString('es-EC')}</td>
                      <td>
                        <small>
                          {row.metodoPago} · {row.entrega}
                        </small>
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={row.estado}
                          onChange={(e) => handleOrderStatusChange(row.numero, e.target.value)}
                        >
                          {['PENDIENTE', 'PAGADO', 'EN_PREPARACION', 'ENVIADO', 'ENTREGADO', 'CANCELADO'].map(
                            (st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            )
                          )}
                        </select>
                      </td>
                      <td className="text-end fw-bold text-navy">${Number(row.total).toFixed(2)}</td>
                    </tr>
                  );
                }
                if (activeDbTab === 'usuarios') {
                  return (
                    <tr key={row.id || idx}>
                      <td>{row.id}</td>
                      <td>
                        <strong>{row.username}</strong>
                      </td>
                      <td>{row.nombre}</td>
                      <td>{row.correo}</td>
                      <td>
                        {(row.roles || []).map((r) => (
                          <span
                            key={r}
                            className={`badge ${r === 'ADMIN' ? 'badge-role-admin' : 'badge-role-user'} me-1`}
                          >
                            {r}
                          </span>
                        ))}
                      </td>
                      <td>
                        <span className="badge bg-success">{row.estado}</span>
                      </td>
                    </tr>
                  );
                }
                if (activeDbTab === 'stockBodega') {
                  return (
                    <tr key={`${row.productoCodigo}-${row.bodega}-${idx}`}>
                      <td>
                        <code>{row.productoCodigo}</code>
                      </td>
                      <td>{row.productoNombre}</td>
                      <td>{row.bodega}</td>
                      <td>{row.pasillo || 'General'}</td>
                      <td className="text-end fw-bold">{row.existencia}</td>
                    </tr>
                  );
                }
                if (activeDbTab === 'categorias') {
                  return (
                    <tr key={row.cat_codigo || idx}>
                      <td>
                        <code>{row.cat_codigo}</code>
                      </td>
                      <td>
                        <strong>{row.cat_nombre}</strong>
                      </td>
                      <td>{row.cat_descripcion}</td>
                      <td>
                        <span className="badge bg-success">{row.cat_estado}</span>
                      </td>
                    </tr>
                  );
                }
                if (activeDbTab === 'marcas') {
                  return (
                    <tr key={row.mar_codigo || idx}>
                      <td>
                        <code>{row.mar_codigo}</code>
                      </td>
                      <td>
                        <strong>{row.mar_nombre}</strong>
                      </td>
                      <td>{row.mar_garantia_meses} meses</td>
                      <td>
                        <span className="badge bg-success">{row.mar_estado}</span>
                      </td>
                    </tr>
                  );
                }
                if (activeDbTab === 'cupones') {
                  return (
                    <tr key={row.codigo || idx}>
                      <td>
                        <code>{row.codigo}</code>
                      </td>
                      <td>{row.descripcion}</td>
                      <td className="fw-bold">{row.porcentaje}%</td>
                      <td>
                        <span className="badge bg-success">{row.estado}</span>
                      </td>
                    </tr>
                  );
                }
                return (
                  <tr key={row.cli_ci_ruc || idx}>
                    <td>
                      <code>{row.cli_ci_ruc}</code>
                    </td>
                    <td>
                      <strong>{row.cli_nombre}</strong>
                    </td>
                    <td>{row.cli_correo}</td>
                    <td>{row.cli_telefono}</td>
                    <td>
                      <span className="badge bg-secondary">{row.cli_tipo_cliente}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={dbTabPage}
          pageSize={10}
          totalItems={activeDbRows.length}
          itemLabel="registros"
          onPageChange={setDbTabPage}
        />
      </section>

      {/* Modal Producto React Declarativo */}
      {prodModalOpen && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(9, 28, 34, 0.6)' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="adminModalTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setProdModalOpen(false);
          }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg">
              <div className="modal-header bg-light">
                <h2 className="modal-title h5 mb-0 text-navy" id="adminModalTitle">
                  {editingCode ? `Editar Producto (${editingCode})` : 'Nuevo Producto'}
                </h2>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Cerrar"
                  onClick={() => setProdModalOpen(false)}
                />
              </div>
              <form onSubmit={submitProductModal}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-4">
                      <label htmlFor="prodCodigo" className="form-label fw-bold small">
                        Código SKU
                      </label>
                      <input
                        type="text"
                        id="prodCodigo"
                        className="form-control"
                        disabled={Boolean(editingCode)}
                        placeholder="Auto"
                        value={prodForm.codigo}
                        onChange={(e) => setProdForm({ ...prodForm, codigo: e.target.value })}
                      />
                    </div>
                    <div className="col-md-8">
                      <label htmlFor="prodCategoria" className="form-label fw-bold small">
                        Categoría *
                      </label>
                      <select
                        id="prodCategoria"
                        className="form-select"
                        value={prodForm.categoria}
                        onChange={(e) => setProdForm({ ...prodForm, categoria: e.target.value })}
                      >
                        <option value="HERR">Herramientas (HERR)</option>
                        <option value="CONS">Construcción (CONS)</option>
                        <option value="PINT">Pintura (PINT)</option>
                        <option value="JARD">Jardín (JARD)</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label htmlFor="prodNombre" className="form-label fw-bold small">
                        Nombre del Producto *
                      </label>
                      <input
                        type="text"
                        id="prodNombre"
                        className="form-control"
                        required
                        minLength={3}
                        value={prodForm.nombre}
                        onChange={(e) => setProdForm({ ...prodForm, nombre: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label htmlFor="prodPrecio" className="form-label fw-bold small">
                        Precio Venta ($) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        id="prodPrecio"
                        className="form-control"
                        required
                        value={prodForm.precio}
                        onChange={(e) => setProdForm({ ...prodForm, precio: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label htmlFor="prodStock" className="form-label fw-bold small">
                        Stock Bodega *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        id="prodStock"
                        className="form-control"
                        required
                        value={prodForm.stock}
                        onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                      />
                    </div>
                    <div className="col-4">
                      <label htmlFor="prodUnidad" className="form-label fw-bold small">
                        Unidad *
                      </label>
                      <select
                        id="prodUnidad"
                        className="form-select"
                        value={prodForm.unmCodigo}
                        onChange={(e) => setProdForm({ ...prodForm, unmCodigo: e.target.value })}
                      >
                        <option value="UND">UND (Unidad)</option>
                        <option value="KG">KG (Kilogramo)</option>
                        <option value="GAL">GAL (Galón)</option>
                        <option value="SACO">SACO</option>
                      </select>
                    </div>
                    <div className="col-4">
                      <label htmlFor="prodPermiteFraccion" className="form-label fw-bold small">
                        ¿Fracciones?
                      </label>
                      <select
                        id="prodPermiteFraccion"
                        className="form-select"
                        value={prodForm.permiteFraccion}
                        onChange={(e) => setProdForm({ ...prodForm, permiteFraccion: e.target.value })}
                      >
                        <option value="N">No (Enteros)</option>
                        <option value="S">Sí (Granel)</option>
                      </select>
                    </div>
                    <div className="col-4">
                      <label htmlFor="prodVentaMinima" className="form-label fw-bold small">
                        Compra Mínima
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        id="prodVentaMinima"
                        className="form-control"
                        value={prodForm.ventaMinima}
                        onChange={(e) => setProdForm({ ...prodForm, ventaMinima: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="prodImagen" className="form-label fw-bold small">
                        URL Imagen (https://...)
                      </label>
                      <input
                        type="url"
                        id="prodImagen"
                        className="form-control"
                        value={prodForm.imagen}
                        onChange={(e) => setProdForm({ ...prodForm, imagen: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="prodDescripcion" className="form-label fw-bold small">
                        Descripción Técnica
                      </label>
                      <textarea
                        id="prodDescripcion"
                        rows="2"
                        className="form-control"
                        value={prodForm.descripcion}
                        onChange={(e) => setProdForm({ ...prodForm, descripcion: e.target.value })}
                      />
                    </div>
                  </div>
                  {prodModalError && (
                    <div className="alert alert-danger mt-3 mb-0 small" role="alert">
                      {prodModalError}
                    </div>
                  )}
                </div>
                <div className="modal-footer bg-light">
                  <button type="button" className="btn btn-secondary" onClick={() => setProdModalOpen(false)}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-coral">
                    Guardar en BD
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
