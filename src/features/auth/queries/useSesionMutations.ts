import { useMutation } from '@tanstack/react-query'
import { cambiarPassword, login, logout, registrar } from '../api/authApi'

export const useIniciarSesion = () => useMutation({ mutationFn: login })

export const useCrearCuenta = () => useMutation({ mutationFn: registrar })

export const useCerrarSesion = () => useMutation({ mutationFn: logout })

export const useCambiarPassword = () => useMutation({ mutationFn: cambiarPassword })
