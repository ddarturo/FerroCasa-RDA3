import { useToast } from '../../controllers/useAppContexts.js';

export function ToastContainer() {
  const { toasts, removeToast } = useToast();
  if (!toasts || toasts.length === 0) return null;

  return (
    <div id="toastContainer" className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((t) => {
        const icon =
          t.type === 'error'
            ? 'bi-exclamation-octagon-fill'
            : t.type === 'warning'
              ? 'bi-exclamation-triangle-fill'
              : 'bi-check-circle-fill';
        const iconColor = t.type === 'error' ? '#ff6b6b' : 'var(--lime)';

        return (
          <div key={t.id} className="accessible-toast show" role="status">
            <i className={`bi ${icon}`} aria-hidden="true" style={{ fontSize: '1.2rem', color: iconColor }} />
            <span>{t.message}</span>
            <button
              type="button"
              className="btn-close btn-close-white ms-2"
              style={{ fontSize: '0.7rem' }}
              aria-label="Cerrar notificación"
              onClick={() => removeToast(t.id)}
            />
          </div>
        );
      })}
    </div>
  );
}
