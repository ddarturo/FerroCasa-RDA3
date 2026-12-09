import { Link } from 'react-router-dom';
import { useCatalogController } from '../../controllers/useCatalogController.js';
import { useCart } from '../../controllers/useAppContexts.js';
import { ProductCard } from '../components/ProductCard.jsx';
import { PaginationBar } from '../components/PaginationBar.jsx';

const CATEGORIES = [
  { id: 'all', label: 'Todas las categorías' },
  { id: 'Herramientas', label: 'Herramientas' },
  { id: 'Construcción', label: 'Construcción' },
  { id: 'Pintura', label: 'Pintura' },
  { id: 'Jardín', label: 'Jardinería' },
];

export default function CatalogPage() {
  const {
    products,
    pagination,
    loading,
    error,
    categoria,
    searchTerm,
    maxPrice,
    onlyStock,
    sort,
    setMaxPrice,
    setOnlyStock,
    setSort,
    setPage,
    changeCategory,
    changeSearch,
    resetFilters,
  } = useCatalogController();

  const { addItem } = useCart();

  return (
    <>
      <nav aria-label="Miga de pan" className="breadcrumb-wrapper">
        <div className="container">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/">Inicio</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Catálogo
            </li>
          </ol>
        </div>
      </nav>

      <div className="container py-4">
        <div className="mb-4">
          <span className="eyebrow">CATÁLOGO FERRECASA</span>
          <h1 className="h2 text-navy mb-0">Herramientas y Materiales</h1>
        </div>

        <div className="row g-4">
          <aside className="col-lg-3" aria-label="Filtros del catálogo">
            <div className="card border-0 shadow-sm p-3 bg-white rounded-3">
              <h2 className="h6 text-navy fw-bold pb-2 border-bottom mb-3">Filtrar Productos</h2>

              <div className="mb-3">
                <label htmlFor="catalogSearchInput" className="form-label small fw-bold">
                  Buscar por nombre o SKU
                </label>
                <input
                  type="search"
                  id="catalogSearchInput"
                  className="form-control form-control-sm"
                  placeholder="Ej. Taladro, Mortero, HER-001..."
                  value={searchTerm}
                  onChange={(e) => changeSearch(e.target.value)}
                />
              </div>

              <fieldset className="mb-3">
                <legend className="form-label small fw-bold">Categoría</legend>
                <div role="radiogroup" aria-label="Categorías">
                  {CATEGORIES.map((cat) => (
                    <div className="form-check" key={cat.id}>
                      <input
                        className="form-check-input"
                        type="radio"
                        name="catalogCategory"
                        id={`cat-${cat.id}`}
                        checked={categoria.toLowerCase() === cat.id.toLowerCase()}
                        onChange={() => changeCategory(cat.id)}
                      />
                      <label className="form-check-label small" htmlFor={`cat-${cat.id}`}>
                        {cat.label}
                      </label>
                    </div>
                  ))}
                </div>
              </fieldset>

              <div className="mb-3">
                <label htmlFor="priceRangeInput" className="form-label small fw-bold d-flex justify-content-between">
                  <span>Precio máximo:</span>
                  <span className="text-coral">${maxPrice}</span>
                </label>
                <input
                  type="range"
                  className="form-range"
                  id="priceRangeInput"
                  min="10"
                  max="200"
                  step="5"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                />
              </div>

              <div className="form-check mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="onlyStockCheck"
                  checked={onlyStock}
                  onChange={(e) => setOnlyStock(e.target.checked)}
                />
                <label className="form-check-label small" htmlFor="onlyStockCheck">
                  Solo productos con stock disponible
                </label>
              </div>

              <button type="button" className="btn btn-outline-navy btn-sm w-100" onClick={resetFilters}>
                Limpiar Filtros
              </button>
            </div>
          </aside>

          <section className="col-lg-9">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 bg-white p-3 rounded-3 shadow-sm">
              <h2 className="h6 mb-0 text-navy" id="catalogResultsHeading">
                Mostrando {products.length} de {pagination.total} productos (Página {pagination.page} de{' '}
                {pagination.totalPages || 1})
              </h2>
              <div className="d-flex align-items-center gap-2">
                <label htmlFor="catalogSortSelect" className="small fw-bold mb-0">
                  Ordenar:
                </label>
                <select
                  id="catalogSortSelect"
                  className="form-select form-select-sm"
                  style={{ width: 'auto' }}
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="default">Relevancia</option>
                  <option value="price-asc">Menor precio</option>
                  <option value="price-desc">Mayor precio</option>
                  <option value="rating-desc">Mejor calificados</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-5" role="status">
                <div className="spinner-border text-navy" aria-hidden="true" />
                <p className="mt-2 text-muted">Cargando resultados...</p>
              </div>
            ) : error ? (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            ) : products.length === 0 ? (
              <div className="card border-0 shadow-sm p-5 text-center">
                <i className="bi bi-search fs-1 text-muted mb-2" aria-hidden="true" />
                <h3 className="h5 text-navy">No se encontraron productos</h3>
                <p className="text-muted small mb-3">
                  Prueba ampliando el rango de precio o limpiando tus filtros de búsqueda.
                </p>
                <div>
                  <button type="button" className="btn btn-coral btn-sm" onClick={resetFilters}>
                    Ver todo el catálogo
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="row g-4" id="catalogGrid">
                  {products.map((prod) => (
                    <ProductCard
                      key={prod.codigo}
                      product={prod}
                      colClass="col-12 col-sm-6 col-xl-4"
                      showSpecsBtn
                      onAddCart={addItem}
                    />
                  ))}
                </div>
                <div className="mt-4">
                  <PaginationBar
                    page={pagination.page}
                    pageSize={pagination.limit || 9}
                    totalItems={pagination.total}
                    itemLabel="productos"
                    onPageChange={(nextPage) => setPage(nextPage)}
                    className="bg-white p-3 rounded-3 shadow-sm d-flex flex-wrap justify-content-between align-items-center gap-2"
                  />
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
