import { describe, it, expect, beforeEach } from 'vitest';
import { StoreModel, DEFAULT_STORES } from '../models/store.model.js';

describe('StoreModel (Sucursales, Ciudades y Persistencia)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('encuentra sucursal exacta por código y por ciudad normalizada', () => {
    const byCode = StoreModel.findStoreByCode('suc-cue1', DEFAULT_STORES);
    expect(byCode?.descripcion).toBe('Sucursal Cuenca España');

    const byCity = StoreModel.findStoreByCity('guayaquil', DEFAULT_STORES);
    expect(byCity?.codigo).toBe('SUC-GYE1');
  });

  it('persiste la sucursal y ciudad seleccionadas en localStorage para autocompletar checkout', () => {
    const result = StoreModel.setSelectedStore({ codigo: 'SUC-AMB1' }, DEFAULT_STORES);
    expect(result.store.codigo).toBe('SUC-AMB1');
    expect(result.city).toBe('Ambato, Tungurahua');

    const persisted = StoreModel.getSelectedStore(DEFAULT_STORES);
    expect(persisted.codigo).toBe('SUC-AMB1');
    expect(StoreModel.getSelectedCity()).toBe('Ambato, Tungurahua');
  });
});
