import { gestiona } from '../../roles/roles'
import { useRol } from '../../roles/useRol'
import { useFinalizarVencidos } from './vencimiento'

/** Sin interfaz: finaliza los eventos vencidos mientras un organizador o admin usa el front. */
export function FinalizadorAutomatico() {
  useFinalizarVencidos(gestiona(useRol().rol))
  return null
}
