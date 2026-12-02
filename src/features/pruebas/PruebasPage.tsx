import { useQuery } from '@tanstack/react-query'
import { Copy, Play } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { tokenStore } from '../../auth/tokenStore'
import { CATALOGO, parametrosDeRuta, type Consulta, type ServicioPrueba } from './catalogo'

interface Registro {
  nombre: string
  instancias: { id: string; estado: string; base: string }[]
}
interface Respuesta {
  estado: string
  ok: boolean
  texto: string
  ms: number
  destino: string | null
  token?: string | null
}

async function leerRegistro(): Promise<Registro[]> {
  const r = await fetch('/__eureka')
  const datos = await r.json()
  if (!r.ok) throw new Error(datos.mensaje ?? `Error ${r.status}`)
  return datos
}

export function PruebasPage() {
  const [servicio, setServicio] = useState<ServicioPrueba>(CATALOGO[0])
  const [consulta, setConsulta] = useState<Consulta>(CATALOGO[0].consultas[0])
  const [valores, setValores] = useState<Record<string, string>>({})
  const [usados, setUsados] = useState<Record<string, boolean>>({})
  const [resp, setResp] = useState<Respuesta | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [bases, setBases] = useState<Record<string, string>>({})
  const registro = useQuery({ queryKey: ['eureka'], queryFn: leerRegistro, retry: false })

  const enRuta = parametrosDeRuta(consulta.ruta)
  const valor = (k: string, ejemplo = '1') => valores[k] ?? ejemplo
  const ruta = consulta.ruta.replace(/\{(\w+)\}/g, (_, k: string) => encodeURIComponent(valor(k)))
  const query = new URLSearchParams(
    (consulta.query ?? [])
      .filter((q) => q.obligatorio || usados[q.nombre])
      .map((q) => [q.nombre, valor(q.nombre, q.ejemplo)]),
  ).toString()
  const url = `/__svc/${servicio.clave}${ruta}${query ? `?${query}` : ''}`

  const elegirServicio = (s: ServicioPrueba) => {
    setServicio(s)
    elegir(s.consultas[0])
  }
  const elegir = (c: Consulta) => {
    setConsulta(c)
    setUsados({})
    setResp(null)
  }

  async function enviar() {
    setEnviando(true)
    const t0 = performance.now()
    try {
      const token = tokenStore.get()
      const r = await fetch(url, {
        method: 'GET',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(bases[servicio.id]?.trim() ? { 'X-Base-Url': bases[servicio.id].trim() } : {}),
        },
      })
      let texto = await r.text()
      try {
        texto = JSON.stringify(JSON.parse(texto), null, 2)
      } catch {
        /* no era JSON: se deja tal cual */
      }
      setResp({
        estado: `${r.status} ${r.statusText}`.trim(),
        ok: r.ok,
        texto: texto || '(sin contenido)',
        ms: Math.round(performance.now() - t0),
        destino: r.headers.get('x-destino'),
        token: r.headers.get('x-token'),
      })
    } catch (e) {
      setResp({
        estado: 'Error de red',
        ok: false,
        texto: (e as Error).message,
        ms: 0,
        destino: null,
      })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Pruebas de API</h1>
        <p className="text-sm text-muted-foreground">
          Consultas GET a producción, resueltas con Eureka. Nada se escribe.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Registro de Eureka
            <Button size="sm" variant="outline" onClick={() => void registro.refetch()}>
              Actualizar
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          {registro.isFetching && <p className="text-muted-foreground">Consultando Eureka…</p>}
          {registro.isError && <p className="text-destructive">{registro.error.message}</p>}
          {registro.data?.length === 0 && <p>Eureka no tiene servicios registrados.</p>}
          <ul className="space-y-1">
            {registro.data?.flatMap((a) =>
              a.instancias.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center gap-2">
                  <Badge variant={i.estado === 'UP' ? 'default' : 'destructive'}>{i.estado}</Badge>
                  <span className="font-medium">{a.nombre}</span>
                  <span className="font-mono text-xs text-muted-foreground">{i.base}</span>
                </li>
              )),
            )}
          </ul>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        {CATALOGO.map((s) => (
          <Button
            key={s.id}
            variant={s.id === servicio.id ? 'default' : 'outline'}
            onClick={() => elegirServicio(s)}
          >
            {s.nombre}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card className="lg:self-start">
          <CardHeader>
            <CardTitle>
              {servicio.nombre} <Badge variant="secondary">{servicio.consultas.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            {servicio.consultas.map((c) => (
              <button
                key={c.ruta}
                onClick={() => elegir(c)}
                className={cn(
                  'flex items-start gap-2 rounded-md p-2 text-left text-xs hover:bg-muted',
                  c === consulta && 'bg-accent',
                )}
              >
                <span className="w-10 shrink-0 rounded bg-green-600 px-1 py-0.5 text-center text-[10px] font-bold text-white">
                  GET
                </span>
                <span className="min-w-0 flex-1">
                  {c.titulo}
                  <span className="block break-all font-mono text-[11px] text-muted-foreground">
                    {c.ruta}
                  </span>
                </span>
              </button>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{consulta.titulo}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {enRuta.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {enRuta.map((k) => (
                    <div key={k} className="w-40">
                      <Label className="mb-1 text-xs">{k}</Label>
                      <Input
                        value={valor(k)}
                        onChange={(e) => setValores({ ...valores, [k]: e.target.value })}
                      />
                    </div>
                  ))}
                </div>
              )}
              {consulta.query && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {consulta.query.map((q) => (
                    <div key={q.nombre} className="flex items-end gap-2">
                      <input
                        type="checkbox"
                        aria-label={`Incluir ${q.nombre}`}
                        className="mb-2.5 size-4"
                        checked={q.obligatorio || !!usados[q.nombre]}
                        disabled={q.obligatorio}
                        onChange={(e) => setUsados({ ...usados, [q.nombre]: e.target.checked })}
                      />
                      <div className="flex-1">
                        <Label className="mb-1 text-xs">
                          {q.nombre}
                          {q.obligatorio && ' *'}
                        </Label>
                        <Input
                          value={valor(q.nombre, q.ejemplo)}
                          onChange={(e) => {
                            setValores({ ...valores, [q.nombre]: e.target.value })
                            setUsados({ ...usados, [q.nombre]: true })
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div>
                <Label className="mb-1 text-xs">
                  URL base de {servicio.nombre} (vacío = la que diga Eureka)
                </Label>
                <Input
                  className="font-mono"
                  placeholder="https://eventoitch-ms-eventos.onrender.com"
                  value={bases[servicio.id] ?? ''}
                  onChange={(e) => setBases({ ...bases, [servicio.id]: e.target.value })}
                />
              </div>
              <p className="break-all rounded-md bg-muted px-2 py-1.5 font-mono text-xs">
                GET {ruta}
                {query && `?${query}`}
              </p>
              <div className="flex items-center gap-2">
                <Button onClick={() => void enviar()} disabled={enviando}>
                  <Play className="size-4" aria-hidden />
                  {enviando ? 'Enviando…' : 'Enviar'}
                </Button>
                {resp && (
                  <span className="ml-auto flex items-center gap-2 text-sm">
                    <Badge variant={resp.ok ? 'default' : 'destructive'}>{resp.estado}</Badge>
                    <span className="text-xs text-muted-foreground">{resp.ms} ms</span>
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Respuesta
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!resp}
                  onClick={() => resp && void navigator.clipboard.writeText(resp.texto)}
                >
                  <Copy className="size-4" aria-hidden />
                  Copiar
                </Button>
              </CardTitle>
              {resp?.destino && (
                <p className="break-all font-mono text-xs text-muted-foreground">
                  {resp.destino} · token {resp.token}
                </p>
              )}
            </CardHeader>
            <CardContent>
              <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap break-words rounded-md bg-slate-950 p-3 text-xs text-slate-200">
                {resp ? resp.texto : 'Aún no hay respuesta. Elige una consulta y pulsa Enviar.'}
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
