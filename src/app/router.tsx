import type { ReactNode } from 'react'
import { createBrowserRouter, type RouteObject } from 'react-router'
import { AgendaPage } from '@/features/agenda'
import { AsistenciaPage, MiAsistenciaPage } from '@/features/asistencia'
import {
  CargandoSesion,
  LoginPage,
  RegistroPage,
  RUTAS_AUTH,
  RutaPrivada,
  SinPermisoPage,
  cargarSesionInicial,
} from '@/features/auth'
import { CategoriasAdminPage } from '@/features/categorias'
import { MisConstanciasPage } from '@/features/constancias'
import { LugaresPage } from '@/features/espacios'
import { AlertaClimaPage, ClimaDeEvento } from '@/features/clima'
import { CatalogoPage, EventoDetallePage, GestionEventosPage } from '@/features/eventos'
import { InscripcionesGestionPage, MisInscripcionesPage } from '@/features/inscripciones'
import { NotificacionesPage } from '@/features/notificaciones'
import { MiCodigoQrPage } from '@/features/qr'
import { InscripcionConQr } from './inscripcion-con-qr'
import { ReportesPage } from '@/features/reportes'
import { UsuariosAdminPage } from '@/features/usuarios'
import { RUTAS_APP } from '@/shared/config/rutas'
import App from './App'
import { AppLayout, type HandleRuta } from './layout/app-layout'
import { CatalogoLayout } from './layout/catalogo-layout'
import { MODULOS } from './modulos/modulos'
import { PantallaModulo } from './modulos/pantalla-modulo'
import { PaginaError } from './pagina-error'

/** Pantallas ya construidas de los modulos del panel; las demas muestran "En construccion". */
const PANTALLAS: Partial<Record<string, ReactNode>> = {
  'mis-inscripciones': <MisInscripcionesPage />,
  inscripciones: <InscripcionesGestionPage />,
  constancias: <MisConstanciasPage />,
  usuarios: <UsuariosAdminPage />,
  'gestion-eventos': <GestionEventosPage />,
  agenda: <AgendaPage />,
  asistencia: <AsistenciaPage />,
  'mi-asistencia': <MiAsistenciaPage />,
  categorias: <CategoriasAdminPage />,
  clima: <AlertaClimaPage />,
  'mi-qr': <MiCodigoQrPage />,
  reportes: <ReportesPage />,
  lugares: <LugaresPage />,
  notificaciones: <NotificacionesPage />,
}

/** Una ruta por modulo del panel (Inicio y Eventos tienen la suya), con su titulo en el breadcrumb. */
function rutasDeModulos(): RouteObject[] {
  return MODULOS.filter((m) => m.ruta.startsWith(`${RUTAS_APP.panel}/`)).map((modulo) => ({
    path: modulo.ruta,
    element: (
      <PantallaModulo key={modulo.id} modulo={modulo}>
        {PANTALLAS[modulo.id]}
      </PantallaModulo>
    ),
    handle: { titulo: modulo.titulo } satisfies HandleRuta,
  }))
}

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
    errorElement: <PaginaError />,
    children: [
      {
        element: <CatalogoLayout />,
        children: [
          {
            path: RUTAS_APP.catalogo,
            element: <CatalogoPage />,
            handle: { titulo: 'Eventos' } satisfies HandleRuta,
          },
          {
            path: RUTAS_APP.evento,
            handle: { titulo: 'Detalle del evento' } satisfies HandleRuta,
            element: (
              <EventoDetallePage
                accionInscripcion={(datos) => <InscripcionConQr {...datos} />}
                complemento={(evento) => <ClimaDeEvento evento={evento} />}
              />
            ),
          },
        ],
      },
      { path: RUTAS_AUTH.login, element: <LoginPage /> },
      { path: RUTAS_AUTH.registro, element: <RegistroPage /> },
      { path: RUTAS_AUTH.sinPermiso, element: <SinPermisoPage /> },
      { path: '*', element: <PaginaError /> },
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
              ...rutasDeModulos(),
            ],
          },
        ],
      },
    ],
  },
]

export const router = createBrowserRouter(rutas)
