import axios, { AxiosHeaders, type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { tokenStore } from './tokenStore'
import type { SesionResponse } from './types'

const RUTAS_AUTH_PUBLICAS = ['/auth/login', '/auth/registro', '/auth/refresh']

/** Siempre relativa: en desarrollo la atiende el proxy de Vite y en Netlify su redirect. */
const baseURL = '/api/v1'

/**
 * Cliente HTTP hacia el API Gateway. Agrega el access token en Authorization y, ante un 401,
 * renueva la sesion una sola vez y reintenta la peticion.
 */
export const http = axios.create({ baseURL, withCredentials: true })

let refrescoEnCurso: Promise<string | null> | null = null

/**
 * Pide un access token nuevo con la cookie del refresh. Las peticiones que fallen a la vez
 * comparten la misma llamada, porque el refresh rota y solo se puede usar una vez.
 */
export function refrescarSesion(): Promise<string | null> {
  refrescoEnCurso ??= axios
    .post<SesionResponse>(`${baseURL}/auth/refresh`, null, { withCredentials: true })
    .then(({ data }) => {
      tokenStore.set(data.accessToken)
      return data.accessToken
    })
    .catch(() => {
      tokenStore.set(null)
      return null
    })
    .finally(() => {
      refrescoEnCurso = null
    })
  return refrescoEnCurso
}

http.interceptors.request.use((config) => {
  const token = tokenStore.get()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

type ConfigReintento = InternalAxiosRequestConfig & { _reintentada?: boolean }

http.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as ConfigReintento | undefined
  const esRutaPublica = RUTAS_AUTH_PUBLICAS.some((ruta) => config?.url?.endsWith(ruta))
  if (error.response?.status !== 401 || !config || config._reintentada || esRutaPublica) {
    throw error
  }
  const token = await refrescarSesion()
  if (!token) {
    tokenStore.expirar()
    throw error
  }
  config._reintentada = true
  config.headers = AxiosHeaders.from(config.headers).set('Authorization', `Bearer ${token}`)
  return http(config)
})
