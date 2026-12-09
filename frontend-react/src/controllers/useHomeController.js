import { useState, useEffect } from 'react';
import { ProductModel } from '../models/product.model.js';

export function useHomeController() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadFeatured() {
      setLoading(true);
      setError(null);
      try {
        const res = await ProductModel.list({ page: 1, limit: 8, onlyStock: true });
        if (active) setFeatured(res.items);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  return { featured, loading, error };
}
