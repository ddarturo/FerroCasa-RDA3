# Proyecto FerroCasa S.A. — Reto de Desempeño Académico 3 (RDA 3)

Evolución profesional cliente-servidor del sistema e-commerce e inventario **FerroCasa S.A.**, manteniendo el backend API REST en Express + Prisma + PostgreSQL (`server/`) y reconstruyendo completamente el frontend en **React 18 + Vite** (`frontend-react/`) bajo el patrón **MVC** estricto.

## Estructura del Repositorio Reto 3

- [`frontend-react/`](./frontend-react/README.md): Nuevo frontend moderno en React con separación estricta `models/`, `controllers/`, `views/`, `routes/` y `tests/`.
- `server/`: Backend API REST con arquitectura MVC (`routes/`, `controllers/`, `models/`, `middleware/`, Prisma ORM sobre PostgreSQL en Supabase/Render), CORS estricto, JWT, Helmet, validación OWASP y soporte para 35 entidades de negocio + flujo Orden de Compra → Kardex → Venta.

## Enlaces de Despliegue y Código Fuente

- **Frontend React en Vercel:** https://ferrocasa-rda3-frontend-react.vercel.app
- **Backend API REST en Render:** https://ferrocasa-reto2-api.onrender.com/api
- **Repositorio GitHub:** https://github.com/ddarturo/FerroCasa-RDA3

## Verificación Rápida

```bash
cd frontend-react
npm install
npm run lint
npm test
npm run build
```
