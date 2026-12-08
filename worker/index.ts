interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> }
  GATEWAY_URL: string
}

/**
 * Headers que no deben llegar al gateway:
 * - `origin`: para el navegador es el mismo sitio; con el, el gateway lo trata como CORS y responde 403.
 * - `cf-*` (sobre todo `cf-connecting-ip`): el gateway los reenvia, y los servicios que tambien estan
 *   detras de Cloudflare (Render) rechazan la peticion con "DNS points to prohibited IP".
 */
const noSeReenvia = (nombre: string) => nombre === 'origin' || nombre.startsWith('cf-')

/**
 * Sirve el front y reenvia /api/* al gateway desde el mismo dominio, para que la cookie del refresh
 * (SameSite=Strict, sin Domain) sea del sitio del front (ADR-0002). Lo demas son archivos de dist.
 */
export default {
  fetch(request: Request, env: Env) {
    const url = new URL(request.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
    const destino = new URL(url.pathname + url.search, env.GATEWAY_URL)
    const reenvio = new Request(destino, request)
    for (const nombre of [...reenvio.headers.keys()].filter(noSeReenvia)) {
      reenvio.headers.delete(nombre)
    }
    return fetch(reenvio, { redirect: 'manual' })
  },
}
