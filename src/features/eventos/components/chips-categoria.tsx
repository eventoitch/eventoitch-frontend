import { useCategorias } from '../queries/useGestionEventos'

/** Filtro por categoria con el color de cada una; 0 es "todas". */
export function ChipsCategoria({
  valor,
  alCambiar,
}: {
  valor: number
  alCambiar: (id: number) => void
}) {
  const { data } = useCategorias()
  if (!data?.length) return null
  const opciones = [{ id: 0, nombre: 'Todas', colorIdentificador: null }, ...data]
  return (
    <div
      role="group"
      aria-label="Filtrar por categoría"
      className="flex gap-2 overflow-x-auto pb-1"
    >
      {opciones.map((categoria) => (
        <button
          key={categoria.id}
          type="button"
          aria-pressed={valor === categoria.id}
          onClick={() => alCambiar(categoria.id)}
          className="flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border bg-card px-4 text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          {categoria.colorIdentificador && (
            <span
              aria-hidden
              className="size-2.5 rounded-full ring-1 ring-white/70"
              style={{ backgroundColor: categoria.colorIdentificador }}
            />
          )}
          {categoria.nombre}
        </button>
      ))}
    </div>
  )
}
