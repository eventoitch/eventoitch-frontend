import { useQueries } from '@tanstack/react-query'
import { ROLES, tituloRol } from '@/features/auth'
import { Progress } from '@/shared/ui/progress'
import { listarUsuarios } from '../api/usuariosApi'

/** Usuarios activos de cada rol; el total sale de la paginacion de ms-usuarios. */
export function UsuariosPorRol() {
  const consultas = useQueries({
    queries: ROLES.map((tipoUsuario) => ({
      queryKey: ['usuarios', 'total', tipoUsuario],
      queryFn: async () =>
        (await listarUsuarios({ tipoUsuario, estado: 1, page: 0 })).page.totalElements,
    })),
  })
  if (consultas.some((c) => c.data === undefined)) return null
  const mayor = Math.max(1, ...consultas.map((c) => c.data!))

  return (
    <section aria-label="Usuarios por rol" className="flex flex-col gap-3 rounded-xl border p-4">
      <h2 className="font-medium">Usuarios activos por rol</h2>
      <ul className="flex flex-col gap-2">
        {ROLES.map((rol, i) => (
          <li key={rol} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3 text-sm">
            <span>{tituloRol(rol)}</span>
            <Progress value={(consultas[i].data! / mayor) * 100} aria-label={tituloRol(rol)} />
            <span className="text-right tabular-nums">{consultas[i].data}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
