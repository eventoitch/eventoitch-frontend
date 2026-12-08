import { DownloadIcon, MaximizeIcon, QrCodeIcon, RefreshCwIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { toast } from 'sonner'
import type { FilaInscripcion } from '@/features/inscripciones'
import { ConfirmarDialog, type Confirmacion } from '@/shared/components/confirmar-dialog'
import { EstadoError } from '@/shared/components/estado-error'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { Spinner } from '@/shared/ui/spinner'
import { estadoCodigo, fechaHora, nombreArchivo } from '../lib/vigencia'
import { useCodigoQr, useGenerarCodigo } from '../queries/useCodigoQr'
import type { CodigoQr } from '../types/codigo-qr'
import { Boleto } from './boleto'
import { QrGrande } from './qr-grande'

/** Pase de un evento con lugar confirmado y su codigo QR para la entrada. */
export function PaseQr({ fila }: { fila: FilaInscripcion }) {
  const idTitulo = useId()
  const titulo = fila.evento?.titulo ?? `Evento ${fila.inscripcion.eventoId}`

  return (
    <article
      aria-labelledby={idTitulo}
      className="flex h-full flex-col overflow-hidden rounded-xl border bg-card md:flex-row"
    >
      <Boleto
        fila={fila}
        titulo={
          <h3 id={idTitulo} className="text-lg leading-tight font-semibold">
            {titulo}
          </h3>
        }
      >
        <Talon fila={fila} titulo={titulo} />
      </Boleto>
    </article>
  )
}

function Talon({ fila, titulo }: { fila: FilaInscripcion; titulo: string }) {
  const inscripcionId = fila.inscripcion.id
  const codigo = useCodigoQr(inscripcionId)
  const generar = useGenerarCodigo(inscripcionId)
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null)

  // Quien entra por lista de espera o autorizacion aun no tiene codigo: se genera al abrir el pase.
  // Solo cuando no existe ninguno, porque generar invalida el anterior.
  const pedido = useRef(false)
  const sinCodigo = codigo.isSuccess && codigo.data === null
  const { mutate } = generar
  useEffect(() => {
    if (!sinCodigo || pedido.current) return
    pedido.current = true
    mutate(undefined, { onError: (error) => toast.error(leerErrorApi(error).mensaje) })
  }, [sinCodigo, mutate])

  if (codigo.isPending) return <Skeleton className="size-52 rounded-lg" aria-busy="true" />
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
        <div className="flex size-52 flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground">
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
          <QrGrande fila={fila}>
            <Button className="w-full max-w-72">
              <MaximizeIcon data-icon="inline-start" />
              Mostrar en la entrada
            </Button>
          </QrGrande>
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
      className="size-52 rounded-lg bg-white p-2 [image-rendering:pixelated] data-[apagada=true]:opacity-40"
    />
  )
}
