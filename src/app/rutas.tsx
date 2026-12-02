import { Navigate, type RouteObject } from 'react-router'
import { Layout } from '../components/Layout'
import { EstadoVacio } from '../components/Estados'
import { AgendaPage } from '../features/agenda/AgendaPage'
import { AsistenciaPage } from '../features/asistencia/AsistenciaPage'
import { EventoDetallePage } from '../features/eventos/EventoDetallePage'
import { EventoNuevoPage } from '../features/eventos/EventoNuevoPage'
import { EventosPage } from '../features/eventos/EventosPage'
import { PruebasPage } from '../features/pruebas/PruebasPage'
import { ArranqueSesion } from '../features/sesion/ArranqueSesion'
import { LoginPage } from '../features/sesion/LoginPage'
import { RegistroPage } from '../features/sesion/RegistroPage'
import { MODO_LECTURA } from '../dev/lectura'
import { RutaProtegida } from '../features/sesion/RutaProtegida'

const pantallas: RouteObject = {
  element: <Layout />,
  children: [
    { path: '/', element: <Navigate to="/eventos" replace /> },
    { path: '/eventos', element: <EventosPage /> },
    { path: '/eventos/nuevo', element: <EventoNuevoPage /> },
    { path: '/eventos/:id', element: <EventoDetallePage /> },
    { path: '/agenda', element: <AgendaPage /> },
    { path: '/asistencia', element: <AsistenciaPage /> },
    ...(MODO_LECTURA ? [{ path: '/pruebas', element: <PruebasPage /> }] : []),
    { path: '*', element: <EstadoVacio mensaje="Página no encontrada" /> },
  ],
}

export const rutas: RouteObject[] = MODO_LECTURA
  ? [pantallas]
  : [
      {
        element: <ArranqueSesion />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/registro', element: <RegistroPage /> },
          { element: <RutaProtegida />, children: [pantallas] },
        ],
      },
    ]
