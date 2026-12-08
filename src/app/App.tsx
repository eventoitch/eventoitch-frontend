import { ArrowRightIcon } from 'lucide-react'
import { Link } from 'react-router'
import { tituloRol, useSesion } from '@/features/auth'
import { UsuariosPorRol } from '@/features/usuarios'
import { Badge } from '@/shared/ui/badge'
import { Card, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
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
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-2">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Inicio</h1>
        <p className="text-muted-foreground">
          Tu cuenta de {tituloRol(sesion.rol)}. Elige por dónde empezar.
        </p>
      </header>
      <QueSigue sesion={sesion} />
      {sesion.rol === 'ADMINISTRADOR' && <UsuariosPorRol />}
      <section aria-label="Tus módulos">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modulos.map((modulo) => (
            <li key={modulo.id}>
              <Link to={modulo.ruta} className="group block h-full rounded-xl outline-none">
                <Card className="h-full transition-shadow group-hover:shadow-md group-focus-visible:ring-2 group-focus-visible:ring-ring/50">
                  <CardHeader className="gap-3">
                    <div className="flex items-center justify-between">
                      <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                        <modulo.icono className="size-4" aria-hidden />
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
