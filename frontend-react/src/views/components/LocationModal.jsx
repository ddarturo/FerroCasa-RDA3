import { useEffect, useMemo } from 'react';
import { useStore } from '../../controllers/useAppContexts.js';

export function LocationModal({ isOpen, onClose, returnFocusRef }) {
  const { stores, cities, selectedStore, selectedCity, selectStoreOrCity } = useStore();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        returnFocusRef?.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, returnFocusRef]);

  const extraCities = useMemo(() => {
    const coveredCodes = new Set(stores.map((s) => String(s.ciudadCodigo || '').toUpperCase()));
    const coveredNames = new Set(
      stores.map((s) => String(s.ciudad || '').split(',')[0].trim().toLowerCase())
    );
    return (cities || []).filter((c) => {
      const code = String(c.codigo || '').toUpperCase();
      const first = String(c.nombre || '').split(',')[0].trim().toLowerCase();
      return !coveredCodes.has(code) && !coveredNames.has(first);
    });
  }, [stores, cities]);

  if (!isOpen) return null;

  const handleClose = () => {
    onClose();
    setTimeout(() => returnFocusRef?.current?.focus(), 0);
  };

  return (
    <div
      className="modal fade show d-block"
      style={{ backgroundColor: 'rgba(9, 28, 34, 0.6)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="locationModalLabel"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content shadow-lg">
          <div className="modal-header bg-light">
            <h2 className="modal-title h5 mb-0 text-navy" id="locationModalLabel">
              <i className="bi bi-geo-alt-fill me-2" style={{ color: 'var(--coral)' }} aria-hidden="true" />
              Selecciona tu Ciudad o Tienda de Retiro
            </h2>
            <button type="button" className="btn-close" aria-label="Cerrar modal de ubicación" onClick={handleClose} />
          </div>

          <div className="modal-body p-0">
            <div className="list-group list-group-flush">
              {stores.map((s) => {
                const isActive =
                  selectedStore?.codigo === s.codigo && selectedCity === s.ciudad;
                return (
                  <button
                    key={s.codigo}
                    type="button"
                    className={`list-group-item list-group-item-action py-3 location-option-btn ${isActive ? 'active' : ''}`}
                    data-city={s.ciudad}
                    data-store={s.codigo}
                    onClick={() => {
                      selectStoreOrCity({ codigo: s.codigo, city: s.ciudad });
                      handleClose();
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center gap-2">
                      <div>
                        <strong>{s.descripcion}</strong> · {s.ciudad}
                        <div className="small">
                          {s.direccion} · {s.horario || 'Retiro disponible'}
                        </div>
                      </div>
                      <span
                        className={`badge ${isActive ? 'bg-light text-dark' : 'bg-success-subtle text-success'}`}
                      >
                        {isActive ? 'Activa' : `${s.tiempoEntregaHoras || 24}h`}
                      </span>
                    </div>
                  </button>
                );
              })}

              {extraCities.map((c) => {
                const isActive =
                  selectedCity.toLowerCase() === String(c.nombre || '').toLowerCase();
                return (
                  <button
                    key={c.codigo}
                    type="button"
                    className={`list-group-item list-group-item-action py-3 location-option-btn ${isActive ? 'active' : ''}`}
                    data-city={c.nombre}
                    data-store=""
                    onClick={() => {
                      selectStoreOrCity({ codigo: null, city: c.nombre });
                      handleClose();
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center gap-2">
                      <div>
                        <strong>{c.nombre}</strong>
                        {c.provincia ? ` · ${c.provincia}` : ''}
                        <div className="small">
                          Cobertura de envío a domicilio ({c.tiempoEntregaHoras || 24}h)
                        </div>
                      </div>
                      <span
                        className={`badge ${isActive ? 'bg-light text-dark' : 'bg-info-subtle text-dark'}`}
                      >
                        {isActive ? 'Activa' : 'Envío'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="modal-footer bg-light">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleClose}>
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
