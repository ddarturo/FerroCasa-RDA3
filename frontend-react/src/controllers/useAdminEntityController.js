import { useState, useEffect, useCallback, useMemo } from 'react';
import { AdminModel } from '../models/admin.model.js';
import { useToast } from './useAppContexts.js';

export function useAdminEntityController(entityKey) {
  const { showToast } = useToast();

  const [meta, setMeta] = useState(null);
  const [allTables, setAllTables] = useState([]);
  const [rows, setRows] = useState([]);
  const [fkOptions, setFkOptions] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadEntity = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [schemaRes, entityRes] = await Promise.all([
        AdminModel.getSchema(),
        AdminModel.listEntity(entityKey),
      ]);
      setAllTables(schemaRes.tables || []);
      setMeta(entityRes.meta);
      setRows(entityRes.rows || []);
      setFkOptions(entityRes.fkOptions || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [entityKey]);

  useEffect(() => {
    setPage(1);
    setSearchQuery('');
    loadEntity();
  }, [loadEntity]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(q))
    );
  }, [rows, searchQuery]);

  const saveRecord = useCallback(
    async (editingPk, payload) => {
      if (editingPk !== null && editingPk !== undefined) {
        await AdminModel.updateEntity(entityKey, editingPk, payload);
        showToast(`Registro actualizado en ${meta?.label || entityKey}.`);
      } else {
        await AdminModel.createEntity(entityKey, payload);
        showToast(`Registro creado en ${meta?.label || entityKey}.`);
      }
      await loadEntity();
    },
    [entityKey, meta, loadEntity, showToast]
  );

  const deleteRecord = useCallback(
    async (pk) => {
      try {
        await AdminModel.deleteEntity(entityKey, pk);
        showToast(`Registro '${pk}' eliminado de ${meta?.label || entityKey}.`);
        await loadEntity();
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [entityKey, meta, loadEntity, showToast]
  );

  return {
    meta,
    allTables,
    rows,
    filteredRows,
    fkOptions,
    searchQuery,
    setSearchQuery: (q) => {
      setSearchQuery(q);
      setPage(1);
    },
    page,
    setPage,
    loading,
    error,
    saveRecord,
    deleteRecord,
    reload: loadEntity,
  };
}
