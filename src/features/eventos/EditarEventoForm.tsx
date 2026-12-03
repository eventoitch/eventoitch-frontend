import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { Campo, CampoSeleccion } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { boton } from '../../components/estilos'
import { useCategorias } from '../categorias/api'
import { PERIODOS, anioDeFecha, cicloDe, nombrePeriodo } from './ciclos'
import { editarEvento, type Evento } from './api'
import { eventoEdicionSchema, type EventoEdicion } from './schema'
import { useMutacionEvento } from './useMutacionEvento'

export function EditarEventoForm({ evento }: { evento: Evento }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof eventoEdicionSchema>, unknown, EventoEdicion>({
    resolver: zodResolver(eventoEdicionSchema),
    defaultValues: {
      titulo: evento.titulo,
      descripcion: evento.descripcion ?? '',
      ciclo: evento.ciclo ?? '',
      categoriaId: String(evento.categoriaId),
      cupoMaximo: String(evento.cupoMaximo),
      porcentajeAsistenciaMinimo: String(evento.porcentajeAsistenciaMinimo ?? ''),
    },
  })
  const guardar = useMutacionEvento((datos: EventoEdicion) => editarEvento(evento.idEvento, datos))
  const categorias = useCategorias()
  // Año del ciclo: el que ya tiene, o el de la primera fecha del evento.
  const anio =
    evento.ciclo?.slice(0, 4) ??
    anioDeFecha(evento.agendas?.[0]?.fechaInicio) ??
    String(new Date().getFullYear())

  return (
    <form
      noValidate
      aria-label="Editar evento"
      className="space-y-3"
      onSubmit={handleSubmit((d) => guardar.mutate(d))}
    >
      <h2 className="text-lg font-semibold">Editar datos</h2>
      <Campo etiqueta="Título" error={errors.titulo?.message} {...register('titulo')} />
      <Campo
        etiqueta="Descripción"
        error={errors.descripcion?.message}
        {...register('descripcion')}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <CampoSeleccion etiqueta="Ciclo" error={errors.ciclo?.message} {...register('ciclo')}>
          {!evento.ciclo && <option value="">Sin cambio</option>}
          {PERIODOS.map((p) => (
            <option key={p.valor} value={cicloDe(anio, p.valor)}>
              {nombrePeriodo(p.valor, anio)}
            </option>
          ))}
        </CampoSeleccion>
        <CampoSeleccion
          etiqueta="Categoría"
          error={errors.categoriaId?.message}
          {...register('categoriaId')}
        >
          {categorias.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </CampoSeleccion>
        <Campo
          etiqueta="Cupo máximo"
          inputMode="numeric"
          error={errors.cupoMaximo?.message}
          {...register('cupoMaximo')}
        />
        <Campo
          etiqueta="Asistencia mínima % (vacío: sin cambio)"
          inputMode="numeric"
          error={errors.porcentajeAsistenciaMinimo?.message}
          {...register('porcentajeAsistenciaMinimo')}
        />
      </div>
      {guardar.isError && <EstadoError error={guardar.error} />}
      {guardar.isSuccess && <p role="status">Cambios guardados</p>}
      <button type="submit" className={boton} disabled={guardar.isPending}>
        Guardar cambios
      </button>
    </form>
  )
}
