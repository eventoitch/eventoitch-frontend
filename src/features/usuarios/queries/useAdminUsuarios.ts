import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { asignarCredencial } from '@/features/auth'
import {
  crearUsuario,
  darDeBaja,
  listarUsuarios,
  reactivarUsuario,
  reemplazarUsuario,
  type ConsultaUsuarios,
} from '../api/usuariosApi'
import type { AltaUsuarioForm, UsuarioAdminForm } from '../schemas/usuarioAdminSchema'

const LISTA = ['usuarios', 'lista'] as const

/** Al cambiar de pagina o filtro se conserva la tabla anterior mientras llega la nueva. */
export function useUsuarios(consulta: ConsultaUsuarios) {
  return useQuery({
    queryKey: [...LISTA, consulta],
    queryFn: () => listarUsuarios(consulta),
    placeholderData: keepPreviousData,
  })
}

function useRecargarLista() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: LISTA })
}

/**
 * Alta en dos pasos: crea el usuario en ms-usuarios y le asigna la contrasena en ms-autenticacion.
 * No es atomico: si el segundo paso falla, el usuario existe sin contrasena (`conContrasena: false`)
 * y se le asigna despues desde su fila.
 */
export function useCrearUsuario() {
  const recargar = useRecargarLista()
  return useMutation({
    mutationFn: async (alta: AltaUsuarioForm) => {
      const { nombre, apellidos, numeroControl, email, telefono, tipoUsuario, password } = alta
      const usuario = await crearUsuario({
        nombre,
        apellidos,
        numeroControl,
        email,
        telefono,
        tipoUsuario,
      })
      try {
        await asignarCredencial(usuario.id, password)
        return { usuario, conContrasena: true }
      } catch {
        return { usuario, conContrasena: false }
      }
    },
    onSuccess: recargar,
  })
}

export function useEditarUsuario(id: number) {
  const recargar = useRecargarLista()
  return useMutation({
    mutationFn: (datos: UsuarioAdminForm) => reemplazarUsuario(id, datos),
    onSuccess: recargar,
  })
}

export function useDarDeBaja() {
  const recargar = useRecargarLista()
  return useMutation({ mutationFn: darDeBaja, onSuccess: recargar })
}

export function useReactivar() {
  const recargar = useRecargarLista()
  return useMutation({ mutationFn: reactivarUsuario, onSuccess: recargar })
}

export function useAsignarContrasena() {
  return useMutation({
    mutationFn: ({ usuarioId, password }: { usuarioId: number; password: string }) =>
      asignarCredencial(usuarioId, password),
  })
}
