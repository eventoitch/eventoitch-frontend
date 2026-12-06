import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import type { z } from 'zod'
import { CampoTexto } from '@/shared/components/campo-texto'
import { EtiquetaCampo } from '@/shared/components/etiqueta-campo'
import { FormularioDialog } from '@/shared/components/formulario-dialog'
import { NOTA_OBLIGATORIOS } from '@/shared/lib/formularios'
import { Field, FieldDescription, FieldError } from '@/shared/ui/field'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { modificable } from '../lib/estados'
import { useEventos } from '../queries/useEventos'
import { useAgregarProgramacion, useDecidirEvento } from '../queries/useGestionEventos'
import { programacionSchema, reprogramacionSchema, ubicacionSchema } from '../schemas/eventoSchema'
import type { Agenda, Evento } from '../types/evento'
import { CampoEspacio, CamposHorario } from './campos-programacion'

export interface ValoresProgramacion {
  espacioId: string
  fechaInicio: string
  fechaFin: string
  horaInicio: string
  horaFin: string
}

interface ProgramacionDialogProps {
  /** Sin evento, se elige de la lista de eventos abiertos. */
  evento?: Evento
  alCerrar: () => void
  /** Contenido extra segun lo capturado, por ejemplo la consulta de disponibilidad. */
  ayuda?: (valores: ValoresProgramacion) => ReactNode
}

/** Agrega una programacion por ms-eventos, que valida cupo, lugar y estado antes de reservar. */
export function ProgramacionDialog({ evento, alCerrar, ayuda }: ProgramacionDialogProps) {
  const eventos = useEventos()
  const [elegido, setElegido] = useState(String(evento?.idEvento ?? ''))
  const [faltaEvento, setFaltaEvento] = useState(false)
  const agregar = useAgregarProgramacion()
  const form = useForm<
    z.input<typeof programacionSchema>,
    unknown,
    z.output<typeof programacionSchema>
  >({
    resolver: zodResolver(programacionSchema),
    defaultValues: { espacioId: '', fechaInicio: '', fechaFin: '', horaInicio: '', horaFin: '' },
  })
  const valores = useWatch({ control: form.control }) as ValoresProgramacion

  const guardar = form.handleSubmit((datos) => {
    if (!elegido) return
    agregar.mutate(
      { id: Number(elegido), datos },
      {
        onSuccess: () => {
          toast.success('Se agregó la programación')
          alCerrar()
        },
      },
    )
  })

  return (
    <FormularioDialog
      titulo="Nueva programación"
      descripcion={evento ? evento.titulo : 'Reserva fecha y lugar para un evento.'}
      boton="Reservar"
      enviando={agregar.isPending}
      error={agregar.error}
      alEnviar={(e) => {
        setFaltaEvento(!elegido)
        void guardar(e)
      }}
      alCerrar={alCerrar}
    >
      {!evento && (
        <Field data-invalid={faltaEvento && !elegido}>
          <EtiquetaCampo htmlFor="programacion-evento" obligatorio>
            Evento
          </EtiquetaCampo>
          <NativeSelect
            id="programacion-evento"
            className="w-full"
            value={elegido}
            onChange={(e) => setElegido(e.target.value)}
          >
            <NativeSelectOption value="">Elige un evento</NativeSelectOption>
            {eventos.data?.filter(modificable).map((e) => (
              <NativeSelectOption key={e.idEvento} value={String(e.idEvento)}>
                {e.titulo}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          {faltaEvento && !elegido && <FieldError>Elige un evento.</FieldError>}
        </Field>
      )}
      <CampoEspacio control={form.control} />
      <CamposHorario control={form.control} />
      {ayuda?.(valores)}
      <FieldDescription>{NOTA_OBLIGATORIOS}</FieldDescription>
    </FormularioDialog>
  )
}

interface CambioProps {
  idEvento: number
  agenda: Agenda
  alCerrar: () => void
}

export function ReprogramarDialog({ idEvento, agenda, alCerrar }: CambioProps) {
  const decidir = useDecidirEvento()
  const form = useForm<
    z.input<typeof reprogramacionSchema>,
    unknown,
    z.output<typeof reprogramacionSchema>
  >({
    resolver: zodResolver(reprogramacionSchema),
    defaultValues: {
      fechaInicio: agenda.fechaInicio,
      fechaFin: agenda.fechaFin ?? '',
      horaInicio: agenda.horaInicio.slice(0, 5),
      horaFin: agenda.horaFin.slice(0, 5),
      motivo: '',
    },
  })

  const enviar = form.handleSubmit((d) =>
    decidir.mutate(
      {
        id: idEvento,
        datos: {
          accion: 'REPROGRAMAR',
          agendaId: agenda.idAgenda,
          nuevaFechaInicio: d.fechaInicio,
          nuevaFechaFin: d.fechaFin,
          nuevaHoraInicio: d.horaInicio,
          nuevaHoraFin: d.horaFin,
          motivo: d.motivo || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success('Se reprogramó el evento')
          alCerrar()
        },
      },
    ),
  )

  return (
    <FormularioDialog
      titulo="Reprogramar"
      descripcion="Cambia la fecha u horario. Se avisa a los inscritos."
      boton="Reprogramar"
      enviando={decidir.isPending}
      error={decidir.error}
      alEnviar={enviar}
      alCerrar={alCerrar}
    >
      <CamposHorario control={form.control} />
      <CampoTexto control={form.control} name="motivo" etiqueta="Motivo (opcional)" opcional />
    </FormularioDialog>
  )
}

export function CambiarLugarDialog({ idEvento, agenda, alCerrar }: CambioProps) {
  const decidir = useDecidirEvento()
  const form = useForm<z.input<typeof ubicacionSchema>, unknown, z.output<typeof ubicacionSchema>>({
    resolver: zodResolver(ubicacionSchema),
    defaultValues: { espacioId: '', motivo: '' },
  })

  const enviar = form.handleSubmit((d) =>
    decidir.mutate(
      {
        id: idEvento,
        datos: {
          accion: 'CAMBIAR_UBICACION',
          agendaId: agenda.idAgenda,
          nuevoEspacioId: d.espacioId,
          motivo: d.motivo || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success('Se cambió el lugar')
          alCerrar()
        },
      },
    ),
  )

  return (
    <FormularioDialog
      titulo="Cambiar lugar"
      descripcion={`Lugar actual: ${agenda.nombreEspacio ?? 'sin nombre'}. Se avisa a los inscritos.`}
      boton="Cambiar lugar"
      enviando={decidir.isPending}
      error={decidir.error}
      alEnviar={enviar}
      alCerrar={alCerrar}
    >
      <CampoEspacio control={form.control} />
      <CampoTexto control={form.control} name="motivo" etiqueta="Motivo (opcional)" opcional />
    </FormularioDialog>
  )
}
