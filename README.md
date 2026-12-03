# eventoitch-frontend

Frontend de EventoITCH. Consume los microservicios a traves del API Gateway (puerto 8080).

**Cambios hechos, funciones pendientes y cómo generar el token:** [docs/README-CAMBIOS.md](docs/README-CAMBIOS.md).

## Stack

React 19, TypeScript, Vite, React Router, TanStack Query, Axios, React Hook Form + Zod,
Tailwind CSS 4, Vitest + Testing Library, ESLint + Prettier.

## Inicio

```bash
nvm use          # Node 22 (.nvmrc)
npm install
cp .env.example .env
npm run dev      # http://localhost:5173
```

En desarrollo, Vite redirige `/api` al Gateway (`VITE_GATEWAY_URL`), asi que no hace falta CORS.

## Scripts

| Script           | Uso                                 |
| ---------------- | ----------------------------------- |
| `npm run dev`    | Servidor de desarrollo              |
| `npm run build`  | Compila TypeScript y genera `dist/` |
| `npm run lint`   | ESLint                              |
| `npm run format` | Formatea con Prettier               |
| `npm test`       | Pruebas con Vitest                  |

## Estructura

```
src/
  api/http.ts      Cliente Axios hacia /api/v1: JWT en Authorization y refresh automatico ante 401
  auth/            Access token solo en memoria (ADR-0002)
  app/             Router y QueryClient
  test/setup.ts    Configuracion de Testing Library
```

Contratos de la API y estandares: repo `eventoitch-docs`.

## Base sin login (rama `feature/base-diseno-sin-login`)

- Diseño del front anterior: barra lateral (shadcn `sidebar`), tarjetas de resumen y encabezados de pantalla.
- Sin login ni rutas protegidas. La sesion de ms-autenticacion se agregara en otra rama; los
  archivos de `src/features/sesion/` quedan sin montar y sus pruebas estan omitidas (`describe.skip`).
- Los modulos aun no listos se declaran en `src/app/modulos.ts` con `pendiente`: muestran
  "Hace falta: <nombre>" en lugar de su pantalla. Hoy: Espacios y Códigos QR.
- Para ver datos reales: `npm run dev:lectura` (solo GET contra produccion) y pegar un token en el pie del menu.

## Sesion

El access token vive solo en memoria (`src/auth/tokenStore.ts`) y el refresh token en una cookie
`HttpOnly` que pone ms-autenticacion. Nunca guardar tokens en `localStorage` ni `sessionStorage`.
Al iniciar la app, llamar a `refrescarSesion()` para recuperar la sesion tras una recarga.
Ver ADR-0002 en `eventoitch-docs/decisiones/`.

## Roles

Propuesta de menú, rutas e inicio por rol (requisitos de la maestra y matriz de permisos):
`docs/PROPUESTA-ROLES.md`. Implementada en la rama `feature/base-diseno-sin-login`.
