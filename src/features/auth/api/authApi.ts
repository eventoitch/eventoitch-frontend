import { http, tokenStore, type SesionResponse } from '@/shared/api'

export interface LoginRequest {
  username: string
  password: string
}

/**
 * Inicia sesion en ms-autenticacion. El access token queda en memoria y el navegador guarda
 * la cookie HttpOnly del refresh (ADR-0002).
 */
export async function login(credenciales: LoginRequest): Promise<SesionResponse> {
  const { data } = await http.post<SesionResponse>('/auth/login', credenciales)
  tokenStore.set(data.accessToken)
  return data
}

/** Cierra la sesion: ms-autenticacion invalida el refresh y borra su cookie. */
export async function logout(): Promise<void> {
  try {
    await http.post('/auth/logout')
  } finally {
    tokenStore.set(null)
  }
}
