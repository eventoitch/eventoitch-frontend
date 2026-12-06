import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  asistenciaDeEstudiante,
  corregirAsistencia,
  eliminarAsistencia,
  inscritosDeEvento,
  registrarAsistencia,
  registrosDeEvento,
} from '../api/asistenciaApi'

export function useInscritos(eventoId: number) {
  return useQuery({
    queryKey: ['asistencia', 'inscritos', eventoId],
    queryFn: () => inscritosDeEvento(eventoId),
  })
}

export function useRegistros(eventoId: number) {
  return useQuery({
    queryKey: ['asistencia', 'registros', eventoId],
    queryFn: () => registrosDeEvento(eventoId),
  })
}

export function useAsistenciaDeEstudiante(estudianteId: number) {
  return useQuery({
    queryKey: ['asistencia', 'estudiante', estudianteId],
    queryFn: () => asistenciaDeEstudiante(estudianteId),
  })
}

function useCambio<T>(mutationFn: (datos: T) => Promise<void>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['asistencia'] }),
  })
}

export const useRegistrar = () => useCambio(registrarAsistencia)

export const useCorregir = () =>
  useCambio(({ id, asistio }: { id: number; asistio: boolean }) => corregirAsistencia(id, asistio))

export const useEliminarRegistro = () => useCambio(eliminarAsistencia)
