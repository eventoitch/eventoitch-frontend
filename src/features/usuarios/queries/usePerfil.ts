import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import {
  actualizarPerfil,
  descargarFotografia,
  obtenerPerfil,
  subirFotografia,
} from '../api/usuariosApi'
import type { Usuario } from '../types/usuario'

const CLAVE_PERFIL = ['usuarios', 'me'] as const
const CLAVE_ACTUALIZAR = ['usuarios', 'me', 'actualizar'] as const

export function usePerfil() {
  return useQuery({ queryKey: CLAVE_PERFIL, queryFn: obtenerPerfil })
}

/** Al guardar, el perfil en cache se reemplaza por la respuesta del servidor. */
export function useActualizarPerfil() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: CLAVE_ACTUALIZAR,
    mutationFn: actualizarPerfil,
    onSuccess: (usuario) => queryClient.setQueryData(CLAVE_PERFIL, usuario),
  })
}

/** Si hay un guardado del perfil en curso, para deshabilitar botones fuera del formulario. */
export function useGuardandoPerfil() {
  return useIsMutating({ mutationKey: CLAVE_ACTUALIZAR }) > 0
}

export function useSubirFotografia(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (archivo: File) => subirFotografia(id, archivo),
    onSuccess: (usuario) => queryClient.setQueryData(CLAVE_PERFIL, usuario),
  })
}

/**
 * URL local de la fotografia del usuario, o undefined si no tiene o aun no carga. La clave incluye
 * el nombre del archivo, asi que al subir una nueva se descarga otra vez; la URL anterior se libera.
 */
export function useFotografia(usuario: Usuario | undefined) {
  const { data: blob } = useQuery({
    queryKey: ['usuarios', usuario?.id, 'fotografia', usuario?.fotografia],
    queryFn: () => descargarFotografia(usuario!.id),
    enabled: Boolean(usuario?.fotografia),
  })
  const url = useMemo(() => blob && URL.createObjectURL(blob), [blob])
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  return url
}

/** Nombre y fotografia del usuario con sesion, para mostrarlos fuera del perfil (menu lateral). */
export interface CuentaActual {
  nombre?: string
  fotografia?: string
}

/**
 * Comparte la cache del perfil: al editarlo o cambiar la fotografia, quien use este hook se
 * actualiza solo. Si el perfil no carga, devuelve los campos vacios.
 */
export function useCuentaActual(): CuentaActual {
  const { data: usuario } = usePerfil()
  return {
    nombre: usuario && `${usuario.nombre} ${usuario.apellidos}`,
    fotografia: useFotografia(usuario),
  }
}
