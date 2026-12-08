import { NativeSelectOption } from '@/shared/ui/native-select'
import type { Espacio } from '../api/espaciosApi'

/** Opciones de un selector de lugar; los que no admiten reservas no se pueden elegir. */
export function opcionesDeEspacio(espacios: Espacio[]) {
  return espacios.map((e) => (
    <NativeSelectOption key={e.id} value={String(e.id)} disabled={e.permiteReservas === false}>
      {e.nombre}
      {e.ubicacionFisica && ` · ${e.ubicacionFisica}`}
      {e.capacidad != null && ` · ${e.capacidad} personas`}
      {e.permiteReservas === false && ` (${e.estado ?? 'no disponible'})`}
    </NativeSelectOption>
  ))
}
