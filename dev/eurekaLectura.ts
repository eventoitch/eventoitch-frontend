/**
 * Plugin de Vite SOLO para `npm run dev:lectura`. Resuelve cada microservicio en el Eureka de
 * produccion y le reenvia unicamente peticiones GET. Cualquier otro metodo recibe 405.
 * Las credenciales de Eureka se leen del entorno del servidor y nunca llegan al navegador.
 */
import type { Plugin } from 'vite'

const PREFIJOS: Record<string, string> = {
  '/api/evento': 'EVENTO',
  '/api/agenda': 'AGENDA',
  '/api/asistencia': 'ASISTENCIA',
  '/api/categorias': 'CATEGORIAS',
}

interface InstanciaEureka {
  instanceId: string
  hostName: string
  homePageUrl: string
  status: string
  securePort?: { $: number; '@enabled': string }
}

/** Cabeceras hacia el microservicio: reenvia el token que escribio el usuario, si lo hay. */
function cabecerasDestino(authorization?: string): Record<string, string> {
  return { accept: 'application/json', ...(authorization ? { authorization } : {}) }
}

function baseDe(i: InstanciaEureka) {
  return i.securePort?.['@enabled'] === 'true'
    ? `https://${i.hostName}${i.securePort.$ === 443 ? '' : ':' + i.securePort.$}`
    : i.homePageUrl.replace(/\/$/, '')
}

export function eurekaLectura(env: Record<string, string>): Plugin {
  const eureka = (env.EUREKA_URL || 'https://eventoitch-eureka-server.onrender.com/eureka').replace(
    /\/$/,
    '',
  )
  const auth =
    env.EUREKA_USER && env.EUREKA_PASSWORD
      ? 'Basic ' + Buffer.from(`${env.EUREKA_USER}:${env.EUREKA_PASSWORD}`).toString('base64')
      : undefined

  /** EVENTOS_URL, AGENDA_URL, ASISTENCIA_URL: si existen, mandan sobre lo que diga Eureka. */
  const fija = (clave: string) =>
    env[clave === 'EVENTO' ? 'EVENTOS_URL' : `${clave}_URL`]?.replace(/\/$/, '')

  async function resolver(clave: string): Promise<string> {
    if (fija(clave)) return fija(clave)!
    const r = await fetch(`${eureka}/apps`, {
      method: 'GET',
      headers: { accept: 'application/json', ...(auth ? { authorization: auth } : {}) },
      signal: AbortSignal.timeout(90_000),
    })
    if (!r.ok)
      throw new Error(
        `Eureka respondio ${r.status}${r.status === 401 ? ' (faltan EUREKA_USER y EUREKA_PASSWORD)' : ''}`,
      )
    const datos = (await r.json()) as {
      applications: {
        application?: { name: string; instance: InstanciaEureka | InstanciaEureka[] }[]
      }
    }
    const apps = datos.applications.application ?? []
    const app = apps.find((a) => a.name.toUpperCase().includes(clave))
    const instancias = ([] as InstanciaEureka[]).concat(app?.instance ?? [])
    const i = instancias.find((x) => x.status === 'UP') ?? instancias[0]
    if (!i) throw new Error(`Eureka no tiene instancias de ${clave}`)
    return baseDe(i)
  }

  async function registro() {
    const r = await fetch(`${eureka}/apps`, {
      method: 'GET',
      headers: { accept: 'application/json', ...(auth ? { authorization: auth } : {}) },
      signal: AbortSignal.timeout(90_000),
    })
    if (!r.ok)
      throw new Error(
        `Eureka respondio ${r.status}${r.status === 401 ? ' (faltan EUREKA_USER y EUREKA_PASSWORD)' : ''}`,
      )
    const datos = (await r.json()) as {
      applications: {
        application?: { name: string; instance: InstanciaEureka | InstanciaEureka[] }[]
      }
    }
    return (datos.applications.application ?? []).map((a) => ({
      nombre: a.name,
      instancias: ([] as InstanciaEureka[]).concat(a.instance).map((i) => ({
        id: i.instanceId,
        estado: i.status,
        base: baseDe(i),
      })),
    }))
  }

  return {
    name: 'eureka-lectura',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? ''
        const svc = url.match(/^\/__svc\/([A-Z-]+)(\/.*)$/)
        if (url === '/__eureka' || svc) {
          const responder = (status: number, cuerpo: unknown) => {
            res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
            res.end(JSON.stringify(cuerpo))
          }
          if (req.method !== 'GET')
            return responder(405, { mensaje: 'Modo lectura: solo se permiten peticiones GET' })
          try {
            if (!svc) return responder(200, await registro())
            if (!/^\/(api\/|actuator\/health$)/.test(svc[2]) || svc[2].includes('..'))
              return responder(400, {
                mensaje: 'Ruta no permitida (solo /api/... o /actuator/health)',
              })
            const manual = req.headers['x-base-url']
            if (
              typeof manual === 'string' &&
              manual &&
              !/^https:\/\/[\w.-]+(:\d+)?\/?$/.test(manual)
            )
              return responder(400, { mensaje: 'La URL base debe ser https://host (sin ruta)' })
            const destino =
              (typeof manual === 'string' && manual
                ? manual.replace(/\/$/, '')
                : await resolver(svc[1])) + svc[2]
            const r = await fetch(destino, {
              method: 'GET',
              headers: cabecerasDestino(req.headers.authorization),
              signal: AbortSignal.timeout(90_000),
            })
            console.log(
              `[lectura] GET ${destino} -> ${r.status} (token ${req.headers.authorization ? 'enviado' : 'NO enviado'})`,
            )
            res.writeHead(r.status, {
              'content-type': r.headers.get('content-type') ?? 'text/plain',
              'x-destino': destino,
              'x-token': req.headers.authorization ? 'enviado' : 'no enviado',
            })
            return res.end(await r.text())
          } catch (e) {
            return responder(502, { mensaje: (e as Error).message })
          }
        }
        const prefijo = Object.keys(PREFIJOS).find(
          (p) => url === p || url.startsWith(p + '/') || url.startsWith(p + '?'),
        )
        if (!prefijo) return next()
        const responder = (status: number, cuerpo: unknown) => {
          res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
          res.end(JSON.stringify(cuerpo))
        }
        if (req.method !== 'GET')
          return responder(405, { mensaje: 'Modo lectura: solo se permiten peticiones GET' })
        try {
          const base = await resolver(PREFIJOS[prefijo])
          const r = await fetch(base + url, {
            method: 'GET',
            headers: cabecerasDestino(req.headers.authorization),
            signal: AbortSignal.timeout(90_000),
          })
          console.log(
            `[lectura] GET ${base + url} -> ${r.status} (token ${req.headers.authorization ? 'enviado' : 'NO enviado'})`,
          )
          res.writeHead(r.status, {
            'content-type': r.headers.get('content-type') ?? 'application/json',
          })
          res.end(await r.text())
        } catch (e) {
          responder(502, { mensaje: (e as Error).message })
        }
      })
    },
  }
}
