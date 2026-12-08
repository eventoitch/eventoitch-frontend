import { useQueries } from '@tanstack/react-query'
import { ActivityIcon, RefreshCwIcon } from 'lucide-react'
import { useState } from 'react'
import { http } from '@/shared/api'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/shared/ui/sidebar'
import { Spinner } from '@/shared/ui/spinner'

/** Una lectura barata por servicio, a traves del gateway. */
const SERVICIOS = [
  { nombre: 'Usuarios y acceso', ruta: '/usuarios/me' },
  { nombre: 'Eventos', ruta: '/categorias' },
  { nombre: 'Agenda', ruta: '/agendas/buscar' },
  { nombre: 'Inscripciones', ruta: '/inscripciones/estudiante/0' },
  { nombre: 'Asistencia', ruta: '/asistencias/estudiante/0' },
  { nombre: 'Códigos QR', ruta: '/codigos-qr/inscripciones/0' },
  { nombre: 'Constancias', ruta: '/constancias/estudiante/0' },
  { nombre: 'Lugares', ruta: '/espacios' },
  { nombre: 'Clima', ruta: '/consultas-clima/eventos/0/ultima' },
  { nombre: 'Notificaciones', ruta: '/notificaciones/usuario/0' },
  { nombre: 'Reportes', ruta: '/reportes' },
]

/**
 * Cualquier respuesta propia del servicio (incluso 403 o 404) significa que esta arriba; el gateway
 * contesta 502, 503 o 504 cuando no lo alcanza.
 */
async function revisar(ruta: string) {
  const inicio = performance.now()
  const { status } = await http.get(ruta, { timeout: 20_000, validateStatus: () => true })
  if (status >= 502 && status <= 504) throw new Error(String(status))
  return Math.round(performance.now() - inicio)
}

export function EstadoServicios() {
  const [abierto, setAbierto] = useState(false)
  const consultas = useQueries({
    queries: SERVICIOS.map(({ ruta }) => ({
      queryKey: ['estado-servicio', ruta],
      queryFn: () => revisar(ruta),
      enabled: abierto,
      retry: false,
      staleTime: 0,
    })),
  })
  const revisando = consultas.some((c) => c.isFetching)
  const activos = consultas.filter((c) => c.isSuccess && !c.isFetching).length

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            size="sm"
            tooltip="Estado del sistema"
            className="opacity-70"
            onClick={() => setAbierto(true)}
          >
            <ActivityIcon />
            <span>Estado del sistema</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Estado del sistema</DialogTitle>
            <DialogDescription aria-live="polite">
              {revisando ? 'Revisando…' : `${activos} de ${SERVICIOS.length} servicios activos`}
            </DialogDescription>
          </DialogHeader>
          <ul className="divide-y text-sm">
            {SERVICIOS.map(({ nombre }, i) => {
              const c = consultas[i]
              return (
                <li key={nombre} className="flex items-center gap-2 py-2">
                  {c.isFetching ? (
                    <Spinner className="size-2.5" />
                  ) : (
                    <span
                      aria-hidden
                      className={cn(
                        'size-2.5 rounded-full',
                        c.isSuccess ? 'bg-green-600' : 'bg-destructive',
                      )}
                    />
                  )}
                  <span className="flex-1">{nombre}</span>
                  <span className="text-muted-foreground text-xs">
                    {c.isFetching ? '' : c.isSuccess ? `Activo · ${c.data} ms` : 'No responde'}
                  </span>
                </li>
              )
            })}
          </ul>
          <Button
            variant="outline"
            disabled={revisando}
            onClick={() => consultas.forEach((c) => void c.refetch())}
          >
            <RefreshCwIcon /> Volver a revisar
          </Button>
        </DialogContent>
      </Dialog>
    </>
  )
}
