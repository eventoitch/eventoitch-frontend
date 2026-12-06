import {
  BellIcon,
  CalendarDaysIcon,
  ClipboardCheckIcon,
  ClipboardListIcon,
  CalendarCogIcon,
  CloudSunIcon,
  DoorOpenIcon,
  FileBadgeIcon,
  FileTextIcon,
  HouseIcon,
  QrCodeIcon,
  TagsIcon,
  TicketIcon,
  UserCheckIcon,
  UsersIcon,
  type LucideIcon,
} from 'lucide-react'
import { tituloRol, type Rol } from '@/features/auth'
import type { EntradaNav } from '@/shared/components/nav-main'
import { RUTAS_APP } from '@/shared/config/rutas'

export type Grupo = 'Principal' | 'Mi actividad' | 'Gestión' | 'Administración'

export interface Modulo {
  id: string
  titulo: string
  descripcion: string
  grupo: Grupo
  icono: LucideIcon
  ruta: string
  /** Roles que pueden abrirlo. Los demas lo ven en el menu con candado. */
  roles: readonly Rol[]
  /** Que falta para tener la pantalla; si hay valor, la ruta muestra "En construccion". */
  pendiente?: string
}

const TODOS: readonly Rol[] = ['ESTUDIANTE', 'INVITADO', 'DOCENTE', 'ORGANIZADOR', 'ADMINISTRADOR']
const PARTICIPANTES: readonly Rol[] = ['ESTUDIANTE', 'INVITADO', 'DOCENTE']
const GESTION: readonly Rol[] = ['ORGANIZADOR', 'ADMINISTRADOR']

/**
 * Matriz de modulos por rol, tomada de la propuesta de roles del equipo (docs/PROPUESTA-ROLES.md de la
 * rama feature/pantallas-eventos-agenda-asistencia, segun el pizarron de la maestra). El menu, las
 * rutas del panel y sus permisos salen de esta lista: para cambiar un permiso se edita una linea.
 * Ocultar o bloquear en el front no es seguridad: cada microservicio valida el rol del token.
 */
