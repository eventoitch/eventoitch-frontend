import {
  CalendarDays,
  ClipboardCheck,
  DoorOpen,
  House,
  QrCode,
  Ticket,
  Users,
  type LucideIcon,
} from 'lucide-react'

/**
 * Modulos del menu. `pendiente` indica que el microservicio o la pantalla todavia no existen:
 * la ruta muestra la nota "Hace falta: <nombre>" en lugar de la pantalla.
 */
export interface Modulo {
  ruta: string
  nombre: string
  icono: LucideIcon
  pendiente?: string
}

export const MODULOS: Modulo[] = [
  { ruta: '/', nombre: 'Inicio', icono: House },
  { ruta: '/eventos', nombre: 'Eventos', icono: Ticket },
  { ruta: '/agenda', nombre: 'Agenda', icono: CalendarDays },
  { ruta: '/asistencia', nombre: 'Asistencia', icono: ClipboardCheck },
  { ruta: '/usuarios', nombre: 'Usuarios', icono: Users },
  {
    ruta: '/espacios',
    nombre: 'Espacios',
    icono: DoorOpen,
    pendiente: 'Espacios (ms-espacios aún no tiene pantalla en el front)',
  },
  {
    ruta: '/qr',
    nombre: 'Códigos QR',
    icono: QrCode,
    pendiente: 'Códigos QR (ms-qr aún no tiene pantalla en el front)',
  },
]
