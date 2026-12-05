import { http, tokenStore, type SesionResponse } from '@/shared/api'
import type { CambioPasswordForm } from '../schemas/cambioPasswordSchema'
import type { LoginForm } from '../schemas/loginSchema'
import type { RegistroForm } from '../schemas/registroSchema'

export type LoginRequest = LoginForm

/**
 * Inicia sesion en ms-autenticacion. El access token queda en memoria y el navegador guarda
 * la cookie HttpOnly del refresh (ADR-0002).
 */
export async function login(credenciales: LoginRequest): Promise<SesionResponse> {
  return abrirSesion(http.post<SesionResponse>('/auth/login', credenciales))
}

/** Unico tipo de cuenta que se puede crear desde el registro; los demas los da de alta un administrador. */
const TIPO_AUTORREGISTRO = 'ESTUDIANTE'

/**
 * Autorregistro como estudiante. ms-autenticacion crea el usuario y devuelve la
 * sesion ya abierta. El telefono vacio no se envia porque es opcional, y la confirmacion de
 * contrasena solo se valida en el formulario.
 */
export async function registrar(datos: RegistroForm): Promise<SesionResponse> {
  const { nombre, apellidos, numeroControl, email, telefono, password } = datos
  const cuerpo = {
    nombre,
    apellidos,
    numeroControl,
    email,
    tipoUsuario: TIPO_AUTORREGISTRO,
    password,
  }
  return abrirSesion(
    http.post<SesionResponse>('/auth/registro', telefono ? { ...cuerpo, telefono } : cuerpo),
  )
}

/**
 * Cambia la contrasena del usuario de la sesion. ms-autenticacion devuelve una sesion nueva (y cierra
 * la de otros dispositivos), asi que se guarda el access token nuevo igual que al iniciar sesion.
 */
export async function cambiarPassword({
  passwordActual,
  passwordNueva,
}: CambioPasswordForm): Promise<SesionResponse> {
  return abrirSesion(http.put<SesionResponse>('/auth/password', { passwordActual, passwordNueva }))
}

/** Cierra la sesion: ms-autenticacion invalida el refresh y borra su cookie. */
export async function logout(): Promise<void> {
  try {
    await http.post('/auth/logout')
  } finally {
    tokenStore.set(null)
  }
}

async function abrirSesion(peticion: Promise<{ data: SesionResponse }>): Promise<SesionResponse> {
  const { data } = await peticion
  tokenStore.set(data.accessToken)
  return data
}

/**
 * Asigna o restablece la contrasena de un usuario (PUT /auth/credenciales, solo ADMINISTRADOR). Es la
 * forma de dar acceso a los usuarios que crea el administrador; cierra la sesion abierta del usuario.
 */
export async function asignarCredencial(usuarioId: number, password: string): Promise<void> {
  await http.put('/auth/credenciales', { usuarioId, password })
}
