import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useHaySesion } from './useHaySesion'

/** Marco de login y registro. Con sesion abierta vuelve a la pagina que se queria ver. */
export function PantallaSesion({ titulo, children }: { titulo: string; children: ReactNode }) {
  const haySesion = useHaySesion()
  const estado = useLocation().state as { desde?: string } | null

  if (haySesion) {
    return <Navigate to={estado?.desde ?? '/'} replace />
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10">
      <div className="w-full max-w-sm space-y-6">
        <p className="text-center text-lg font-bold tracking-tight">EventoITCH</p>
        <Card>
          <CardHeader>
            <CardTitle>
              <h1 className="text-2xl font-semibold tracking-tight">{titulo}</h1>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">{children}</CardContent>
        </Card>
      </div>
    </main>
  )
}
