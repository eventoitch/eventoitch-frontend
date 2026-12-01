import type { RouteObject } from 'react-router'
import { Layout } from '../components/Layout'
import { EstadoVacio } from '../components/Estados'
import { ArranqueSesion } from '../features/sesion/ArranqueSesion'
import { LoginPage } from '../features/sesion/LoginPage'
import { RegistroPage } from '../features/sesion/RegistroPage'
import { RutaProtegida } from '../features/sesion/RutaProtegida'

export const rutas: RouteObject[] = [
  {
    element: <ArranqueSesion />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/registro', element: <RegistroPage /> },
      {
        element: <RutaProtegida />,
        children: [
          {
            element: <Layout />,
            children: [
              { path: '/', element: <EstadoVacio mensaje="Bienvenido a EventoITCH" /> },
              { path: '*', element: <EstadoVacio mensaje="Página no encontrada" /> },
            ],
          },
        ],
      },
    ],
  },
]
