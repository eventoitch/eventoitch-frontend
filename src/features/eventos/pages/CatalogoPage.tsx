import { EsqueletoTarjetas } from '@/shared/components/esqueletos'
import { CalendarXIcon, SearchXIcon } from 'lucide-react'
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
import { Skeleton } from '@/shared/ui/skeleton'
import { BarraFiltros } from '../components/barra-filtros'
import { ChipsCategoria } from '../components/chips-categoria'
import { EventoCard } from '../components/evento-card'
import { Portada } from '../components/portada'
import {
  agruparPorMes,
  armarCatalogo,
  filtrarCatalogo,
  hayFiltros,
  hoyLocal,
  SIN_FILTROS,
  type FiltrosCatalogo,
} from '../lib/catalogo'
import { useEventos } from '../queries/useEventos'

const POR_PAGINA = 12

/**
 * Catalogo publico en "/": portada con el proximo evento, barra de filtros fija y los eventos
 * agrupados por mes. Se ve con o sin sesion; busqueda, filtros y paginacion se hacen en el cliente
 * porque ms-eventos no los tiene.
 */
export function CatalogoPage() {
  const eventos = useEventos()
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [visibles, setVisibles] = useState(POR_PAGINA)
  const hoy = hoyLocal()

  const catalogo = useMemo(() => armarCatalogo(eventos.data ?? [], hoy), [eventos.data, hoy])
  const resultados = useMemo(
    () => filtrarCatalogo(catalogo, filtros, hoy),
    [catalogo, filtros, hoy],
  )
  const estaSemana = useMemo(
    () => filtrarCatalogo(catalogo, { ...SIN_FILTROS, periodo: 'semana' }, hoy).length,
    [catalogo, hoy],
  )
  const grupos = agruparPorMes(resultados.slice(0, visibles), hoy)

  function cambiarFiltros(cambio: Partial<FiltrosCatalogo>) {
    setFiltros((actuales) => ({ ...actuales, ...cambio }))
    setVisibles(POR_PAGINA)
  }
  const limpiar = () => cambiarFiltros(SIN_FILTROS)

  return (
    <div className="flex flex-col gap-6 pb-16 duration-500 animate-in fade-in-0 slide-in-from-bottom-2">
      <div className="mx-auto w-full max-w-5xl px-4 pt-6 sm:px-6 in-data-[slot=sidebar-inset]:max-w-[112rem] in-data-[slot=sidebar-inset]:px-0 sm:in-data-[slot=sidebar-inset]:px-0 in-data-[slot=sidebar-inset]:pt-2">
        {eventos.isPending ? (
          <Skeleton className="h-80 rounded-xl" />
        ) : (
          <Portada
            destacado={catalogo.find((item) => item.proxima)}
            vigentes={catalogo.length}
            estaSemana={estaSemana}
            hoy={hoy}
          />
        )}
      </div>

      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 in-data-[slot=sidebar-inset]:max-w-[112rem] in-data-[slot=sidebar-inset]:px-0 sm:in-data-[slot=sidebar-inset]:px-0">
        <div className="rounded-xl border bg-card p-4">
          <div className="flex flex-col gap-3">
            <BarraFiltros filtros={filtros} alCambiar={cambiarFiltros} />
            <ChipsCategoria
              valor={filtros.categoria}
              alCambiar={(categoria) => cambiarFiltros({ categoria })}
            />
          </div>
        </div>
      </div>

      <section
        aria-label="Eventos"
        className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 sm:px-6 in-data-[slot=sidebar-inset]:max-w-[112rem] in-data-[slot=sidebar-inset]:px-0 sm:in-data-[slot=sidebar-inset]:px-0"
      >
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
          <SinResultados conFiltros={hayFiltros(filtros)} alLimpiar={limpiar} />
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {resultados.length === 1 ? '1 evento' : `${resultados.length} eventos`}
              </p>
              {hayFiltros(filtros) && (
                <Button variant="ghost" size="sm" onClick={limpiar}>
                  Limpiar filtros
                </Button>
              )}
            </div>
            {grupos.map((grupo) => (
              <section
                key={grupo.clave}
                aria-labelledby={`mes-${grupo.clave}`}
                className="flex flex-col gap-4"
              >
                <h2
                  id={`mes-${grupo.clave}`}
                  className="text-lg font-semibold tracking-tight first-letter:uppercase"
                >
                  {grupo.titulo}
                </h2>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 min-[1800px]:grid-cols-5">
                  {grupo.items.map((item, i) => (
                    <li
                      key={item.evento.idEvento}
                      className="fill-mode-both duration-500 animate-in fade-in-0 slide-in-from-bottom-4"
                      style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
                    >
                      <EventoCard item={item} hoy={hoy} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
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
    </div>
  )
}

function Cargando() {
  return <EsqueletoTarjetas />
}

function SinResultados({ conFiltros, alLimpiar }: { conFiltros: boolean; alLimpiar: () => void }) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">{conFiltros ? <SearchXIcon /> : <CalendarXIcon />}</EmptyMedia>
        <EmptyTitle>
          {conFiltros
            ? 'Ningún evento coincide con tu búsqueda'
            : 'No hay eventos programados por ahora'}
        </EmptyTitle>
        <EmptyDescription>
          {conFiltros
            ? 'Prueba con otro nombre, lugar o fecha.'
            : 'Cuando se publiquen nuevos eventos aparecerán aquí.'}
        </EmptyDescription>
      </EmptyHeader>
      {conFiltros && (
        <EmptyContent>
          <Button variant="outline" onClick={alLimpiar}>
            Limpiar filtros
          </Button>
        </EmptyContent>
      )}
    </Empty>
  )
}
