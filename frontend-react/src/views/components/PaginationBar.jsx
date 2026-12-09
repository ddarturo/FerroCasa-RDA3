export function PaginationBar({
  page = 1,
  pageSize = 10,
  totalItems = 0,
  itemLabel = 'registros',
  onPageChange,
  className = 'card-footer bg-white py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2',
}) {
  if (!totalItems || totalItems <= 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(totalItems, safePage * pageSize);

  const pages = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (safePage > 3) pages.push('...');
    for (let i = Math.max(2, safePage - 1); i <= Math.min(totalPages - 1, safePage + 1); i++) {
      pages.push(i);
    }
    if (safePage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  return (
    <div className={className}>
      <small className="text-muted">
        Mostrando <strong>{startIdx}–{endIdx}</strong> de <strong>{totalItems}</strong> {itemLabel}
      </small>
      {totalPages > 1 && (
        <nav aria-label={`Paginación de ${itemLabel}`} className="d-flex align-items-center gap-1 flex-wrap">
          <button
            type="button"
            className="p-btn btn-sm"
            disabled={safePage <= 1}
            aria-label="Página anterior"
            onClick={() => onPageChange(safePage - 1)}
          >
            &laquo;
          </button>
          {pages.map((p, idx) =>
            p === '...' ? (
              <span key={`ellipsis-${idx}`} className="px-1 text-muted small">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                className={`p-btn btn-sm ${p === safePage ? 'active' : ''}`}
                aria-current={p === safePage ? 'page' : undefined}
                onClick={() => p !== safePage && onPageChange(p)}
              >
                {p}
              </button>
            )
          )}
          <button
            type="button"
            className="p-btn btn-sm"
            disabled={safePage >= totalPages}
            aria-label="Página siguiente"
            onClick={() => onPageChange(safePage + 1)}
          >
            &raquo;
          </button>
        </nav>
      )}
    </div>
  );
}
