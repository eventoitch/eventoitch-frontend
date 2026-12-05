import { createBrowserRouter, type RouteObject } from 'react-router'
import {
  CargandoSesion,
  LoginPage,
  RegistroPage,
  RUTAS_AUTH,
  RutaPrivada,
  SinPermisoPage,
  cargarSesionInicial,
} from '@/features/auth'
import { CatalogoPage, EventoDetallePage } from '@/features/eventos'
import { RUTAS_APP } from '@/shared/config/rutas'
import App from './App'
import { AppLayout, type HandleRuta } from './layout/app-layout'
import { PublicLayout } from './layout/public-layout'

/**
 * La ruta raiz recupera la sesion antes de mostrar cualquier pagina, para que una recarga no
 * mande al login a quien ya tiene sesion. Mientras tanto se ve CargandoSesion.
 * "/" es el catalogo publico (PublicLayout); el area con sesion vive bajo "/panel" (AppLayout).
 */
export const rutas: RouteObject[] = [
  {
    loader: async () => {
      await cargarSesionInicial()
      return null
    },
    HydrateFallback: CargandoSesion,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: RUTAS_APP.catalogo, element: <CatalogoPage /> },
          { path: RUTAS_APP.evento, element: <EventoDetallePage /> },
        ],
      },
      { path: RUTAS_AUTH.login, element: <LoginPage /> },
      { path: RUTAS_AUTH.registro, element: <RegistroPage /> },
      { path: RUTAS_AUTH.sinPermiso, element: <SinPermisoPage /> },
      {
        element: <RutaPrivada />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                path: RUTAS_APP.panel,
                element: <App />,
                handle: { titulo: 'Inicio' } satisfies HandleRuta,
              },
            ],
          },
        ],
      },
    ],
  },
]

export const router = createBrowserRouter(rutas)
