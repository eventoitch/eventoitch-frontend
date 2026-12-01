import { Navigate, type RouteObject } from 'react-router'
import { Layout } from '../components/Layout'
import { EstadoVacio } from '../components/Estados'
import { AgendaPage } from '../features/agenda/AgendaPage'
import { AsistenciaPage } from '../features/asistencia/AsistenciaPage'
import { EventoDetallePage } from '../features/eventos/EventoDetallePage'
import { EventoNuevoPage } from '../features/eventos/EventoNuevoPage'
import { EventosPage } from '../features/eventos/EventosPage'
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
              { path: '/', element: <Navigate to="/eventos" replace /> },
              { path: '/eventos', element: <EventosPage /> },
              { path: '/eventos/nuevo', element: <EventoNuevoPage /> },
              { path: '/eventos/:id', element: <EventoDetallePage /> },
              { path: '/agenda', element: <AgendaPage /> },
              { path: '/asistencia', element: <AsistenciaPage /> },
              { path: '*', element: <EstadoVacio mensaje="Página no encontrada" /> },
            ],
          },
        ],
      },
    ],
  },
]
