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
    <header className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary to-primary/75 p-6 text-primary-foreground sm:p-8">
      <span aria-hidden className="absolute -top-16 -right-10 size-56 rounded-full bg-white/10" />
      <span aria-hidden className="absolute right-24 -bottom-20 size-40 rounded-full bg-white/10" />
      <p className="text-sm first-letter:uppercase">{HOY.format(ahora)}</p>
      <h1 className="sr-only">Inicio</h1>
      <p className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
        {saludo}
        {nombre && `, ${nombre}`}
      </p>
      <p className="mt-2 w-fit rounded-full bg-white/15 px-3 py-0.5 text-sm">
        Cuenta de {tituloRol(sesion.rol)}
      </p>
    </header>
  )
}
