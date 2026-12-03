import type { ReactNode } from 'react'
import type { RouteObject } from 'react-router'
import { Layout } from '../components/Layout'
import { EstadoVacio } from '../components/Estados'
import { AgendaPage } from '../features/agenda/AgendaPage'
import { AgendaDetallePage } from '../features/agenda/AgendaDetallePage'
import { AsistenciaPage } from '../features/asistencia/AsistenciaPage'
import { EventoDetallePage } from '../features/eventos/EventoDetallePage'
import { EventoNuevoPage } from '../features/eventos/EventoNuevoPage'
import { EventosPage } from '../features/eventos/EventosPage'
import { HaceFalta } from '../features/pendientes/HaceFalta'
import { InicioPage } from '../features/inicio/InicioPage'
import { PruebasPage } from '../features/pruebas/PruebasPage'
import { UsuariosPage } from '../features/usuarios/UsuariosPage'
import { MODO_LECTURA } from '../dev/lectura'
import { RutaPorRol } from '../roles/RutaPorRol'
import { MODULOS } from './modulos'

/**
 * Propuesta por roles sobre la base sin login: la sesion (ms-autenticacion) se agregara en otra rama. Los modulos pendientes
 * muestran la nota "Hace falta: <nombre>" en lugar de su pantalla.
 */
const pantallas: Record<string, ReactNode> = {
  '/': <InicioPage />,
  '/eventos': <EventosPage />,
  '/agenda': <AgendaPage />,
  '/asistencia': <AsistenciaPage />,
  '/usuarios': <UsuariosPage />,
}

export const rutas: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      {
        path: '/eventos/nuevo',
        element: (
          <RutaPorRol roles={['ORGANIZADOR', 'ADMINISTRADOR']}>
            <EventoNuevoPage />
          </RutaPorRol>
        ),
      },
      { path: '/eventos/:id', element: <EventoDetallePage /> },
      {
        path: '/agenda/:id',
        element: (
          <RutaPorRol roles={['ORGANIZADOR', 'ADMINISTRADOR']}>
            <AgendaDetallePage />
          </RutaPorRol>
        ),
      },
      ...MODULOS.map(({ ruta, nombre, pendiente, roles }) => ({
        path: ruta,
        element: (
          <RutaPorRol roles={roles}>
            {pendiente ? <HaceFalta nombre={nombre} detalle={pendiente} /> : pantallas[ruta]}
          </RutaPorRol>
        ),
      })),
      ...(MODO_LECTURA
        ? [
            {
              path: '/pruebas',
              element: (
                <RutaPorRol roles={['ADMINISTRADOR']}>
                  <PruebasPage />
                </RutaPorRol>
              ),
            },
          ]
        : []),
      { path: '*', element: <EstadoVacio mensaje="Página no encontrada" /> },
    ],
  },
]
