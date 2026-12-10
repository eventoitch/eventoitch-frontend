import {
  CircleAlertIcon,
  CircleCheckBigIcon,
  TriangleAlertIcon,
  type LucideIcon,
} from 'lucide-react'
import { useEffect } from 'react'
import { hoyLocal, type Evento } from '@/features/eventos'
import { NombreEstudiante } from '@/features/usuarios'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { Progress } from '@/shared/ui/progress'
import { Skeleton } from '@/shared/ui/skeleton'
import { Spinner } from '@/shared/ui/spinner'
import { useEntradaQr, type Resultado, type Tono } from '../hooks/use-entrada-qr'
import type { Inscrito } from '../types/asistencia'
import { VisorQr } from './visor-qr'

const TONOS: Record<Tono, { fondo: string; icono: LucideIcon; duracion: number }> = {
  exito: { fondo: 'bg-success', icono: CircleCheckBigIcon, duracion: 2000 },
  aviso: { fondo: 'bg-warning', icono: TriangleAlertIcon, duracion: 3500 },
  error: { fondo: 'bg-destructive', icono: CircleAlertIcon, duracion: 4000 },
}

/**
 * Entrada de un evento con la camara: lee un QR tras otro y muestra a quien se registro. Al terminar cada
 * resultado vuelve a escanear solo.
 */
export function EscaneoDialog({ evento, alCerrar }: { evento: Evento; alCerrar: () => void }) {
  const { estado, historial, inscritos, leer, siguiente } = useEntradaQr(evento.idEvento)
  const resultado = estado.fase === 'resultado' ? estado.resultado : null

  useEffect(() => {
    if (!resultado) return
    const espera = setTimeout(siguiente, TONOS[resultado.tono].duracion)
    return () => clearTimeout(espera)
  }, [resultado, siguiente])

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && alCerrar()}>
      <DialogContent className="flex h-dvh max-h-dvh w-full max-w-none flex-col gap-4 overflow-y-auto rounded-none p-4 sm:h-auto sm:max-h-[92dvh] sm:max-w-3xl sm:rounded-xl sm:p-6">
        <DialogHeader>
          <DialogTitle>Escanear entradas</DialogTitle>
          <DialogDescription>{evento.titulo}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_15rem]">
          <VisorQr activo={estado.fase === 'leyendo' && !!inscritos.data} alLeer={leer}>
            {estado.fase === 'leyendo' && (
              <p className="absolute inset-x-0 bottom-4 text-center text-sm font-medium text-white drop-shadow">
                Apunta al código QR del alumno
              </p>
            )}
            {estado.fase === 'procesando' && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 text-white">
                <Spinner />
                Validando código
              </div>
            )}
            <div role="status" aria-live="polite">
              {resultado && <Aviso resultado={resultado} alSeguir={siguiente} />}
            </div>
          </VisorQr>
          <aside className="flex flex-col gap-5">
            <Conteo inscritos={inscritos.data} />
            <Historial historial={historial} />
            <p className="mt-auto text-xs text-muted-foreground">
              Quien no traiga su QR se registra desde Ver inscritos.
            </p>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function Aviso({ resultado, alSeguir }: { resultado: Resultado; alSeguir: () => void }) {
  const { fondo, icono: Icono, duracion } = TONOS[resultado.tono]
  return (
    <div
      className={cn(
        'absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white',
        fondo,
      )}
    >
      <Icono className="size-12" aria-hidden />
      <p className="text-xl font-semibold">{resultado.titulo}</p>
      {resultado.estudianteId && (
        <div className="text-lg [&_span]:text-white">
          <NombreEstudiante id={resultado.estudianteId} />
        </div>
      )}
      {resultado.detalle && <p className="max-w-xs text-sm text-white/90">{resultado.detalle}</p>}
      <Button variant="secondary" className="mt-2" onClick={alSeguir}>
        Escanear siguiente
      </Button>
      <span
        key={resultado.id}
        className="animate-escaneo-vaciar absolute inset-x-0 bottom-0 h-1.5 origin-left bg-white/70"
        style={{ animation: `escaneo-vaciar ${duracion}ms linear forwards` }}
        aria-hidden
      />
    </div>
  )
}

function Conteo({ inscritos }: { inscritos: Inscrito[] | undefined }) {
  if (!inscritos) return <Skeleton className="h-16" aria-busy="true" />
  const hoy = hoyLocal()
  const dentro = inscritos.filter((i) => i.registros.some((r) => r.fecha === hoy)).length
  const total = inscritos.length
  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-baseline gap-1.5">
        <span className="text-3xl font-semibold tabular-nums">{dentro}</span>
        <span className="text-sm text-muted-foreground">de {total} inscritos entraron hoy</span>
      </p>
      <Progress value={total ? (dentro / total) * 100 : 0} aria-label="Entradas de hoy" />
    </div>
  )
}

function Historial({ historial }: { historial: Resultado[] }) {
  return (
    <section className="flex flex-col gap-2" aria-label="Últimos escaneos">
      <h3 className="text-sm font-medium">Últimos escaneos</h3>
      {historial.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aún no escaneas a nadie.</p>
      ) : (
        <ul className="flex flex-col divide-y text-sm">
          {historial.map((r) => {
            const Icono = TONOS[r.tono].icono
            return (
              <li key={r.id} className="flex items-center gap-2 py-2">
                <Icono
                  className={cn('size-4 shrink-0', {
                    'text-success': r.tono === 'exito',
                    'text-warning': r.tono === 'aviso',
                    'text-destructive': r.tono === 'error',
                  })}
                  aria-label={r.titulo}
                />
                {r.estudianteId ? (
                  <NombreEstudiante id={r.estudianteId} />
                ) : (
                  <span>{r.titulo}</span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
