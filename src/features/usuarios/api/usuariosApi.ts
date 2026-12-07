import { http } from '@/shared/api'
import type { PerfilForm } from '../schemas/perfilSchema'
import type { Rol } from '@/features/auth'
import type { ParametrosBusqueda } from '../lib/busqueda'
import type { UsuarioAdminForm } from '../schemas/usuarioAdminSchema'
import {
  paginaUsuariosSchema,
  usuarioSchema,
  type PaginaUsuarios,
  type Usuario,
} from '../types/usuario'

/** Perfil del usuario dueño del token (GET /usuarios/me). */
export async function obtenerPerfil(): Promise<Usuario> {
  const { data } = await http.get('/usuarios/me')
  return usuarioSchema.parse(data)
}

/**
 * Edita nombre, apellidos y telefono propios (PATCH /usuarios/me). El telefono se manda siempre:
 * vacio ("") le pide a ms-usuarios que lo quite.
 */
export async function actualizarPerfil(datos: PerfilForm): Promise<Usuario> {
  const { data } = await http.patch('/usuarios/me', datos)
  return usuarioSchema.parse(data)
}

/** Sube o reemplaza la fotografia (multipart, campo `archivo`). */
export async function subirFotografia(id: number, archivo: File): Promise<Usuario> {
  const cuerpo = new FormData()
  cuerpo.append('archivo', archivo)
  const { data } = await http.put(`/usuarios/${id}/fotografia`, cuerpo)
  return usuarioSchema.parse(data)
}

/** La fotografia pide token, asi que se descarga como Blob en lugar de usar la URL en un <img>. */
export async function descargarFotografia(id: number): Promise<Blob> {
  const { data } = await http.get<Blob>(`/usuarios/${id}/fotografia`, { responseType: 'blob' })
  return data
}

/** Filtros y pagina del listado de administracion (GET /usuarios). */
export interface ConsultaUsuarios extends ParametrosBusqueda {
  tipoUsuario?: Rol
  /** 1 activos, 0 dados de baja. */
  estado: 0 | 1
  page: number
}

export const TAMANO_PAGINA = 10

/** Lista paginada de usuarios, ordenada por apellidos (solo ADMINISTRADOR u ORGANIZADOR). */
export async function listarUsuarios(consulta: ConsultaUsuarios): Promise<PaginaUsuarios> {
  const { data } = await http.get('/usuarios', {
    params: { ...consulta, size: TAMANO_PAGINA, sort: 'apellidos,asc' },
  })
  return paginaUsuariosSchema.parse(data)
}

/** Cuerpo de POST y PUT /usuarios: el telefono vacio se manda como null (la validacion pide 10 digitos). */
const cuerpoDe = ({ telefono, ...datos }: UsuarioAdminForm) => ({
  ...datos,
  telefono: telefono || null,
})

/** Crea un usuario de cualquier rol (POST /usuarios, solo ADMINISTRADOR). Queda sin contrasena. */
export async function crearUsuario(datos: UsuarioAdminForm): Promise<Usuario> {
  const { data } = await http.post('/usuarios', cuerpoDe(datos))
  return usuarioSchema.parse(data)
}

/** Reemplaza los datos de un usuario, incluido su rol (PUT /usuarios/{id}, solo ADMINISTRADOR). */
export async function reemplazarUsuario(id: number, datos: UsuarioAdminForm): Promise<Usuario> {
  const { data } = await http.put(`/usuarios/${id}`, cuerpoDe(datos))
  return usuarioSchema.parse(data)
}

/** Baja logica (DELETE /usuarios/{id}); ms-usuarios no deja darse de baja a uno mismo. */
export async function darDeBaja(id: number): Promise<void> {
  await http.delete(`/usuarios/${id}`)
}

export async function reactivarUsuario(id: number): Promise<Usuario> {
  const { data } = await http.post(`/usuarios/${id}/reactivacion`)
  return usuarioSchema.parse(data)
}

/** Un usuario por id (GET /usuarios/{id}); ms-usuarios lo permite al administrador o al dueño. */
export async function obtenerUsuario(id: number): Promise<Usuario> {
  const { data } = await http.get(`/usuarios/${id}`)
  return usuarioSchema.parse(data)
}
