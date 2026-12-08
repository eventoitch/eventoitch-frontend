import { NavLink } from 'react-router'
import { useSesion, type Rol } from '@/features/auth'
import { moduloPorId } from '../modulos/modulos'

const ACCESOS: Record<Rol, string[]> = {
  ESTUDIANTE: ['inicio', 'eventos', 'mi-qr', 'constancias'],
  INVITADO: ['inicio', 'eventos', 'mis-inscripciones', 'constancias'],
  DOCENTE: ['inicio', 'eventos', 'mis-inscripciones', 'asistencia'],
  ORGANIZADOR: ['inicio', 'eventos', 'gestion-eventos', 'asistencia'],
  ADMINISTRADOR: ['inicio', 'eventos', 'gestion-eventos', 'usuarios'],
}

const CORTOS: Record<string, string> = {
  'mi-qr': 'Mi QR',
  'mis-inscripciones': 'Inscritos',
  'gestion-eventos': 'Gestionar',
  usuarios: 'Usuarios',
}

/** Accesos principales del rol al alcance del pulgar; el resto sigue en el menu lateral. */
export function BarraInferior() {
  const sesion = useSesion()
  if (!sesion) return null
  return (
    <nav
      aria-label="Accesos rápidos"
      className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {ACCESOS[sesion.rol].map(moduloPorId).map((modulo) => (
        <NavLink
          key={modulo.id}
          to={modulo.ruta}
          end
          className="flex flex-col items-center gap-1 py-2.5 text-xs text-muted-foreground aria-[current=page]:font-medium aria-[current=page]:text-primary"
        >
          <modulo.icono className="size-5" aria-hidden />
          {CORTOS[modulo.id] ?? modulo.titulo}
        </NavLink>
      ))}
    </nav>
  )
}
