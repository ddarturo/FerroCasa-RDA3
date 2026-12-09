import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SecurityModel } from '../../models/security.model.js';
import { useAuth, useToast } from '../../controllers/useAppContexts.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, isAdmin, login, register, logout } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [regForm, setRegForm] = useState({
    username: '',
    email: '',
    nombre: '',
    cedula: '',
    telefono: '',
    direccion: '',
    password: '',
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const rawRedirect = searchParams.get('redirect');
  const getSafeDestination = (loggedUser) => {
    if (rawRedirect) return SecurityModel.safeRedirectPath(rawRedirect, '/catalogo');
    const roleIsAdmin =
      String(loggedUser?.role || '').toLowerCase() === 'admin' ||
      (Array.isArray(loggedUser?.roles) && loggedUser.roles.includes('admin'));
    return roleIsAdmin ? '/admin' : '/catalogo';
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (identifier.trim().length < 3 || password.length < 4) {
      setErrorMsg('Ingresa tu usuario o correo y contraseña válida.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login(identifier, password);
      showToast(`Bienvenido, ${loggedUser.nombre || loggedUser.username}.`);
      navigate(getSafeDestination(loggedUser), { replace: true });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (regForm.username.trim().length < 3) {
      setErrorMsg('El nombre de usuario debe tener al menos 3 caracteres.');
      return;
    }
    if (!SecurityModel.validateEmail(regForm.email)) {
      setErrorMsg('Ingresa un correo electrónico válido.');
      return;
    }
    if (!SecurityModel.validateCedulaOrRuc(regForm.cedula)) {
      setErrorMsg('Ingresa una cédula (10 dígitos) o RUC válido (13 dígitos).');
      return;
    }
    if (!SecurityModel.validatePassword(regForm.password)) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setSubmitting(true);
    try {
      const createdUser = await register(regForm);
      showToast('Cuenta creada e iniciada correctamente.');
      navigate(getSafeDestination(createdUser), { replace: true });
    } catch (err) {
      const details = err.details?.map((d) => d.message).join(' ') || '';
      setErrorMsg(`${err.message} ${details}`.trim());
    } finally {
      setSubmitting(false);
    }
  };

  if (isAuthenticated && user) {
    return (
      <div className="container py-5">
        <div className="auth-card p-4 p-md-5 text-center">
          <i className="bi bi-person-check-fill fs-1 text-success mb-2" aria-hidden="true" />
          <h1 className="h3 text-navy mb-1">Sesión Activa: {user.nombre || user.username}</h1>
          <p className="text-muted small mb-4">
            {user.email} · Rol: <strong>{isAdmin ? 'ADMIN' : 'USER'}</strong>
          </p>
          <div className="d-flex justify-content-center gap-2 flex-wrap">
            {isAdmin && (
              <button type="button" className="btn btn-coral" onClick={() => navigate('/admin')}>
                Ir al Panel Admin
              </button>
            )}
            <button type="button" className="btn btn-navy" onClick={() => navigate('/mis-pedidos')}>
              Ver Mis Pedidos
            </button>
            <button type="button" className="btn btn-outline-danger" onClick={logout}>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="auth-card p-4 p-md-5">
        <div className="text-center mb-4">
          <span className="eyebrow">AUTENTICACIÓN JWT SEGURA</span>
          <h1 className="h2 text-navy mb-0">Acceso FerroCasa</h1>
        </div>

        <ul className="nav nav-tabs nav-fill mb-4" role="tablist">
          <li className="nav-item" role="presentation">
            <button
              type="button"
              className={`nav-link fw-bold ${tab === 'login' ? 'active' : ''}`}
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => {
                setTab('login');
                setErrorMsg('');
              }}
            >
              Iniciar Sesión
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              type="button"
              className={`nav-link fw-bold ${tab === 'register' ? 'active' : ''}`}
              role="tab"
              aria-selected={tab === 'register'}
              onClick={() => {
                setTab('register');
                setErrorMsg('');
              }}
            >
              Crear Cuenta
            </button>
          </li>
        </ul>

        {errorMsg && (
          <div className="alert alert-danger small" role="alert">
            {errorMsg}
          </div>
        )}

        {tab === 'login' ? (
          <form onSubmit={handleLoginSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="loginIdentifier" className="form-label fw-bold small">
                Usuario o Correo Electrónico
              </label>
              <input
                type="text"
                id="loginIdentifier"
                className="form-control"
                autoComplete="username"
                placeholder="carlos@ferrocasa.com.ec"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label htmlFor="loginPassword" className="form-label fw-bold small">
                Contraseña
              </label>
              <input
                type="password"
                id="loginPassword"
                className="form-control"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-coral btn-lg w-100" disabled={submitting}>
              {submitting ? 'Verificando JWT...' : 'Ingresar a mi Cuenta'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} noValidate>
            <div className="row g-2">
              <div className="col-md-6 mb-2">
                <label htmlFor="regUsername" className="form-label fw-bold small">
                  Usuario *
                </label>
                <input
                  type="text"
                  id="regUsername"
                  className="form-control form-control-sm"
                  value={regForm.username}
                  onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                />
              </div>
              <div className="col-md-6 mb-2">
                <label htmlFor="regCedula" className="form-label fw-bold small">
                  Cédula / RUC *
                </label>
                <input
                  type="text"
                  id="regCedula"
                  className="form-control form-control-sm"
                  value={regForm.cedula}
                  onChange={(e) => setRegForm({ ...regForm, cedula: e.target.value })}
                />
              </div>
              <div className="col-12 mb-2">
                <label htmlFor="regNombre" className="form-label fw-bold small">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  id="regNombre"
                  className="form-control form-control-sm"
                  value={regForm.nombre}
                  onChange={(e) => setRegForm({ ...regForm, nombre: e.target.value })}
                />
              </div>
              <div className="col-md-6 mb-2">
                <label htmlFor="regEmail" className="form-label fw-bold small">
                  Correo *
                </label>
                <input
                  type="email"
                  id="regEmail"
                  className="form-control form-control-sm"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                />
              </div>
              <div className="col-md-6 mb-2">
                <label htmlFor="regPhone" className="form-label fw-bold small">
                  Teléfono
                </label>
                <input
                  type="tel"
                  id="regPhone"
                  className="form-control form-control-sm"
                  value={regForm.telefono}
                  onChange={(e) => setRegForm({ ...regForm, telefono: e.target.value })}
                />
              </div>
              <div className="col-12 mb-2">
                <label htmlFor="regAddress" className="form-label fw-bold small">
                  Dirección
                </label>
                <input
                  type="text"
                  id="regAddress"
                  className="form-control form-control-sm"
                  value={regForm.direccion}
                  onChange={(e) => setRegForm({ ...regForm, direccion: e.target.value })}
                />
              </div>
              <div className="col-12 mb-3">
                <label htmlFor="regPass" className="form-label fw-bold small">
                  Contraseña (mínimo 6 caracteres) *
                </label>
                <input
                  type="password"
                  id="regPass"
                  className="form-control form-control-sm"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-navy btn-lg w-100" disabled={submitting}>
              {submitting ? 'Registrando...' : 'Crear Cuenta'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
