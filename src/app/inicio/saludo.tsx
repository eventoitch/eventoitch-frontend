import { tituloRol, type Sesion } from '@/features/auth'
import { useCuentaActual } from '@/features/usuarios'

const HOY = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })

/** Cabecera del Inicio: saludo segun la hora, fecha y rol. */
export function Saludo({ sesion }: { sesion: Sesion }) {
  const nombre = useCuentaActual().nombre?.split(' ')[0]
  const ahora = new Date()
  const hora = ahora.getHours()
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <header className="flex flex-col gap-1 border-b pb-4">
      <h1 className="sr-only">Inicio</h1>
      <p className="text-2xl font-bold tracking-tight text-balance">
        {saludo}
        {nombre && `, ${nombre}`}
      </p>
      <p className="text-sm text-muted-foreground first-letter:uppercase">
        {HOY.format(ahora)} · Cuenta de {tituloRol(sesion.rol)}
      </p>
    </header>
  )
}
