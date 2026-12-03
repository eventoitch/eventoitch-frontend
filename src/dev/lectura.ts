/** Modo `npm run dev:lectura`: sin login y solo GET contra produccion (via Eureka). Solo desarrollo. */
import { http } from '../api/http'

export const MODO_LECTURA = import.meta.env.DEV && import.meta.env.MODE === 'lectura'

/** Segunda barrera en el navegador: cualquier peticion que no sea GET se rechaza antes de salir. */
export function instalarSoloLectura() {
  http.interceptors.request.use((config) => {
    if ((config.method ?? 'get').toLowerCase() !== 'get') {
      return Promise.reject(new Error('Modo lectura: solo se permiten peticiones GET'))
    }
    return config
  })
}
