import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { MainLayout } from '../views/layouts/MainLayout.jsx';
import { ProtectedRoute } from '../views/components/ProtectedRoute.jsx';

// Lazy loading por ruta para optimización de rendimiento del bundle (Clase 14)
const HomePage = lazy(() => import('../views/pages/HomePage.jsx'));
const CatalogPage = lazy(() => import('../views/pages/CatalogPage.jsx'));
const ProductDetailPage = lazy(() => import('../views/pages/ProductDetailPage.jsx'));
const CartPage = lazy(() => import('../views/pages/CartPage.jsx'));
const CheckoutPage = lazy(() => import('../views/pages/CheckoutPage.jsx'));
const ConfirmationPage = lazy(() => import('../views/pages/ConfirmationPage.jsx'));
const LoginPage = lazy(() => import('../views/pages/LoginPage.jsx'));
const MyOrdersPage = lazy(() => import('../views/pages/MyOrdersPage.jsx'));
const AboutStoresPage = lazy(() => import('../views/pages/AboutStoresPage.jsx'));
const ContactPage = lazy(() => import('../views/pages/ContactPage.jsx'));
const AdminDashboardPage = lazy(() => import('../views/pages/AdminDashboardPage.jsx'));
const AdminEntityPage = lazy(() => import('../views/pages/AdminEntityPage.jsx'));
const NotFoundPage = lazy(() => import('../views/pages/NotFoundPage.jsx'));

function PageFallback() {
  return (
    <div className="container py-5 text-center" role="status">
      <div className="spinner-border text-navy" aria-hidden="true" />
      <p className="mt-2 text-muted small">Cargando vista...</p>
    </div>
  );
}

export function AppRouter() {
  return (
    <MainLayout>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalogo" element={<CatalogPage />} />
          <Route path="/producto/:id" element={<ProductDetailPage />} />
          <Route path="/carrito" element={<CartPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/nosotros" element={<AboutStoresPage />} />
          <Route path="/contacto" element={<ContactPage />} />

          {/* Rutas protegidas (requieren JWT válido) */}
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/confirmacion"
            element={
              <ProtectedRoute>
                <ConfirmationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mis-pedidos"
            element={
              <ProtectedRoute>
                <MyOrdersPage />
              </ProtectedRoute>
            }
          />

          {/* Rutas exclusivas Rol ADMIN (RBAC estricto) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/tabla/:entity"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminEntityPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </MainLayout>
  );
}
