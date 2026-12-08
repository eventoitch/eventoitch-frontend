import { DoorOpenIcon, MapPinIcon, PencilIcon, PlusIcon, SunIcon, UsersIcon } from 'lucide-react'
import { useState } from 'react'
import { EsqueletoTarjetas } from '@/shared/components/esqueletos'
import { EstadoBadge } from '@/shared/components/estado-badge'
import { EstadoError } from '@/shared/components/estado-error'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty'
import { Input } from '@/shared/ui/input'
import type { Espacio } from '../api/espaciosApi'
import { EspacioDialog } from '../components/espacio-dialog'
import { useEspacios } from '../queries/useEspacios'

/** Catalogo de lugares de ms-espacios, con busqueda. */
export function LugaresPage() {
  const espacios = useEspacios()
  const [texto, setTexto] = useState('')
  // null: cerrado; 'nuevo': alta; un lugar: su edicion.
  const [abierto, setAbierto] = useState<Espacio | 'nuevo' | null>(null)

  if (espacios.isError) {
    return <EstadoError error={espacios.error} alReintentar={() => espacios.refetch()} />
  }
  if (!espacios.data) return <EsqueletoTarjetas />

  const buscado = texto.trim().toLocaleLowerCase('es')
  const visibles = espacios.data.filter((e) =>
    `${e.nombre} ${e.tipo} ${e.ubicacionFisica}`.toLocaleLowerCase('es').includes(buscado),
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
        <Input
          type="search"
          aria-label="Buscar lugar"
          placeholder="Buscar por nombre, tipo o ubicación"
          className="sm:max-w-sm"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <Button onClick={() => setAbierto('nuevo')}>
          <PlusIcon data-icon="inline-start" />
          Nuevo lugar
        </Button>
      </div>
      {abierto && (
        <EspacioDialog
          espacios={espacios.data}
          espacio={abierto === 'nuevo' ? undefined : abierto}
          alCerrar={() => setAbierto(null)}
        />
      )}
      {visibles.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <DoorOpenIcon />
            </EmptyMedia>
            <EmptyTitle>No hay lugares</EmptyTitle>
            <EmptyDescription>Prueba con otra búsqueda.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 min-[1800px]:grid-cols-5">
          {visibles.map((e) => (
            <li key={e.id}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>{e.nombre}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3 text-sm text-muted-foreground">
                  <div className="flex flex-wrap gap-2">
                    <EstadoBadge tono={e.permiteReservas === false ? 'riesgo' : 'bien'}>
                      {e.estado ?? 'Sin estado'}
                    </EstadoBadge>
                    {e.tipo && <Badge variant="outline">{e.tipo}</Badge>}
                    {e.esAlAireLibre && (
                      <Badge variant="outline">
                        <SunIcon aria-hidden />
                        Al aire libre
                      </Badge>
                    )}
                  </div>
                  {e.ubicacionFisica && (
                    <p className="flex items-center gap-1.5">
                      <MapPinIcon className="size-4" aria-hidden />
                      {e.ubicacionFisica}
                    </p>
                  )}
                  {e.capacidad != null && (
                    <p className="flex items-center gap-1.5">
                      <UsersIcon className="size-4" aria-hidden />
                      {e.capacidad} personas
                    </p>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-fit"
                    aria-label={`Editar ${e.nombre}`}
                    onClick={() => setAbierto(e)}
                  >
                    <PencilIcon data-icon="inline-start" />
                    Editar
                  </Button>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
