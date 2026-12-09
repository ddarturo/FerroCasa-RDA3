import { describe, it, expect, vi, afterEach } from 'vitest';
import { ProductModel } from '../models/product.model.js';

describe('ProductModel.list (Normalización de Paginación REST)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('mapea totalItems, currentPage e itemsPerPage de la API hacia { total, page, limit, totalPages }', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: [{ codigo: 'HER-001', nombre: 'Taladro' }],
          pagination: {
            totalItems: 103,
            itemsPerPage: 9,
            currentPage: 2,
            totalPages: 12,
          },
        }),
      })
    );

    const res = await ProductModel.list({ page: 2, limit: 9 });
    expect(res.items).toHaveLength(1);
    expect(res.pagination).toEqual({
      page: 2,
      limit: 9,
      total: 103,
      totalPages: 12,
    });
  });
});
