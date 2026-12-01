import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useHaySesion } from './useHaySesion'

/** Marco de login y registro. Con sesion abierta vuelve a la pagina que se queria ver. */
export function PantallaSesion({ titulo, children }: { titulo: string; children: ReactNode }) {
  const haySesion = useHaySesion()
  const estado = useLocation().state as { desde?: string } | null

  if (haySesion) {
    return <Navigate to={estado?.desde ?? '/'} replace />
  }
  return (
    <main className="mx-auto max-w-sm space-y-4 px-4 py-10">
      <h1 className="text-2xl font-bold">{titulo}</h1>
      {children}
    </main>
  )
}
