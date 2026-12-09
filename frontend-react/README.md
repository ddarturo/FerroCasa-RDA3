# FerroCasa S.A. — Frontend Moderno en React (RDA 3)

Aplicación web cliente-servidor desarrollada con **React 18 + Vite + Bootstrap 5** bajo arquitectura estricta **MVC (Modelo - Vista - Controlador)** en el frontend, conectada a la API REST de **FerroCasa S.A.** (Node.js + Express + Prisma + PostgreSQL) con autenticación **JWT**, control de acceso por roles (**RBAC**: `ADMIN` / `USER`), mitigaciones **OWASP Top 10**, pruebas unitarias (**Vitest**), análisis estático (**ESLint**) y despliegue en la nube (**Vercel** + **Render**).

---

## 1. Arquitectura MVC en React (Frontend)

Para garantizar mantenibilidad y separación total de responsabilidades, la capa de presentación (`views/`) nunca ejecuta `fetch`, reglas de negocio ni acceso directo a `localStorage`. Toda la comunicación fluye estrictamente así:

```text
  Usuario (DOM / Eventos)
         │
         ▼
┌──────────────────────────────────────────────────────────┐
│ VIEW (src/views/pages/ & src/views/components/ & layouts)│
│ Renderizado JSX declarativo y Bootstrap 5.               │
│ Recibe props/estado desde Hooks Controladores.           │
└────────────────────────┬─────────────────────────────────┘
                         │ Eventos / Callbacks
                         ▼
┌──────────────────────────────────────────────────────────┐
│ CONTROLLER (src/controllers/)                            │
│ Custom Hooks por vista (useCatalogController, etc.) y    │
│ Context Providers (AuthContext, CartContext, StoreContext)│
│ Orquestan estado React, debounce y manejo de errores.    │
└────────────────────────┬─────────────────────────────────┘
                         │ Llamadas de dominio / API
                         ▼
┌──────────────────────────────────────────────────────────┐
│ MODEL (src/models/)                                      │
│ Reglas de negocio, cálculos (IVA 15%, 0.25kg, envío),    │
│ validación OWASP (SecurityModel) y cliente HTTP REST     │
│ (apiClient.js + JWT Bearer).                             │
└──────────────────────────────────────────────────────────┘
```

### Estructura de Carpetas

```text
frontend-react/
├── index.html
├── vite.config.js               # Vite + Rollup manualChunks + entorno Vitest (jsdom)
├── eslint.config.js             # ESLint 9 (React Hooks, React Refresh, seguridad)
├── vercel.json                  # Rewrite SPA (/(.*) -> /index.html)
├── .env.example                 # VITE_API_URL plantilla sin secretos
└── src/
    ├── main.jsx
    ├── App.jsx                  # BrowserRouter + Providers MVC
    ├── assets/
    │   └── styles.css           # Sistema de diseño FerroCasa (navy #0F172A + coral #FF5A36)
    ├── models/                  # CAPA MODELO: API REST, JWT, reglas de negocio y seguridad
    │   ├── apiClient.js         # Cliente Fetch centralizado, Bearer JWT, logging de errores y 401 handler
    │   ├── security.model.js    # Sanitización XSS, validación Cédula/RUC, anti-Open Redirect
    │   ├── auth.model.js        # Login, Registro, expiración JWT y detección de rol ADMIN
    │   ├── product.model.js     # CRUD de productos (/productos)
    │   ├── cart.model.js        # Carrito persistente, fracciones (0.25kg), ventaMinima, cupones e IVA 15%
    │   ├── store.model.js       # Sucursales/Ciudades dinámicas (/sucursales, /ciudades)
    │   ├── order.model.js       # Pedidos y seguimiento (/pedidos)
    │   └── admin.model.js       # 35 tablas (/admin/tablas, /admin/entities/:entity), Compras y Kardex
    ├── controllers/             # CAPA CONTROLADOR: Contextos y Hooks React por módulo
    │   ├── contexts.js          # Definición de Contexts React
    │   ├── useAppContexts.js    # Hooks consumidores (useAuth, useCart, useStore, useToast)
    │   ├── AuthContext.jsx      # Estado global de sesión JWT y escucha de evento 401
    │   ├── CartContext.jsx      # Sincronización global de carrito y notificaciones
    │   ├── StoreContext.jsx     # Sucursal y ciudad activa (sincronizada con BD)
    │   ├── ToastContext.jsx     # Cola de notificaciones UI
    │   ├── useHomeController.js
    │   ├── useCatalogController.js       # Búsqueda con debounce (280ms) y paginación 9/pág
    │   ├── useProductDetailController.js # Soporte de decimales (0.25kg) y compra mínima
    │   ├── useCheckoutController.js      # Autocompletado de tienda en retiro e inventario dinámico
    │   ├── useOrdersController.js
    │   ├── useAdminController.js         # CRUD Productos, Órdenes de Compra, Kardex e Inspector 35 tablas
    │   └── useAdminEntityController.js   # CRUD genérico paginado para cada una de las 35 tablas PostgreSQL
    ├── views/                   # CAPA VISTA: UI pura en JSX
    │   ├── layouts/MainLayout.jsx
    │   ├── components/
    │   │   ├── ProtectedRoute.jsx        # Guardia JWT + RBAC (403 Forbidden para no-ADMIN)
    │   │   ├── ProductCard.jsx
    │   │   ├── PaginationBar.jsx
    │   │   └── LocationModal.jsx         # Selector de sucursal con contraste accesible
    │   └── pages/                        # 12 vistas completas (Home, Catálogo, Detalle, Carrito, Checkout, Admin...)
    ├── routes/
    │   └── AppRouter.jsx        # Code-splitting con React.lazy + Suspense
    └── tests/                   # Suite unitaria Vitest + Testing Library
        ├── setupTests.js
        ├── security.model.test.js
        ├── cart.model.test.js
        ├── store.model.test.js
        └── protectedRoute.test.jsx
```

