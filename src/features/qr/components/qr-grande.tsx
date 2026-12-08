import type { ReactNode } from 'react'
import { toast } from 'sonner'
import type { FilaInscripcion } from '@/features/inscripciones'
import { EstadoError } from '@/shared/components/estado-error'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog'
import { Skeleton } from '@/shared/ui/skeleton'
import { Spinner } from '@/shared/ui/spinner'
import { estadoCodigo } from '../lib/vigencia'
import { useCodigoQr, useGenerarCodigo } from '../queries/useCodigoQr'
import { Boleto } from './boleto'

/** Abre el pase en grande, listo para escanearse en la entrada. `children` es el boton que lo abre. */
export function QrGrande({ fila, children }: { fila: FilaInscripcion; children: ReactNode }) {
  const titulo = fila.evento?.titulo ?? `Evento ${fila.inscripcion.eventoId}`
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-x-hidden overflow-y-auto p-0 sm:max-w-sm md:max-w-2xl md:flex-row md:overflow-hidden max-md:[&>button]:text-primary-foreground">
        <Boleto
          fila={fila}
          titulo={<DialogTitle className="pr-8 text-xl leading-tight">{titulo}</DialogTitle>}
        >
          <CodigoGrande inscripcionId={fila.inscripcion.id} titulo={titulo} />
        </Boleto>
      </DialogContent>
    </Dialog>
  )
}

function CodigoGrande({ inscripcionId, titulo }: { inscripcionId: number; titulo: string }) {
  const codigo = useCodigoQr(inscripcionId)
  const generar = useGenerarCodigo(inscripcionId)

  if (codigo.isPending) return <Skeleton className="aspect-square w-full" aria-busy="true" />
  if (codigo.isError) return <EstadoError error={codigo.error} alReintentar={codigo.refetch} />

  const estado = estadoCodigo(codigo.data, new Date())
  if (estado === 'usado') return <Badge variant="secondary">Entrada registrada</Badge>
  if (estado !== 'vigente') {
    return (
      <>
        <DialogDescription className="text-center">
          {estado === 'vencido' ? 'Tu código venció.' : 'Todavía no has generado tu código.'}
        </DialogDescription>
        <Button
          disabled={generar.isPending}
          onClick={() =>
            generar.mutate(undefined, {
              onError: (error) => toast.error(leerErrorApi(error).mensaje),
            })
          }
        >
          {generar.isPending && <Spinner data-icon="inline-start" />}
          Generar código QR
        </Button>
      </>
    )
  }
  return (
    <>
      <img
        src={`data:image/png;base64,${codigo.data!.qrImagenBase64}`}
        alt={`Código QR ampliado de ${titulo}`}
        className="aspect-square w-full max-w-[min(100%,55dvh)] rounded-xl bg-white p-3 [image-rendering:pixelated]"
      />
      <DialogDescription className="text-center">Sube el brillo de tu pantalla.</DialogDescription>
    </>
  )
}
