import { useSyncExternalStore } from 'react'

const MOBILE_BREAKPOINT = 768
const consulta = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

function suscribir(avisar: () => void) {
  const mql = window.matchMedia(consulta)
  mql.addEventListener('change', avisar)
  return () => mql.removeEventListener('change', avisar)
}

export function useIsMobile() {
  return useSyncExternalStore(
    suscribir,
    () => window.matchMedia(consulta).matches,
    () => false,
  )
}