---

## 2. Seguridad Implementada (OWASP Top 10)

1. **A01:2021 – Broken Access Control (Control de Acceso Roto):**
   - `ProtectedRoute.jsx` exige JWT válido antes de renderizar rutas privadas (`/mis-pedidos`, `/checkout`, `/admin`, `/admin/tabla/:entity`).
   - Rutas administrativas verifican `requiredRole="admin"`; si un usuario estándar (`USER`) intenta acceder, se bloquea el acceso renderizando **403 Forbidden**.
   - `SecurityModel.safeRedirectPath()` bloquea ataques de **Open Redirect** (`//evil.com`, `https://...`, `javascript:...`) en el parámetro `?redirect=`.
   - En el backend, `cors.middleware.js` rechaza orígenes no autorizados y prohíbe `CORS_ORIGIN=*`.

2. **A03:2021 – Injection & XSS:**
   - React escapa por defecto el contenido interpolado en JSX y se prohíbe `dangerouslySetInnerHTML`, `eval` e `implied-eval` (reglas activas en `eslint.config.js`).
   - `SecurityModel.sanitizeText()` limpia etiquetas `< >`, manejadores inline (`on*=`) y esquemas `javascript:` antes de enviar entradas o URLs al backend.
   - El backend complementa con `sanitize.middleware.js`, `express-validator` y consultas parametrizadas vía Prisma ORM.

3. **A07:2021 – Identification and Authentication Failures:**
   - Tokens JWT firmados (`jsonwebtoken`), validación de expiración `exp` en `AuthModel.isTokenExpired()` al inicializar sesión y cierre automático ante respuestas `401 Unauthorized` (`ferrocasa:unauthorized`).
   - Contraseñas hasheadas en el backend con `bcryptjs` (nunca expuestas ni almacenadas en texto plano en cliente).

---

## 3. Variables de Entorno

Crear `.env` a partir de `.env.example`:

```dotenv
VITE_API_URL=https://ferrocasa-reto2-api.onrender.com/api
```

---

## 4. Pruebas, Análisis Estático y Optimización

### Comandos Disponibles

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo local
npm run dev

# Análisis estático (ESLint - 0 errores / 0 advertencias)
npm run lint

# Pruebas unitarias (Vitest + Testing Library)
npm test

# Compilación de producción optimizada
npm run build
```

### Optimizaciones Aplicadas (Clase 14)

- **Code Splitting por ruta (`React.lazy` + `Suspense`):** Cada página genera su propio chunk bajo demanda (`CatalogPage`, `CheckoutPage`, `AdminDashboardPage`, etc.).
- **Bundle splitting (`manualChunks`):** Separación de `vendor` (`react`, `react-dom`, `react-router-dom`) para maximizar cacheo del navegador.
- **Debounce de búsqueda (`useCatalogController`):** Retardo de 280 ms antes de consultar o filtrar, reduciendo llamadas innecesarias a la API.
- **Paginación consistente:** Catálogo (9/pág), Productos Admin (10/pág), Compras (8/pág), Kardex (10/pág) y CRUD dinámico de 35 tablas (15/pág).

---

## 5. Despliegue en Producción

- **URL de la Aplicación (Frontend React en Vercel):** https://ferrocasa-rda3-frontend-react.vercel.app
- **API REST (Backend Express + Prisma en Render):** https://ferrocasa-reto2-api.onrender.com/api
- **Repositorio GitHub:** https://github.com/ddarturo/FerroCasa-RDA3
- `vercel.json` incluido para enrutamiento SPA con React Router. Variable de entorno en Vercel: `VITE_API_URL`. `CORS_ORIGIN` configurado en Render incluyendo `https://ferrocasa-rda3-frontend-react.vercel.app`.
