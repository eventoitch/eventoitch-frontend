import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { Campo, CampoSeleccion } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { Button } from '@/components/ui/button'
import { CamposProgramacion } from '../eventos/CamposProgramacion'
import { useListaEventos } from '../eventos/useListaEventos'
import { PROGRAMACION_VACIA } from '../eventos/valoresIniciales'
import { reservar } from './api'
import { reservaSchema, type Reserva } from './schema'
import { useMutacionAgenda } from './useMutacionAgenda'

export function ReservaForm({
  eventoId,
  onReservado,
}: {
  eventoId?: number
  onReservado: () => void
}) {
  const eventos = useListaEventos()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof reservaSchema>, unknown, Reserva>({
    resolver: zodResolver(reservaSchema),
    defaultValues: {
      ...PROGRAMACION_VACIA,
      eventoId: String(eventoId ?? ''),
      tituloEvento: '',
    },
  })
  const crear = useMutacionAgenda(reservar)

  // Al elegir de la lista, el titulo que guarda Agenda sale del evento: no se vuelve a pedir.
  const enviar = handleSubmit((d) => {
    const elegido = eventos.data?.find((e) => e.idEvento === d.eventoId)
    crear.mutate(elegido ? { ...d, tituloEvento: elegido.titulo } : d, { onSuccess: onReservado })
  })

  return (
    <form noValidate aria-label="Reservar espacio" className="space-y-4" onSubmit={enviar}>
      {eventos.isPending ? (
        <CampoSeleccion etiqueta="Evento" disabled>
          <option>Cargando eventos…</option>
        </CampoSeleccion>
      ) : eventos.isSuccess ? (
        <CampoSeleccion
          etiqueta="Evento"
          error={errors.eventoId?.message}
          {...register('eventoId')}
        >
          <option value="">Elige un evento</option>
          {eventos.data.map((e) => (
            <option key={e.idEvento} value={e.idEvento}>
              {e.titulo}
            </option>
          ))}
        </CampoSeleccion>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo
            etiqueta="Id del evento"
            inputMode="numeric"
            error={errors.eventoId?.message}
            {...register('eventoId')}
          />
          <Campo
            etiqueta="Título del evento (opcional)"
            error={errors.tituloEvento?.message}
            {...register('tituloEvento')}
          />
        </div>
      )}
      <CamposProgramacion register={register} errores={errors} />
      {crear.isError && <EstadoError error={crear.error} />}
      <div className="flex justify-end">
        <Button type="submit" disabled={crear.isPending}>
          {crear.isPending ? 'Reservando…' : 'Reservar'}
        </Button>
      </div>
    </form>
  )
}
