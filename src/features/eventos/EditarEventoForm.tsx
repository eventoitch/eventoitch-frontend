import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { Campo } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { boton } from '../../components/estilos'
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
        <Campo etiqueta="Ciclo" error={errors.ciclo?.message} {...register('ciclo')} />
        <Campo
          etiqueta="Id de categoría"
          inputMode="numeric"
          error={errors.categoriaId?.message}
          {...register('categoriaId')}
        />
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
