import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../controllers/contexts.js';
import { ProtectedRoute } from '../views/components/ProtectedRoute.jsx';

function renderWithAuth(authValue, initialPath = '/admin') {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter
        initialEntries={[initialPath]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/login" element={<div>Pantalla Login</div>} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <div>Panel Admin Protegido</div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/mis-pedidos"
            element={
              <ProtectedRoute>
                <div>Mis Pedidos Privados</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('ProtectedRoute (Control de acceso JWT y RBAC)', () => {
  it('redirige a /login cuando el usuario no está autenticado', () => {
    renderWithAuth({ isAuthenticated: false, isAdmin: false }, '/mis-pedidos');
    expect(screen.getByText('Pantalla Login')).toBeInTheDocument();
  });

  it('muestra 403 Forbidden si un usuario normal intenta acceder a ruta ADMIN', () => {
    renderWithAuth({ isAuthenticated: true, isAdmin: false }, '/admin');
    expect(screen.getByText(/403 Forbidden/i)).toBeInTheDocument();
    expect(screen.queryByText('Panel Admin Protegido')).not.toBeInTheDocument();
  });

  it('permite el acceso a la vista protegida cuando el usuario posee rol ADMIN', () => {
    renderWithAuth({ isAuthenticated: true, isAdmin: true }, '/admin');
    expect(screen.getByText('Panel Admin Protegido')).toBeInTheDocument();
  });
});
