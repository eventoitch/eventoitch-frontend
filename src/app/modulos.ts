import {
  Bell,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  CloudSun,
  DoorOpen,
  FileBadge,
  FileText,
  House,
  QrCode,
  Tags,
  Ticket,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Rol } from '../roles/roles'

/**
 * PROPUESTA de modulos por rol (pizarrón de la maestra). `pendiente` indica que el microservicio
 * o la pantalla todavia no existen: la ruta muestra "Hace falta: <nombre>" en lugar de la pantalla.
 */
export type Grupo = 'Principal' | 'Mi actividad' | 'Gestión' | 'Administración'

export interface Modulo {
  ruta: string
  nombre: string
  descripcion: string
  grupo: Grupo
  icono: LucideIcon
  /** Roles que ven el modulo en el menu y pueden abrir su ruta. */
  roles: Rol[]
  pendiente?: string
}

const TODOS: Rol[] = [
  'PUBLICO',
  'ESTUDIANTE',
  'INVITADO',
  'DOCENTE',
  'ORGANIZADOR',
  'ADMINISTRADOR',
]
const CON_SESION: Rol[] = ['ESTUDIANTE', 'INVITADO', 'DOCENTE', 'ORGANIZADOR', 'ADMINISTRADOR']
const PARTICIPANTES: Rol[] = ['ESTUDIANTE', 'INVITADO', 'DOCENTE']
const GESTION: Rol[] = ['ORGANIZADOR', 'ADMINISTRADOR']

export const MODULOS: Modulo[] = [
  {
    ruta: '/',
    nombre: 'Inicio',
    descripcion: 'Resumen y accesos de tu rol.',
    grupo: 'Principal',
    icono: House,
    roles: CON_SESION,
  },
  {
    ruta: '/eventos',
    nombre: 'Eventos',
    descripcion: 'Eventos presentes y futuros; busca por fecha o nombre.',
    grupo: 'Principal',
    icono: Ticket,
    roles: TODOS,
  },

  // Estudiante, invitado y docente (participantes)
  {
    ruta: '/mis-inscripciones',
    nombre: 'Mis inscripciones',
    descripcion:
      'Inscríbete a uno o varios eventos; se valida fecha y hora. Invitados y docentes quedan en espera de autorización.',
    grupo: 'Mi actividad',
    icono: ClipboardList,
    roles: PARTICIPANTES,
    pendiente:
      'Mis inscripciones (falta el servicio de inscripciones y su estado: aceptada, rechazada, en espera)',
  },
  {
    ruta: '/mi-asistencia',
    nombre: 'Mi asistencia',
    descripcion: 'Tu asistencia a los eventos en los que estás inscrito.',
    grupo: 'Mi actividad',
    icono: UserCheck,
    roles: ['ESTUDIANTE'],
    pendiente: 'Mi asistencia (usa el id del usuario de la sesión sobre ms-asistencia)',
  },
  {
    ruta: '/qr',
    nombre: 'Mi código QR',
    descripcion: 'Ver y descargar tu código QR.',
    grupo: 'Mi actividad',
    icono: QrCode,
    roles: ['ESTUDIANTE'],
    pendiente: 'Códigos QR (ms-qr aún no tiene pantalla en el front)',
  },
  {
    ruta: '/constancias',
    nombre: 'Constancias',
    descripcion: 'Ver y descargar constancias cuando cumples el % de asistencia.',
    grupo: 'Mi actividad',
    icono: FileBadge,
    roles: PARTICIPANTES,
    pendiente: 'Constancias (falta generar y descargar el PDF; el % ya viene de ms-asistencia)',
  },
  {
    ruta: '/notificaciones',
    nombre: 'Notificaciones',
    descripcion: 'Tus avisos: autorizaciones, cambios de evento, clima.',
    grupo: 'Mi actividad',
    icono: Bell,
    roles: [...PARTICIPANTES, ...GESTION],
    pendiente: 'Notificaciones (falta el servicio de notificaciones)',
  },

  // Docente y organizador
  {
    ruta: '/asistencia',
    nombre: 'Asistencia',
    descripcion:
      'Docente: consulta por alumno o por evento. Organizador: asistencia manual (abre 30 min antes, cierra al finalizar).',
    grupo: 'Gestión',
    icono: ClipboardCheck,
    roles: ['DOCENTE', ...GESTION],
  },

  // Organizador
  {
    ruta: '/agenda',
    nombre: 'Agenda',
    descripcion: 'CRUD de agenda: fechas, horarios y lugar de cada evento.',
    grupo: 'Gestión',
    icono: CalendarDays,
    roles: GESTION,
  },
  {
    ruta: '/inscripciones',
    nombre: 'Inscripciones',
    descripcion:
      'CRUD de inscripciones, detalle por participante y autorización de invitados y docentes.',
    grupo: 'Gestión',
    icono: Users,
    roles: GESTION,
    pendiente: 'Inscripciones (falta el servicio; incluye autorizar invitados y docentes)',
  },
  {
    ruta: '/reportes',
    nombre: 'Reportes',
    descripcion: 'Reportes de eventos y asistencia, y % mínimo para generar la constancia.',
    grupo: 'Gestión',
    icono: FileText,
    roles: GESTION,
    pendiente: 'Reportes (falta definir los reportes y el endpoint del % mínimo de asistencia)',
  },
  {
    ruta: '/clima',
    nombre: 'Alerta de clima',
    descripcion: 'Aviso de clima para eventos al aire libre.',
    grupo: 'Gestión',
    icono: CloudSun,
    roles: GESTION,
    pendiente: 'Alerta de clima (falta la integración con el servicio de clima)',
  },

  // Administrador
  {
    ruta: '/usuarios',
    nombre: 'Usuarios y roles',
    descripcion: 'Usuarios del sistema y cambio de roles.',
    grupo: 'Administración',
    icono: Users,
    roles: ['ADMINISTRADOR'],
  },
  {
    ruta: '/espacios',
    nombre: 'Lugares',
    descripcion: 'Catálogo de lugares donde se realizan los eventos.',
    grupo: 'Administración',
    icono: DoorOpen,
    roles: ['ADMINISTRADOR'],
    pendiente: 'Espacios (ms-espacios aún no tiene pantalla en el front)',
  },
  {
    ruta: '/categorias',
    nombre: 'Categorías',
    descripcion: 'Catálogo de categorías de eventos.',
    grupo: 'Administración',
    icono: Tags,
    roles: ['ADMINISTRADOR'],
    pendiente: 'Categorías (hoy solo hay lectura; falta el CRUD en ms-categorias)',
  },
]

export const GRUPOS: Grupo[] = ['Principal', 'Mi actividad', 'Gestión', 'Administración']

export const modulosDe = (rol: Rol) => MODULOS.filter((m) => m.roles.includes(rol))

export const puedeVer = (rol: Rol, ruta: string) => modulosDe(rol).some((m) => m.ruta === ruta)

/** Pantalla de entrada: sin login se ve el catalogo de eventos; con sesion, el inicio. */
export const inicioDe = (rol: Rol) => (rol === 'PUBLICO' ? '/eventos' : '/')
