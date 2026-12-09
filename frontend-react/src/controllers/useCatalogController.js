import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductModel } from '../models/product.model.js';

export function useCatalogController() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categoria, setCategoria] = useState(() => searchParams.get('categoria') || 'all');
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(() => searchParams.get('q') || '');
  const [maxPrice, setMaxPrice] = useState(200);
  const [onlyStock, setOnlyStock] = useState(false);
  const [sort, setSort] = useState('default');
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Debounce en búsqueda para optimizar consumo de red (RDA 3 - Clase 14)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchTerm);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const urlCat = searchParams.get('categoria');
    const urlQ = searchParams.get('q');
    if (urlCat && urlCat !== categoria) setCategoria(urlCat);
    if (urlQ !== null && urlQ !== searchTerm) {
      setSearchTerm(urlQ);
      setDebouncedQuery(urlQ);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await ProductModel.list({
        page,
        limit: 9,
        categoria,
        q: debouncedQuery,
        maxPrice,
        onlyStock,
        sort,
      });
      setProducts(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, categoria, debouncedQuery, maxPrice, onlyStock, sort]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const changeCategory = useCallback(
    (nextCat) => {
      setCategoria(nextCat);
      setPage(1);
      const next = new URLSearchParams(searchParams);
      if (nextCat === 'all') next.delete('categoria');
      else next.set('categoria', nextCat);
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const changeSearch = useCallback((val) => {
    setSearchTerm(val);
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setCategoria('all');
    setSearchTerm('');
    setDebouncedQuery('');
    setMaxPrice(200);
    setOnlyStock(false);
    setSort('default');
    setPage(1);
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  return {
    products,
    pagination,
    loading,
    error,
    categoria,
    searchTerm,
    maxPrice,
    onlyStock,
    sort,
    page,
    setMaxPrice: (v) => {
      setMaxPrice(v);
      setPage(1);
    },
    setOnlyStock: (v) => {
      setOnlyStock(v);
      setPage(1);
    },
    setSort: (v) => {
      setSort(v);
      setPage(1);
    },
    setPage,
    changeCategory,
    changeSearch,
    resetFilters,
    reload: fetchCatalog,
  };
}
