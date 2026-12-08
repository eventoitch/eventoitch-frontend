import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import {
  ChartColumnIcon,
  DownloadIcon,
  FileTextIcon,
  PercentIcon,
  UserCheckIcon,
  UsersIcon,
  UserXIcon,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useEventos } from '@/features/eventos'
import { EsqueletoLista } from '@/shared/components/esqueletos'
import { EstadoError } from '@/shared/components/estado-error'
import { guardarArchivo } from '@/shared/lib/archivo'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/shared/ui/empty'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { Spinner } from '@/shared/ui/spinner'
import { descargarReporte, generarReporte, listarReportes, type Reporte } from '../api/reportesApi'

const CLAVE = ['reportes']
const fecha = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' })
/** Como se pide un Blob, el motivo del error tambien llega como Blob y hay que leerlo. */
async function sinPdf(error: unknown) {
  const cuerpo = isAxiosError(error) ? error.response?.data : undefined
  const motivo = cuerpo instanceof Blob ? leerMensaje(await cuerpo.text()) : undefined
  toast.error(motivo ?? 'No se pudo obtener el PDF. Intenta de nuevo en un minuto.')
}

function leerMensaje(texto: string): string | undefined {
  try {
    return (JSON.parse(texto) as { mensaje?: string }).mensaje
  } catch {
    return undefined
  }
}

const INCLUYE = [
  { icono: UsersIcon, texto: 'Inscritos' },
  { icono: UserCheckIcon, texto: 'Asistentes' },
  { icono: UserXIcon, texto: 'Ausencias' },
  { icono: PercentIcon, texto: 'Porcentaje' },
]

/** Reporte de participacion en PDF por evento y los ya generados. */
export function ReportesPage() {
  const [eventoId, setEventoId] = useState(0)
  const eventos = useEventos()
  const reportes = useQuery({ queryKey: CLAVE, queryFn: listarReportes })
  const queryClient = useQueryClient()

  const generar = useMutation({
    mutationFn: async (id: number) =>
      guardarArchivo(await generarReporte(id), `reporte-evento-${id}.pdf`),
    onSuccess: () => {
      toast.success('Reporte generado')
      return queryClient.invalidateQueries({ queryKey: CLAVE })
    },
    onError: sinPdf,
  })
  const descargar = useMutation({
    mutationFn: async (id: number) =>
      guardarArchivo(await descargarReporte(id), `reporte-${id}.pdf`),
    onError: sinPdf,
  })

  const titulos = new Map(eventos.data?.map((e) => [e.idEvento, e.titulo]))
  const nombreDe = (reporte: Reporte) => {
    const id = reporte.parametrosFiltro?.idEvento
    return id ? (titulos.get(id) ?? `Evento ${id}`) : 'Varios eventos'
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="border-primary/30 bg-linear-to-br from-accent to-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-lg">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ChartColumnIcon className="size-5" aria-hidden />
            </span>
            Generar reporte
          </CardTitle>
          <CardDescription>Elige un evento y descarga su resumen en PDF.</CardDescription>
          <ul className="flex flex-wrap gap-2 pt-1">
            {INCLUYE.map(({ icono: Icono, texto }) => (
              <li
                key={texto}
                className="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-medium"
              >
                <Icono className="size-3.5 text-primary" aria-hidden />
                {texto}
              </li>
            ))}
          </ul>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <NativeSelect
            aria-label="Evento"
            value={eventoId}
            onChange={(e) => setEventoId(Number(e.target.value))}
          >
            <NativeSelectOption value={0}>Elige un evento</NativeSelectOption>
            {eventos.data?.map((evento) => (
              <NativeSelectOption key={evento.idEvento} value={evento.idEvento}>
                {evento.titulo}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <Button
            disabled={!eventoId || generar.isPending}
            onClick={() => generar.mutate(eventoId)}
          >
            {generar.isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <FileTextIcon data-icon="inline-start" />
            )}
            Generar PDF
          </Button>
        </CardContent>
      </Card>

      <section aria-labelledby="generados" className="flex flex-col gap-3">
        <h2 id="generados" className="text-lg font-semibold">
          Reportes generados
        </h2>
        {reportes.isLoading ? (
          <EsqueletoLista />
        ) : reportes.isError ? (
          <EstadoError error={reportes.error} alReintentar={() => void reportes.refetch()} />
        ) : !reportes.data?.length ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyTitle>Aún no hay reportes</EmptyTitle>
              <EmptyDescription>Elige un evento y genera el primero.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {[...reportes.data]
              .sort((a, b) => b.fechaGeneracion.localeCompare(a.fechaGeneracion))
              .map((reporte) => (
                <li
                  key={reporte.id}
                  className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FileTextIcon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{nombreDe(reporte)}</p>
                    <p className="text-sm text-muted-foreground">
                      {reporte.tipoReporte} ·{' '}
                      {fecha.format(new Date(`${reporte.fechaGeneracion}Z`))}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`Descargar reporte de ${nombreDe(reporte)}`}
                    disabled={descargar.isPending}
                    onClick={() => descargar.mutate(reporte.id)}
                  >
                    <DownloadIcon data-icon="inline-start" />
                    PDF
                  </Button>
                </li>
              ))}
          </ul>
        )}
      </section>
    </div>
  )
}
