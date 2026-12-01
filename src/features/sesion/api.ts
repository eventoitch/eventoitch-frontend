import { http, type SesionResponse } from '../../api/http'
import type { Credenciales, Registro } from './schema'

/** ms-autenticacion ya usa el prefijo estandar: son relativas a la base /api/v1 de http. */
export const RUTAS_SESION = {
  login: '/auth/login',
  registro: '/auth/registro',
  logout: '/auth/logout',
}

export const iniciarSesion = async (datos: Credenciales) =>
  (await http.post<SesionResponse>(RUTAS_SESION.login, datos)).data

export const registrar = async (datos: Registro) =>
  (await http.post<SesionResponse>(RUTAS_SESION.registro, datos)).data

export const cerrarSesion = async () => {
  await http.post(RUTAS_SESION.logout)
}
