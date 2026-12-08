import { SendIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { useEventos } from '@/features/eventos'
import { useInscripcionesDeEvento } from '@/features/inscripciones'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { Spinner } from '@/shared/ui/spinner'
import { Textarea } from '@/shared/ui/textarea'
import { useEnviarAvisos } from '../queries/useNotificaciones'

/** El personal escribe un aviso y lo reciben los inscritos del evento. */
export function EnviarAviso() {
  const [eventoId, setEventoId] = useState(0)
  const [titulo, setTitulo] = useState('')
  const [mensaje, setMensaje] = useState('')
  const eventos = useEventos()
  const inscripciones = useInscripcionesDeEvento(eventoId || undefined)
  const enviar = useEnviarAvisos()
  const usuarios = [
    ...new Set(
      inscripciones.data?.filter((i) => i.estado === 'INSCRITO').map((i) => i.estudianteId),
    ),
  ]

  function alEnviar(e: FormEvent) {
    e.preventDefault()
    enviar.mutate(
      { usuarios, titulo: titulo.trim(), mensaje: mensaje.trim() },
      {
        onSuccess: ({ enviados, fallidos }) => {
          toast.success(
            `Aviso enviado a ${enviados}${fallidos ? `; ${fallidos} no se pudieron enviar` : ''}`,
          )
          setTitulo('')
          setMensaje('')
        },
        onError: () => toast.error('No se pudo enviar el aviso'),
      },
    )
  }

  return (
    <form onSubmit={alEnviar} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <h2 className="text-lg font-semibold">Enviar aviso</h2>
      <NativeSelect
        aria-label="Evento"
        value={eventoId}
        onChange={(e) => setEventoId(Number(e.target.value))}
      >
        <NativeSelectOption value={0}>Elige un evento</NativeSelectOption>
        {eventos.data?.map((evento) => (
          <NativeSelectOption key={evento.idEvento} value={evento.idEvento}>
            {evento.titulo}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <Input
        aria-label="Título"
        placeholder="Título"
        maxLength={150}
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
      />
      <Textarea
        aria-label="Mensaje"
        placeholder="Mensaje para los inscritos"
        rows={4}
        value={mensaje}
        onChange={(e) => setMensaje(e.target.value)}
      />
      {eventoId > 0 && inscripciones.data && (
        <p className="text-sm text-muted-foreground">
          {usuarios.length
            ? `Lo recibirán los inscritos: ${usuarios.length}.`
            : 'No hay inscritos.'}
        </p>
      )}
      <Button
        type="submit"
        disabled={!usuarios.length || !titulo.trim() || !mensaje.trim() || enviar.isPending}
      >
        {enviar.isPending ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <SendIcon data-icon="inline-start" />
        )}
        Enviar
      </Button>
    </form>
  )
}
