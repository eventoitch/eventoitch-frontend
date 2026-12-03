import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { Campo } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { Button } from '@/components/ui/button'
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
      className="space-y-4"
      onSubmit={handleSubmit((d) => cambiar.mutate(d.titulo))}
    >
      <Campo etiqueta="Nuevo título" error={errors.titulo?.message} {...register('titulo')} />
      {cambiar.isError && <EstadoError error={cambiar.error} />}
      {cambiar.isSuccess && <p role="status">Título actualizado</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={cambiar.isPending}>
          Cambiar título
        </Button>
      </div>
    </form>
  )
}
