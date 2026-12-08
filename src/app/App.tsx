import { Link } from 'react-router'
import { useSesion } from '@/features/auth'
import { UsuariosPorRol } from '@/features/usuarios'
import { Badge } from '@/shared/ui/badge'
import { Saludo } from './inicio/saludo'
import { QueSigue } from './inicio/que-sigue'
import { MODULOS, esDeSuRol } from './modulos/modulos'

/**
 * Inicio del panel: accesos a los modulos que el rol puede abrir (sin el propio Inicio). Los que aun
 * no tienen pantalla dicen "Proximamente". El menu lateral muestra ademas los de otros roles.
 */
export default function App() {
  const sesion = useSesion()
  if (!sesion) return null
  const modulos = MODULOS.filter((m) => m.id !== 'inicio' && esDeSuRol(sesion.rol, m))

  return (
    <div className="mx-auto flex w-full max-w-[112rem] flex-col gap-6 py-2 duration-500 animate-in fade-in-0 slide-in-from-bottom-2">
      <Saludo sesion={sesion} />
      {sesion.rol === 'ADMINISTRADOR' ? (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          <QueSigue sesion={sesion} />
          <UsuariosPorRol />
        </div>
      ) : (
        <QueSigue sesion={sesion} />
      )}
      <section aria-label="Tus módulos" className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Accesos rápidos</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 min-[1800px]:grid-cols-6">
          {modulos.map((modulo) => (
            <li key={modulo.id}>
              <Link to={modulo.ruta} className="group block h-full rounded-xl outline-none">
                <span className="flex h-full items-center gap-3 rounded-xl border bg-card p-3 transition-colors group-hover:bg-muted group-focus-visible:ring-2 group-focus-visible:ring-ring">
                  <modulo.icono className="size-5 shrink-0 text-primary" aria-hidden />
                  <span className="flex-1 text-sm font-medium">{modulo.titulo}</span>
                  {modulo.pendiente && <Badge variant="outline">Próximamente</Badge>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
