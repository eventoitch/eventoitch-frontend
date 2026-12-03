import { useQuery } from '@tanstack/react-query'
import { http } from '../../api/http'

/**
 * Usuarios de ms-usuarios. En desarrollo, `/api/v1/usuarios` se reenvia directo a ms-usuarios
 * (ver vite.config.ts), sin pasar por el Gateway local.
 */
export const RUTA_USUARIOS = '/usuarios'

export interface Usuario {
  id: number
  nombre: string
  apellidos: string
  numeroControl: string
  email: string
  telefono: string | null
  fotografia: string | null
  tipoUsuario: 'ESTUDIANTE' | 'DOCENTE' | 'ADMINISTRADOR' | 'ORGANIZADOR' | 'INVITADO'
  estado: number
  fechaBaja: string | null
}

interface PaginaUsuarios {
  content: Usuario[]
  page: { size: number; number: number; totalElements: number; totalPages: number }
}

/** Primera pagina de usuarios activos. Alcanza para resolver los organizadores de la lista. */
export const listarUsuarios = async () =>
  (await http.get<PaginaUsuarios>(RUTA_USUARIOS, { params: { size: 200, sort: 'apellidos,asc' } }))
    .data.content

/** Mapa id -> usuario, para mostrar nombres en lugar de ids. */
export function useUsuarios() {
  return useQuery({
    queryKey: ['usuarios'],
    queryFn: listarUsuarios,
    select: (datos) => new Map(datos.map((u) => [u.id, u])),
    staleTime: 5 * 60_000,
  })
}

export const nombreCompleto = (u: Pick<Usuario, 'nombre' | 'apellidos'>) =>
  `${u.nombre} ${u.apellidos}`.trim()
