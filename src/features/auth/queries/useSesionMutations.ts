import { useMutation, useQueryClient } from '@tanstack/react-query'
import { RUTAS_AUTH } from '../rutas'
import { cambiarPassword, login, logout, registrar } from '../api/authApi'

export const useIniciarSesion = () => useMutation({ mutationFn: login })

export const useCrearCuenta = () => useMutation({ mutationFn: registrar })

/**
 * Al cerrar sesion se recarga en el login: asi la siguiente cuenta no hereda datos en cache ni la
 * ruta de la anterior. Si el servidor fallo, la cookie puede seguir viva y recargar la recuperaria,
 * asi que solo se vacia la cache.
 */
export function useCerrarSesion() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: logout,
    onSuccess: () => window.location.assign(RUTAS_AUTH.login),
    onError: () => queryClient.clear(),
  })
}

export const useCambiarPassword = () => useMutation({ mutationFn: cambiarPassword })
