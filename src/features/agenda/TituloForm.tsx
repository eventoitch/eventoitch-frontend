import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { Campo } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { boton } from '../../components/estilos'
import { cambiarTitulo } from './api'
import { tituloSchema } from './schema'
import { useMutacionAgenda } from './useMutacionAgenda'

export function TituloForm({ eventoId }: { eventoId: number }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof tituloSchema>>({
    resolver: zodResolver(tituloSchema),
    defaultValues: { titulo: '' },
  })
  const cambiar = useMutacionAgenda((titulo: string) => cambiarTitulo(eventoId, titulo))

  return (
    <form
      noValidate
      aria-label="Cambiar título"
      className="space-y-3"
      onSubmit={handleSubmit((d) => cambiar.mutate(d.titulo))}
    >
      <h2 className="text-lg font-semibold">Cambiar título en la agenda</h2>
      <p className="text-sm text-muted-foreground">
        Solo cambia la copia que guarda Agenda; el título del evento se edita en Eventos.
      </p>
      <Campo etiqueta="Nuevo título" error={errors.titulo?.message} {...register('titulo')} />
      {cambiar.isError && <EstadoError error={cambiar.error} />}
      {cambiar.isSuccess && <p role="status">Título actualizado</p>}
      <button type="submit" className={boton} disabled={cambiar.isPending}>
        Cambiar título
      </button>
    </form>
  )
}
