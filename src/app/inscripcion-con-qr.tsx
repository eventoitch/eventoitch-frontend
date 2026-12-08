import { toast } from 'sonner'
import { useSesion } from '@/features/auth'
import type { DatosInscripcion } from '@/features/eventos'
import { InscripcionEvento } from '@/features/inscripciones'
import { useCodigoAlInscribirse } from '@/features/qr'
import { esDeSuRol, moduloPorId } from './modulos/modulos'

const MI_QR = moduloPorId('mi-qr')

/**
 * Une inscripcion y QR (E2E-02): al quedar inscrito se genera el codigo de entrada, solo para los
 * roles que tienen el modulo "Mi codigo QR".
 */
export function InscripcionConQr(datos: DatosInscripcion) {
  const sesion = useSesion()
  const { mutate } = useCodigoAlInscribirse()
  if (!sesion || !esDeSuRol(sesion.rol, MI_QR)) return <InscripcionEvento {...datos} />
  return (
    <InscripcionEvento
      {...datos}
      rutaQr={MI_QR.ruta}
      alConfirmar={(id) =>
        mutate(id, { onSuccess: () => toast.success('Tu código QR ya está listo') })
      }
    />
  )
}
