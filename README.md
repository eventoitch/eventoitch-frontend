# eventoitch-frontend

Frontend de EventoITCH. Consume los microservicios a traves del API Gateway (puerto 8080).

## Stack

React 19, TypeScript, Vite, React Router, TanStack Query, Axios, React Hook Form + Zod,
Tailwind CSS 4, shadcn/ui, Vitest + Testing Library, ESLint + Prettier.

## Inicio

```bash
nvm use          # Node 22 (.nvmrc)
npm install
cp .env.example .env
npm run dev      # http://localhost:5173
```

En desarrollo, Vite redirige `/api` al gateway desplegado, asi que no hace falta levantar ningun
microservicio. Para usar un backend local, poner `VITE_GATEWAY_URL=http://localhost:8080` en `.env`.

## Despliegue (Netlify)

`netlify.toml` define el build y reenvia `/api/*` al gateway
(`https://eventoitch-gateway-production.up.railway.app`). El navegador solo habla con el dominio del
frontend: la cookie del refresh es del mismo sitio y no hace falta CORS (ADR-0002). Por eso las
peticiones siempre usan rutas relativas (`/api/v1/...`); no apuntar el frontend directo al gateway.

## Scripts

| Script           | Uso                                 |
| ---------------- | ----------------------------------- |
| `npm run dev`    | Servidor de desarrollo              |
| `npm run build`  | Compila TypeScript y genera `dist/` |
| `npm run lint`   | ESLint                              |
| `npm run format` | Formatea con Prettier               |
| `npm test`       | Pruebas con Vitest                  |

## Estructura

Organizada por features, con tres capas y una sola direccion de dependencias:
`app -> features -> shared`. La valida ESLint (`eslint-plugin-boundaries`).

```
src/
  app/                 Arranque: router, QueryClient, layouts y rutas
  features/
    <feature>/         Un dominio del negocio, normalmente un microservicio
      api/             Llamadas HTTP del dominio (y dto/ y mappers/ si hacen falta)
      components/      Componentes propios de la feature
      hooks/           Hooks de la feature
      pages/           Pantallas que monta el router
      queries/         Hooks de TanStack Query (useEventos, useCrearEvento...)
      schemas/         Esquemas zod de formularios
      types/           Tipos del dominio
      lib/             Funciones puras
      index.ts         API publica: lo unico que otras capas pueden importar
  shared/
    api/               Cliente HTTP, tokenStore y tipos comunes (ApiError)
    ui/                Componentes de shadcn (generados, no se editan a mano)
    components/        Componentes propios reutilizables que componen los de shadcn
    hooks/ lib/        Utilidades sin dominio
  test/                Configuracion de pruebas
```

Reglas:

- `app` importa de `features` y `shared`; `features` de `shared` y de otras features; `shared` solo de `shared`.
- Otra feature se importa solo desde su `index.ts` (`@/features/eventos`), nunca desde sus carpetas internas.
- Imports con el alias `@/` en lugar de `../../`.
- Crear solo las subcarpetas que la feature use; no dejar carpetas vacias.
- Las pruebas van junto al archivo que prueban (`authApi.test.ts`).

Features previstas, una por microservicio:

| Feature          | Microservicio     | Responsable   |
| ---------------- | ----------------- | ------------- |
| `auth`           | ms-autenticacion  | Jose Emmanuel |
| `usuarios`       | ms-usuarios       | Jose Emmanuel |
| `qr`             | ms-qr             | Jose Emmanuel |
| `clima`          | ms-clima          | Jose Emmanuel |
| `eventos`        | ms-eventos        | Cristian      |
| `agendas`        | ms-agendas        | Cristian      |
| `asistencias`    | ms-asistencias    | Cristian      |
| `categorias`     | ms-categorias     | Ambar         |
| `inscripciones`  | ms-inscripciones  | Ambar         |
| `constancias`    | ms-constancias    | Ambar         |
| `espacios`       | ms-espacios       | Eduardo       |
| `notificaciones` | ms-notificaciones | Eduardo       |
| `reportes`       | ms-reporte        | Eduardo       |

PENDIENTE: confirmar con el equipo si el responsable del servicio tambien lo es de su feature.

Contratos de la API y estandares: repo `eventoitch-docs`.

## Componentes (shadcn/ui)

- Toda la UI usa componentes de shadcn. Agregarlos con `npx shadcn@latest add <componente>`;
  quedan en `src/shared/ui/`.
- No editar `src/shared/ui/` a mano. Para personalizar, envolver el componente en
  `src/shared/components/` (reutilizable) o en `features/<feature>/components/` (propio del dominio).
- Crear un componente propio solo cuando shadcn no lo cubre o la misma composicion se repite.

## Sesion

El access token vive solo en memoria (`src/shared/api/tokenStore.ts`) y el refresh token en una cookie
`HttpOnly` que pone ms-autenticacion. Nunca guardar tokens en `localStorage` ni `sessionStorage`.
Al iniciar la app, llamar a `refrescarSesion()` (`@/shared/api`) para recuperar la sesion tras una recarga.
Ver ADR-0002 en `eventoitch-docs/decisiones/`.
