import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  agregarProgramacion,
  crearEvento,
  decidirEvento,
  editarEvento,
  eliminarEvento,
  finalizarEvento,
  listarCategorias,
  marcarEnRiesgo,
} from '../api/eventosApi'
import type { Decision, EventoEdicion, EventoNuevo, Programacion } from '../schemas/eventoSchema'

export function useCategorias() {
  return useQuery({ queryKey: ['categorias'], queryFn: listarCategorias })
}

/** Un cambio en un evento tambien mueve su agenda y su asistencia: se recargan las tres. */
function useCambio<T>(mutationFn: (datos: T) => Promise<void>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all(
        ['eventos', 'agenda', 'asistencia'].map((clave) =>
          queryClient.invalidateQueries({ queryKey: [clave] }),
        ),
      ),
  })
}

export const useCrearEvento = () => useCambio((datos: EventoNuevo) => crearEvento(datos))

export const useEditarEvento = (id: number) =>
  useCambio((datos: EventoEdicion) => editarEvento(id, datos))

export const useAgregarProgramacion = () =>
  useCambio(({ id, datos }: { id: number; datos: Programacion }) => agregarProgramacion(id, datos))

export const useDecidirEvento = () =>
  useCambio(({ id, datos }: { id: number; datos: Decision }) => decidirEvento(id, datos))

export const useMarcarEnRiesgo = () => useCambio(marcarEnRiesgo)
export const useFinalizarEvento = () => useCambio(finalizarEvento)
export const useEliminarEvento = () => useCambio(eliminarEvento)
