import { ArrowRightIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useSesion } from '@/features/auth'
import { UsuariosPorRol } from '@/features/usuarios'
import { Badge } from '@/shared/ui/badge'
import { Card, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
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
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-2 duration-500 animate-in fade-in-0 slide-in-from-bottom-2">
      <Saludo sesion={sesion} />
      <QueSigue sesion={sesion} />
      {sesion.rol === 'ADMINISTRADOR' && <UsuariosPorRol />}
      <section aria-label="Tus módulos" className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Accesos rápidos</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modulos.map((modulo) => (
            <li key={modulo.id}>
              <Link to={modulo.ruta} className="group block h-full rounded-xl outline-none">
                <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:ring-primary/40 group-hover:shadow-lg group-focus-visible:ring-2 group-focus-visible:ring-ring/50">
                  <CardHeader className="gap-3">
                    <div className="flex items-center justify-between">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <modulo.icono className="size-5" aria-hidden />
                      </span>
                      {modulo.pendiente ? (
                        <Badge variant="outline">Próximamente</Badge>
                      ) : (
                        <ArrowRightIcon
                          className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      )}
                    </div>
                    <CardTitle>{modulo.titulo}</CardTitle>
                    <CardDescription>{modulo.descripcion}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
