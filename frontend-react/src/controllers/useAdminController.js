import { useState, useEffect, useCallback, useMemo } from 'react';
import { AdminModel } from '../models/admin.model.js';
import { ProductModel } from '../models/product.model.js';
import { OrderModel } from '../models/order.model.js';
import { useToast } from './useAppContexts.js';

export function useAdminController() {
  const { showToast } = useToast();

  const [tablesData, setTablesData] = useState(null);
  const [schemaData, setSchemaData] = useState(null);
  const [products, setProducts] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [providers, setProviders] = useState([]);
  const [kardexRows, setKardexRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtros y paginación independiente por contenedor
  const [directoryQuery, setDirectoryQuery] = useState('');
  const [poPage, setPoPage] = useState(1);
  const [kardexFilter, setKardexFilter] = useState('ALL');
  const [kardexPage, setKardexPage] = useState(1);
  const [productsQuery, setProductsQuery] = useState('');
  const [productsPage, setProductsPage] = useState(1);
  const [activeDbTab, setActiveDbTab] = useState('pedidos');
  const [dbTabPage, setDbTabPage] = useState(1);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [tables, schema, fullProducts, pos, prvData, krd] = await Promise.all([
        AdminModel.getAllTables(),
        AdminModel.getSchema(),
        ProductModel.listAllFull({ onlyStock: false }),
        AdminModel.getPurchases(),
        AdminModel.listEntity('proveedor'),
        AdminModel.getKardex(kardexFilter),
      ]);
      setTablesData(tables);
      setSchemaData(schema);
      setProducts(fullProducts);
      setPurchases(pos);
      setProviders(prvData.rows || []);
      setKardexRows(krd);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [kardexFilter]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleKardexFilterChange = useCallback(async (productCode) => {
    setKardexFilter(productCode);
    setKardexPage(1);
    try {
      const rows = await AdminModel.getKardex(productCode);
      setKardexRows(rows);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [showToast]);

  const handleCreatePurchaseOrder = useCallback(
    async ({ prvCiRuc, productoId, cantidad, costoUnitario }) => {
      const created = await AdminModel.createPurchase({
        prvCiRuc,
        items: [{ productoId, cantidad, costoUnitario }],
      });
      showToast(`Orden ${created.codigo} emitida en estado PENDIENTE.`);
      await loadDashboard();
    },
    [loadDashboard, showToast]
  );

  const handleReceivePurchase = useCallback(
    async (ocNumero) => {
      try {
        const res = await AdminModel.receivePurchase(ocNumero, 'BOD1');
        showToast(`Orden ${res.codigo} ingresada a Bodega BOD1 (+Lote y +Kardex ING).`);
        await loadDashboard();
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [loadDashboard, showToast]
  );

  const handleSaveProduct = useCallback(
    async (editingCode, payload) => {
      if (editingCode) {
        await ProductModel.update(editingCode, payload);
        showToast(`Producto ${editingCode} actualizado correctamente.`);
      } else {
        const created = await ProductModel.create(payload);
        showToast(`Producto ${created.codigo} creado correctamente.`);
      }
      await loadDashboard();
    },
    [loadDashboard, showToast]
  );

  const handleDeleteProduct = useCallback(
    async (codigo) => {
      try {
        await ProductModel.remove(codigo);
        showToast(`Producto ${codigo} eliminado.`);
        await loadDashboard();
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [loadDashboard, showToast]
  );

  const handleOrderStatusChange = useCallback(
    async (orderId, estadoPedido) => {
      try {
        await OrderModel.updateStatus(orderId, estadoPedido);
        showToast(`Pedido #${orderId} actualizado a ${estadoPedido}.`);
        await loadDashboard();
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [loadDashboard, showToast]
  );

  const stats = useMemo(() => {
    const orders = tablesData?.pedidos || [];
    const revenue = orders
      .filter((o) => o.estado !== 'CANCELADO')
      .reduce((acc, o) => acc + Number(o.total || 0), 0);
    return {
      productsCount: tablesData?.productos?.length || products.length || 0,
      ordersCount: orders.length,
      usersCount: tablesData?.usuarios?.length || 0,
      revenue,
      tablesCount: schemaData?.totalTables || 35,
    };
  }, [tablesData, products.length, schemaData]);

  const filteredDirectoryGroups = useMemo(() => {
    const allTables = schemaData?.tables || [];
    const q = directoryQuery.trim().toLowerCase();
    const filtered = q
      ? allTables.filter(
          (t) =>
            t.label.toLowerCase().includes(q) ||
            t.key.toLowerCase().includes(q) ||
            t.group.toLowerCase().includes(q)
        )
      : allTables;

    const groups = new Map();
    filtered.forEach((t) => {
      if (!groups.has(t.group)) groups.set(t.group, []);
      groups.get(t.group).push({ ...t, num: allTables.indexOf(t) + 1 });
    });
    return Array.from(groups.entries());
  }, [schemaData, directoryQuery]);

  const filteredProducts = useMemo(() => {
    const q = productsQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        String(p.codigo || '').toLowerCase().includes(q) ||
        String(p.nombre || '').toLowerCase().includes(q) ||
        String(p.categoria || '').toLowerCase().includes(q)
    );
  }, [products, productsQuery]);

  const activeDbRows = useMemo(
    () => (tablesData ? tablesData[activeDbTab] || [] : []),
    [tablesData, activeDbTab]
  );

  return {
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
    setProductsQuery: (q) => {
      setProductsQuery(q);
      setProductsPage(1);
    },
    productsPage,
    setProductsPage,
    activeDbTab,
    setActiveDbTab: (tab) => {
      setActiveDbTab(tab);
      setDbTabPage(1);
    },
    dbTabPage,
    setDbTabPage,
    activeDbRows,
    handleCreatePurchaseOrder,
    handleReceivePurchase,
    handleSaveProduct,
    handleDeleteProduct,
    handleOrderStatusChange,
    reload: loadDashboard,
  };
}
