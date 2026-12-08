import { toast } from 'sonner'
import type { DatosInscripcion } from '@/features/eventos'
import { InscripcionEvento } from '@/features/inscripciones'
import { useCodigoAlInscribirse } from '@/features/qr'
import { moduloPorId } from './modulos/modulos'

/** Une inscripcion y QR (E2E-02): al quedar inscrito se genera el codigo de entrada. */
export function InscripcionConQr(datos: DatosInscripcion) {
  const { mutate } = useCodigoAlInscribirse()
  return (
    <InscripcionEvento
      {...datos}
      rutaQr={moduloPorId('mi-qr').ruta}
      alConfirmar={(id) =>
        mutate(id, { onSuccess: () => toast.success('Tu código QR ya está listo') })
      }
    />
  )
}