export const MODULOS: readonly Modulo[] = [
  {
    id: 'inicio',
    titulo: 'Inicio',
    descripcion: 'Resumen y accesos de tu cuenta.',
    grupo: 'Principal',
    icono: HouseIcon,
    ruta: RUTAS_APP.panel,
    roles: TODOS,
  },
  {
    id: 'eventos',
    titulo: 'Eventos',
    descripcion: 'Eventos presentes y futuros; busca por nombre o fecha.',
    grupo: 'Principal',
    icono: TicketIcon,
    ruta: RUTAS_APP.catalogo,
    roles: TODOS,
  },
  {
    id: 'mis-inscripciones',
    titulo: 'Mis inscripciones',
    descripcion: 'Los eventos en los que te inscribiste y su estado.',
    grupo: 'Mi actividad',
    icono: ClipboardListIcon,
    ruta: '/panel/mis-inscripciones',
    roles: PARTICIPANTES,
  },
  {
    id: 'mi-asistencia',
    titulo: 'Mi asistencia',
    descripcion: 'Tu asistencia a los eventos en los que estás inscrito.',
    grupo: 'Mi actividad',
    icono: UserCheckIcon,
    ruta: '/panel/mi-asistencia',
    roles: ['ESTUDIANTE'],
  },
  {
    id: 'mi-qr',
    titulo: 'Mi código QR',
    descripcion: 'Ver y descargar tu código QR para registrar tu asistencia.',
    grupo: 'Mi actividad',
    icono: QrCodeIcon,
    ruta: '/panel/mi-qr',
    roles: ['ESTUDIANTE'],
    pendiente: 'Falta la pantalla sobre ms-qr.',
  },
  {
    id: 'constancias',
    titulo: 'Constancias',
    descripcion: 'Descarga tus constancias cuando cumples el porcentaje de asistencia.',
    grupo: 'Mi actividad',
    icono: FileBadgeIcon,
    ruta: '/panel/constancias',
    roles: PARTICIPANTES,
    pendiente: 'Falta la ruta de ms-constancias en el gateway.',
  },
  {
    id: 'notificaciones',
    titulo: 'Notificaciones',
    descripcion: 'Avisos de autorizaciones, cambios de evento y clima.',
    grupo: 'Mi actividad',
    icono: BellIcon,
    ruta: '/panel/notificaciones',
    roles: [...PARTICIPANTES, 'ORGANIZADOR'],
    pendiente: 'Falta el servicio de notificaciones.',
  },
  {
    id: 'gestion-eventos',
    titulo: 'Gestión de eventos',
    descripcion: 'Alta, edición, riesgo, cancelación y finalización de eventos.',
    grupo: 'Gestión',
    icono: CalendarCogIcon,
    ruta: '/panel/eventos',
    roles: GESTION,
  },
  {
    id: 'asistencia',
    titulo: 'Asistencia',
    descripcion: 'Consulta por alumno o por evento y registro manual o con QR.',
    grupo: 'Gestión',
    icono: ClipboardCheckIcon,
    ruta: '/panel/asistencia',
    roles: ['DOCENTE', ...GESTION],
  },
  {
    id: 'agenda',
    titulo: 'Agenda',
    descripcion: 'Fechas, horarios y lugar de cada evento.',
    grupo: 'Gestión',
    icono: CalendarDaysIcon,
    ruta: '/panel/agenda',
    roles: GESTION,
  },
  {
    id: 'inscripciones',
    titulo: 'Inscripciones',
    descripcion: 'Inscritos por evento y autorización de invitados y docentes.',
    grupo: 'Gestión',
    icono: UsersIcon,
    ruta: '/panel/inscripciones',
    roles: GESTION,
    pendiente: 'Falta portar la pantalla de inscripciones.',
  },
  {
    id: 'reportes',
    titulo: 'Reportes',
    descripcion: 'Reportes de eventos y asistencia.',
    grupo: 'Gestión',
    icono: FileTextIcon,
    ruta: '/panel/reportes',
    roles: GESTION,
    pendiente: 'Faltan definir los reportes y el servicio de reportes.',
  },
  {
    id: 'clima',
    titulo: 'Alerta de clima',
    descripcion: 'Aviso de clima para los eventos al aire libre.',
    grupo: 'Gestión',
    icono: CloudSunIcon,
    ruta: '/panel/clima',
    roles: GESTION,
    pendiente: 'Falta la pantalla sobre ms-clima.',
  },
  {
    id: 'usuarios',
    titulo: 'Usuarios y roles',
    descripcion: 'Usuarios del sistema, altas, bajas y cambio de rol.',
    grupo: 'Administración',
    icono: UsersIcon,
    ruta: '/panel/usuarios',
    roles: ['ADMINISTRADOR'],
  },
  {
    id: 'lugares',
    titulo: 'Lugares',
    descripcion: 'Catálogo de lugares donde se realizan los eventos.',
    grupo: 'Administración',
    icono: DoorOpenIcon,
    ruta: '/panel/lugares',
    roles: ['ADMINISTRADOR'],
    pendiente: 'Falta el servicio de espacios en el gateway.',
  },
  {
    id: 'categorias',
    titulo: 'Categorías',
    descripcion: 'Catálogo de categorías de eventos.',
    grupo: 'Administración',
    icono: TagsIcon,
    ruta: '/panel/categorias',
    roles: ['ADMINISTRADOR'],
    pendiente: 'Falta la ruta de ms-categorias en el gateway.',
  },
]

const GRUPOS: readonly Grupo[] = ['Principal', 'Mi actividad', 'Gestión', 'Administración']

export const moduloPorId = (id: string) => {
  const modulo = MODULOS.find((m) => m.id === id)
  if (!modulo) throw new Error(`No existe el modulo ${id}`)
  return modulo
}

export const puedeAbrir = (rol: Rol, modulo: Modulo) => modulo.roles.includes(rol)

/** "Docente, Organizador y Administrador" */
export function rolesLegibles(roles: readonly Rol[]) {
  const nombres = roles.map(tituloRol)
  return nombres.length > 1 ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}` : nombres[0]
}

/**
 * Menu lateral del rol: todos los modulos, agrupados. Los que el rol no puede abrir llevan candado y
 * dicen para quien son; se pueden pulsar y su pagina explica por que no hay acceso.
 */
export function entradasDelMenu(rol: Rol): { grupo: Grupo; entradas: EntradaNav[] }[] {
  return GRUPOS.map((grupo) => ({
    grupo,
    entradas: MODULOS.filter((m) => m.grupo === grupo).map((m) => {
      const bloqueado = !puedeAbrir(rol, m)
      return {
        titulo: m.titulo,
        ruta: m.ruta,
        icono: m.icono,
        bloqueado,
        ayuda: bloqueado ? `Solo para ${rolesLegibles(m.roles)}` : undefined,
      }
    }),
  }))
}
