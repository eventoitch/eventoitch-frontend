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
import App from './App'

/**
 * La ruta raiz recupera la sesion antes de mostrar cualquier pagina, para que una recarga no
 * mande al login a quien ya tiene sesion. Mientras tanto se ve CargandoSesion.
 */
export const rutas: RouteObject[] = [
  {
    loader: async () => {
      await cargarSesionInicial()
      return null
    },
    HydrateFallback: CargandoSesion,
    children: [
      { path: RUTAS_AUTH.login, element: <LoginPage /> },
      { path: RUTAS_AUTH.registro, element: <RegistroPage /> },
      { path: RUTAS_AUTH.sinPermiso, element: <SinPermisoPage /> },
      {
        element: <RutaPrivada />,
        children: [{ path: '/', element: <App /> }],
      },
    ],
  },
]

export const router = createBrowserRouter(rutas)
