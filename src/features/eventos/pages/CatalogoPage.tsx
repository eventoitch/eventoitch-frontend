import { CalendarXIcon, SearchIcon, SearchXIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/ui/empty'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Skeleton } from '@/shared/ui/skeleton'
import { EventoCard } from '../components/evento-card'
import { armarCatalogo, filtrarCatalogo, hoyLocal, type FiltrosCatalogo } from '../lib/catalogo'
import { useEventos } from '../queries/useEventos'

const POR_PAGINA = 12
const SIN_FILTROS: FiltrosCatalogo = { texto: '', fecha: '' }

/**
 * Catalogo publico de eventos presentes y futuros, en la ruta "/". Se ve con o sin sesion; la
 * busqueda, el filtro por fecha y la paginacion se hacen en el cliente porque ms-eventos no los tiene.
 */
export function CatalogoPage() {
  const eventos = useEventos()
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [visibles, setVisibles] = useState(POR_PAGINA)

  const catalogo = useMemo(() => armarCatalogo(eventos.data ?? [], hoyLocal()), [eventos.data])
  const resultados = useMemo(() => filtrarCatalogo(catalogo, filtros), [catalogo, filtros])
  const hayFiltros = filtros.texto.trim() !== '' || filtros.fecha !== ''

  function cambiarFiltros(cambio: Partial<FiltrosCatalogo>) {
    setFiltros((actuales) => ({ ...actuales, ...cambio }))
    setVisibles(POR_PAGINA)
  }

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight text-balance">Próximos eventos</h1>
        <p className="max-w-prose text-muted-foreground">
          Consulta los eventos vigentes y elige en cuáles participar. Para inscribirte, inicia
          sesión con tu cuenta.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor="catalogo-busqueda">Buscar eventos</Label>
          <div className="relative">
            <SearchIcon
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="catalogo-busqueda"
              type="search"
              placeholder="Busca por nombre o lugar"
              className="pl-8"
              value={filtros.texto}
              onChange={(e) => cambiarFiltros({ texto: e.target.value })}
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5 sm:w-44">
          <Label htmlFor="catalogo-fecha">Fecha</Label>
          <Input
            id="catalogo-fecha"
            type="date"
            value={filtros.fecha}
            onChange={(e) => cambiarFiltros({ fecha: e.target.value })}
          />
        </div>
      </div>

      {eventos.isPending ? (
        <Cargando />
      ) : eventos.isError ? (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            {leerErrorApi(eventos.error).mensaje}
            <Button variant="outline" size="sm" onClick={() => eventos.refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      ) : resultados.length === 0 ? (
        <SinResultados hayFiltros={hayFiltros} alLimpiar={() => cambiarFiltros(SIN_FILTROS)} />
      ) : (
        <>
          <p className="-mt-4 text-sm text-muted-foreground" aria-live="polite">
            {resultados.length === 1 ? '1 evento' : `${resultados.length} eventos`}
          </p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {resultados.slice(0, visibles).map((item) => (
              <li key={item.evento.idEvento}>
                <EventoCard item={item} />
              </li>
            ))}
          </ul>
          {visibles < resultados.length && (
            <Button
              variant="outline"
              className="self-center"
              onClick={() => setVisibles((n) => n + POR_PAGINA)}
            >
              Ver más eventos
            </Button>
          )}
        </>
      )}
    </section>
  )
}

function Cargando() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-40 rounded-xl" />
      ))}
    </div>
  )
}

function SinResultados({ hayFiltros, alLimpiar }: { hayFiltros: boolean; alLimpiar: () => void }) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">{hayFiltros ? <SearchXIcon /> : <CalendarXIcon />}</EmptyMedia>
        <EmptyTitle>
          {hayFiltros
            ? 'Ningún evento coincide con tu búsqueda'
            : 'No hay eventos programados por ahora'}
        </EmptyTitle>
        <EmptyDescription>
          {hayFiltros
            ? 'Prueba con otro nombre, lugar o fecha.'
            : 'Cuando se publiquen nuevos eventos aparecerán aquí.'}
        </EmptyDescription>
      </EmptyHeader>
      {hayFiltros && (
        <EmptyContent>
          <Button variant="outline" onClick={alLimpiar}>
            Limpiar filtros
          </Button>
        </EmptyContent>
      )}
    </Empty>
  )
}
