# Portal del Personal — Banco de los Andes

Front-end en **React + Vite** para la fuerza de ventas / asesores de Banco de los Andes.

Consume el backend Core Mobile FastAPI (puerto **8010**).

## Modulos

- **Login** — pantalla dividida con carrusel "Nuestra esencia"
- **Dashboard** — KPI del asesor (en cartera, visitados, mora, colocacion)
- **Cartera** — cartera diaria + registro de visita con coordenadas
- **Ficha 360** — perfil del cliente (posicion, historial, oferta)
- **Solicitudes** — solicitudes de credito + notas internas
- **Nueva solicitud** — captura de solicitud con cuota estimada
- **Evaluacion** — pre-evaluacion + consulta a buro
- **Cobranza** — mora diaria + registro de accion de cobranza
- **Reportes** — productividad mensual por asesor

## Requisitos

- Node.js 18+
- Backend `backend_core_los_andes` corriendo en `http://localhost:8010`

## Inicio rapido

```bash
cd frontend_portal_los_andes
npm run dev
# Abre http://localhost:5173
```

## Variables de entorno

```env
VITE_API_BASE_URL=http://localhost:8010
```

> ⚠️ `VITE_API_BASE_URL` es **obligatoria**. Sin ella la app no puede conectar con el backend.
> En producción (Vercel), configúrala en el panel del proyecto.

## Estructura

```
src/
  main.jsx                 entry point (Router + AuthProvider)
  App.jsx                  public/private routes
  index.css                tema Banco de los Andes + estilos del portal
  context/AuthContext.jsx  JWT session en localStorage
  services/                api.js, authService, carteraService, ...
  components/              layout/ (Header, PrivateRoute, PageHead), ui/ (Logo, Alert, Badge, ...)
  pages/                   LoginPage, DashboardPage, CarteraPage, ...
  utils/format.js          formateo de montos, fechas, etc.
```
