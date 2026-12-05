import { SearchIcon } from 'lucide-react'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/shared/ui/input-group'
import { Label } from '@/shared/ui/label'
import { Switch } from '@/shared/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group'
import type { FiltrosCatalogo, Periodo } from '../lib/catalogo'
import { SelectorFecha } from './selector-fecha'

const PERIODOS: { valor: Periodo; etiqueta: string }[] = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'hoy', etiqueta: 'Hoy' },
  { valor: 'semana', etiqueta: '7 días' },
  { valor: 'mes', etiqueta: 'Este mes' },
]

interface BarraFiltrosProps {
  filtros: FiltrosCatalogo
  alCambiar: (cambio: Partial<FiltrosCatalogo>) => void
}

/**
 * Filtros del catalogo en una barra fija: busqueda, atajos de periodo (ToggleGroup), fecha exacta
 * (Date Picker) y "solo al aire libre" (Switch). Elegir una fecha quita el periodo y viceversa.
 */
export function BarraFiltros({ filtros, alCambiar }: BarraFiltrosProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <InputGroup className="lg:max-w-sm">
        <InputGroupAddon>
          <SearchIcon aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label="Buscar eventos"
          placeholder="Busca por nombre o lugar"
          value={filtros.texto}
          onChange={(e) => alCambiar({ texto: e.target.value })}
        />
      </InputGroup>
      <div className="flex flex-wrap items-center gap-3">
        <ToggleGroup
          type="single"
          variant="outline"
          aria-label="Periodo"
          value={filtros.fecha ? '' : filtros.periodo}
          onValueChange={(valor) => valor && alCambiar({ periodo: valor as Periodo, fecha: '' })}
        >
          {PERIODOS.map(({ valor, etiqueta }) => (
            <ToggleGroupItem key={valor} value={valor} className="px-3">
              {etiqueta}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <SelectorFecha
          valor={filtros.fecha}
          alCambiar={(fecha) => alCambiar({ fecha, periodo: 'todos' })}
        />
        <div className="flex items-center gap-2">
          <Switch
            id="solo-aire-libre"
            checked={filtros.soloAireLibre}
            onCheckedChange={(soloAireLibre) => alCambiar({ soloAireLibre })}
          />
          <Label htmlFor="solo-aire-libre">Solo al aire libre</Label>
        </div>
      </div>
    </div>
  )
}
