import { refrescarSesion } from '@/shared/api'

let carga: Promise<void> | null = null

/**
 * Recupera la sesion al abrir o recargar la app: el access token solo vive en memoria, asi que
 * se pide uno nuevo con la cookie del refresh. Se ejecuta una sola vez por carga de la pagina;
 * si no hay sesion, la app sigue sin token y las rutas privadas mandan al login.
 */
export function cargarSesionInicial(): Promise<void> {
  carga ??= refrescarSesion().then(() => undefined)
  return carga
}
