import { DownloadIcon, MapPinIcon, MaximizeIcon, QrCodeIcon, RefreshCwIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'
import { BloqueFecha, horario } from '@/features/eventos'
import type { FilaInscripcion } from '@/features/inscripciones'
import { ConfirmarDialog, type Confirmacion } from '@/shared/components/confirmar-dialog'
import { EstadoError } from '@/shared/components/estado-error'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog'
import { Skeleton } from '@/shared/ui/skeleton'
import { Spinner } from '@/shared/ui/spinner'
import { estadoCodigo, fechaHora, nombreArchivo } from '../lib/vigencia'
import { useCodigoQr, useGenerarCodigo } from '../queries/useCodigoQr'
import type { CodigoQr } from '../types/codigo-qr'

/**
 * Pase de un evento con lugar confirmado: los datos del evento y, separado como el talon de un
 * boleto, su codigo QR para la entrada.
 */
export function PaseQr({ fila }: { fila: FilaInscripcion }) {
  const idTitulo = useId()
  const { evento, proxima, inscripcion } = fila
  const titulo = evento?.titulo ?? `Evento ${inscripcion.eventoId}`

  return (
    <article
      aria-labelledby={idTitulo}
      className="flex flex-col overflow-hidden rounded-xl border bg-card sm:flex-row"
    >
      <div className="flex flex-1 items-start gap-4 p-4">
        {proxima && <BloqueFecha fecha={proxima.fechaInicio} />}
        <div className="flex min-w-0 flex-col gap-1">
          <h3 id={idTitulo} className="font-medium">
            {titulo}
          </h3>
          {proxima && (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-muted-foreground">
              <span>{horario(proxima)}</span>
              {proxima.nombreEspacio && (
                <span className="flex items-center gap-1">
                  <MapPinIcon className="size-3.5" aria-hidden />
                  {proxima.nombreEspacio}
                </span>
              )}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-col items-center gap-3 border-t border-dashed p-4 sm:w-64 sm:border-t-0 sm:border-l">
        <Talon inscripcionId={inscripcion.id} titulo={titulo} />
      </div>
    </article>
  )
}

function Talon({ inscripcionId, titulo }: { inscripcionId: number; titulo: string }) {
  const codigo = useCodigoQr(inscripcionId)
  const generar = useGenerarCodigo(inscripcionId)
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null)

  if (codigo.isPending) return <Skeleton className="size-40 rounded-lg" aria-busy="true" />
  if (codigo.isError) return <EstadoError error={codigo.error} alReintentar={codigo.refetch} />

  const estado = estadoCodigo(codigo.data, new Date())
  const pedirCodigo = () =>
    generar.mutate(undefined, {
      onSuccess: () => toast.success('Tu código QR nuevo está listo'),
      onError: (error) => toast.error(leerErrorApi(error).mensaje),
    })
  const botonGenerar = (
    <Button size="sm" onClick={pedirCodigo} disabled={generar.isPending}>
      {generar.isPending && <Spinner data-icon="inline-start" />}
      Generar código QR
    </Button>
  )

  if (estado === 'sin-codigo') {
    return (
      <>
        <div className="flex size-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground">
          <QrCodeIcon className="size-8" aria-hidden />
          Genéralo para mostrarlo en la entrada.
        </div>
        {botonGenerar}
      </>
    )
  }

  const actual = codigo.data!
  return (
    <>
      <ImagenQr codigo={actual} titulo={titulo} apagada={estado !== 'vigente'} />
      {estado === 'usado' && <Badge variant="secondary">Entrada registrada</Badge>}
      {estado === 'vencido' && (
        <>
          <Badge variant="outline">Vencido</Badge>
          {botonGenerar}
        </>
      )}
      {estado === 'vigente' && (
        <>
          <p className="text-center text-xs text-muted-foreground">
            Vale hasta el {fechaHora(actual.fechaExpiracion)}
          </p>
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm">
                <MaximizeIcon data-icon="inline-start" />
                Mostrar en la entrada
              </Button>
            </DialogTrigger>
            <DialogContent className="flex flex-col items-center">
              <DialogHeader>
                <DialogTitle className="text-center">{titulo}</DialogTitle>
                <DialogDescription className="text-center">
                  Sube el brillo de tu pantalla.
                </DialogDescription>
              </DialogHeader>
              <img
                src={`data:image/png;base64,${actual.qrImagenBase64}`}
                alt={`Código QR ampliado de ${titulo}`}
                className="aspect-square w-full max-w-80 rounded-lg bg-white p-4 [image-rendering:pixelated]"
              />
            </DialogContent>
          </Dialog>
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="sm" variant="outline" asChild>
              <a
                href={`data:image/png;base64,${actual.qrImagenBase64}`}
                download={nombreArchivo(titulo)}
              >
                <DownloadIcon data-icon="inline-start" />
                Descargar
              </a>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={generar.isPending}
              onClick={() =>
                setConfirmacion({
                  titulo: '¿Generar un código nuevo?',
                  detalle:
                    'El código actual dejará de servir, también si ya lo descargaste o imprimiste.',
                  boton: 'Generar uno nuevo',
                  alConfirmar: pedirCodigo,
                })
              }
            >
              {generar.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <RefreshCwIcon data-icon="inline-start" />
              )}
              Generar uno nuevo
            </Button>
          </div>
        </>
      )}
      <ConfirmarDialog confirmacion={confirmacion} alCerrar={() => setConfirmacion(null)} />
    </>
  )
}

/** Fondo blanco en ambos temas: los lectores de QR necesitan modulos oscuros sobre claro. */
function ImagenQr({
  codigo,
  titulo,
  apagada,
}: {
  codigo: CodigoQr
  titulo: string
  apagada: boolean
}) {
  return (
    <img
      src={`data:image/png;base64,${codigo.qrImagenBase64}`}
      alt={`Código QR de ${titulo}`}
      data-apagada={apagada}
      className="size-40 rounded-lg bg-white p-2 [image-rendering:pixelated] data-[apagada=true]:opacity-40"
    />
  )
}
