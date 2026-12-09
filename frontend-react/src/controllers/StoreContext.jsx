import { useState, useEffect, useCallback, useMemo } from 'react';
import { StoreModel, DEFAULT_STORES, DEFAULT_CITIES } from '../models/store.model.js';
import { StoreContext } from './contexts.js';
import { useToast } from './useAppContexts.js';

export function StoreProvider({ children }) {
  const { showToast } = useToast();
  const [stores, setStores] = useState(DEFAULT_STORES);
  const [cities, setCities] = useState(DEFAULT_CITIES);
  const [selectedCity, setSelectedCity] = useState(() => StoreModel.getSelectedCity());
  const [selectedStore, setSelectedStore] = useState(() => StoreModel.getSelectedStore(DEFAULT_STORES));

  const refreshLocations = useCallback(async () => {
    const [liveStores, liveCities] = await Promise.all([
      StoreModel.fetchStores(),
      StoreModel.fetchCities(),
    ]);
    setStores(liveStores);
    setCities(liveCities);
    setSelectedStore(StoreModel.getSelectedStore(liveStores));
  }, []);

  useEffect(() => {
    refreshLocations();
  }, [refreshLocations]);

  const selectStoreOrCity = useCallback(
    ({ codigo = null, city = null, silent = false } = {}) => {
      const { store, city: chosenCity } = StoreModel.setSelectedStore({ codigo, city }, stores);
      setSelectedStore(store);
      setSelectedCity(chosenCity);
      if (!silent && showToast) {
        showToast(
          codigo
            ? `Ubicación y tienda actualizadas: ${store.descripcion} (${chosenCity})`
            : `Ciudad de entrega actualizada: ${chosenCity}`
        );
      }
      return store;
    },
    [stores, showToast]
  );

  const value = useMemo(
    () => ({
      stores,
      cities,
      selectedCity,
      selectedStore,
      selectStoreOrCity,
      refreshLocations,
    }),
    [stores, cities, selectedCity, selectedStore, selectStoreOrCity, refreshLocations]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
