import { ConsultaPorId } from '../../components/ConsultaPorId'
import { CampoSeleccion } from '../../components/Campo'
import { useListaEventos } from './useListaEventos'

/**
 * Elegir un evento por su nombre en lugar de escribir su id. Si la lista de Eventos no responde,
 * queda el campo por id para no bloquear la consulta.
 */
export function SelectorEvento({
  valor,
  onElegir,
  opcionVacia,
  etiquetaId,
}: {
  valor: number | undefined
  onElegir: (id: number | undefined) => void
  opcionVacia: string
  etiquetaId: string
}) {
  const eventos = useListaEventos()

  if (eventos.isError) {
    return <ConsultaPorId etiqueta={etiquetaId} valor={valor} onConsultar={onElegir} />
  }
  if (eventos.isPending) {
    return (
      <CampoSeleccion etiqueta="Evento" disabled>
        <option>Cargando eventos…</option>
      </CampoSeleccion>
    )
  }
  return (
    <CampoSeleccion
      etiqueta="Evento"
      value={valor ?? ''}
      onChange={(e) => onElegir(Number(e.target.value) || undefined)}
    >
      <option value="">{opcionVacia}</option>
      {valor && !eventos.data.some((e) => e.idEvento === valor) && (
        <option value={valor}>Evento #{valor}</option>
      )}
      {eventos.data.map((e) => (
        <option key={e.idEvento} value={e.idEvento}>
          {e.titulo}
        </option>
      ))}
    </CampoSeleccion>
  )
}
