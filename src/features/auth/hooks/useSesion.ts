import { useMemo, useSyncExternalStore } from 'react'
import { tokenStore } from '@/shared/api'
import { leerSesion } from '../lib/leerSesion'
import type { Sesion } from '../types/sesion'

/**
 * Sesion del usuario actual, o null si no hay. Se actualiza sola cuando cambia el access token.
 */
export function useSesion(): Sesion | null {
  const token = useSyncExternalStore(tokenStore.subscribe, tokenStore.get)
  return useMemo(() => leerSesion(token), [token])
}
