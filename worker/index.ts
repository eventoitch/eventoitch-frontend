interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> }
  GATEWAY_URL: string
}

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
    // Para el navegador es el mismo sitio; con su Origin el gateway lo trataria como CORS y daria 403.
    reenvio.headers.delete('Origin')
    return fetch(reenvio, { redirect: 'manual' })
  },
}
