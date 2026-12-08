import { CalendarDaysIcon, TicketIcon } from 'lucide-react'
import { SeccionFormulario } from '@/shared/components/seccion-formulario'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, type Control, type FieldValues } from 'react-hook-form'
import { toast } from 'sonner'
import type { z } from 'zod'
import { useSesion } from '@/features/auth'
import { CampoTexto } from '@/shared/components/campo-texto'
import { EtiquetaCampo } from '@/shared/components/etiqueta-campo'
import { FormularioDialog } from '@/shared/components/formulario-dialog'
import { marcarErroresDeCampo, NOTA_OBLIGATORIOS } from '@/shared/lib/formularios'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/shared/ui/field'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { Switch } from '@/shared/ui/switch'
import { Textarea } from '@/shared/ui/textarea'
import { useCategorias, useCrearEvento, useEditarEvento } from '../queries/useGestionEventos'
import {
  eventoEdicionSchema,
  eventoNuevoSchema,
  type EventoEdicion,
  type EventoNuevo,
} from '../schemas/eventoSchema'
import type { Evento } from '../types/evento'
import { CampoEspacio, CamposHorario } from './campos-programacion'

const SERVIDOR = ['titulo', 'descripcion', 'categoriaId', 'cupoMaximo'] as const

export function EventoNuevoDialog({ alCerrar }: { alCerrar: () => void }) {
  const esAdmin = useSesion()?.rol === 'ADMINISTRADOR'
  const crear = useCrearEvento()
  const form = useForm<z.input<typeof eventoNuevoSchema>, unknown, EventoNuevo>({
    resolver: zodResolver(eventoNuevoSchema),
    defaultValues: {
      titulo: '',
      descripcion: '',
      categoriaId: '',
      cupoMaximo: '',
      porcentajeAsistenciaMinimo: '',
      esAlAireLibre: false,
      organizadorId: '',
      espacioId: '',
      fechaInicio: '',
      fechaFin: '',
      horaInicio: '',
      horaFin: '',
    },
  })

  const enviar = form.handleSubmit((datos) =>
    crear.mutate(datos, {
      onSuccess: () => {
        toast.success(`Se creó "${datos.titulo}"`)
        alCerrar()
      },
      onError: (e) => marcarErroresDeCampo(leerErrorApi(e).campos, form.setError, SERVIDOR),
    }),
  )

  return (
    <FormularioDialog
      titulo="Nuevo evento"
      descripcion="Datos del evento y su primera programación."
      boton="Crear evento"
      enviando={crear.isPending}
      error={crear.error}
      alEnviar={enviar}
      alCerrar={alCerrar}
    >
      <SeccionFormulario titulo="Datos del evento" icono={TicketIcon}>
        <CamposDatos control={form.control} />
        <Controller
          name="esAlAireLibre"
          control={form.control}
          render={({ field }) => (
            <Field orientation="horizontal">
              <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} />
              <FieldLabel htmlFor={field.name}>Es al aire libre</FieldLabel>
            </Field>
          )}
        />
        {esAdmin && (
          <CampoTexto
            control={form.control}
            name="organizadorId"
            etiqueta="Id del organizador (opcional)"
            inputMode="numeric"
            ayuda="Vacío: el evento queda a tu nombre."
            opcional
          />
        )}
      </SeccionFormulario>
      <SeccionFormulario titulo="Fecha y lugar" icono={CalendarDaysIcon}>
        <CampoEspacio control={form.control} />
        <CamposHorario control={form.control} />
      </SeccionFormulario>
      <FieldDescription>{NOTA_OBLIGATORIOS}</FieldDescription>
    </FormularioDialog>
  )
}

export function EventoEditarDialog({ evento, alCerrar }: { evento: Evento; alCerrar: () => void }) {
  const editar = useEditarEvento(evento.idEvento)
  const form = useForm<z.input<typeof eventoEdicionSchema>, unknown, EventoEdicion>({
    resolver: zodResolver(eventoEdicionSchema),
    defaultValues: {
      titulo: evento.titulo,
      descripcion: evento.descripcion ?? '',
      categoriaId: String(evento.categoriaId ?? ''),
      cupoMaximo: String(evento.cupoMaximo ?? ''),
      porcentajeAsistenciaMinimo: String(evento.porcentajeAsistenciaMinimo ?? ''),
    },
  })

  const enviar = form.handleSubmit((datos) =>
    editar.mutate(datos, {
      onSuccess: () => {
        toast.success(`Se guardaron los cambios de "${datos.titulo}"`)
        alCerrar()
      },
      onError: (e) => marcarErroresDeCampo(leerErrorApi(e).campos, form.setError, SERVIDOR),
    }),
  )

  return (
    <FormularioDialog
      titulo="Editar evento"
      descripcion="La fecha y el lugar se cambian desde Agenda."
      boton="Guardar cambios"
      enviando={editar.isPending}
      error={editar.error}
      alEnviar={enviar}
      alCerrar={alCerrar}
    >
      <CamposDatos control={form.control} />
      <FieldDescription>{NOTA_OBLIGATORIOS}</FieldDescription>
    </FormularioDialog>
  )
}

interface Datos {
  titulo: string
  descripcion: string
  categoriaId: string
  cupoMaximo: string
  porcentajeAsistenciaMinimo: string
}

/** Campos comunes del alta y la edicion. */
function CamposDatos<T extends Datos>({ control }: { control: Control<T, unknown, FieldValues> }) {
  const c = control as unknown as Control<Datos, unknown, FieldValues>
  const categorias = useCategorias()
  return (
    <>
      <CampoTexto control={c} name="titulo" etiqueta="Título" autoComplete="off" />
      <Controller
        name="descripcion"
        control={c}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Descripción (opcional)</FieldLabel>
            <Textarea {...field} id={field.name} aria-invalid={fieldState.invalid} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      {categorias.data ? (
        <Controller
          name="categoriaId"
          control={c}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <EtiquetaCampo htmlFor={field.name} obligatorio>
                Categoría
              </EtiquetaCampo>
              <NativeSelect
                {...field}
                id={field.name}
                className="w-full"
                aria-invalid={fieldState.invalid}
              >
                <NativeSelectOption value="">Elige una categoría</NativeSelectOption>
                {categorias.data.map((categoria) => (
                  <NativeSelectOption key={categoria.id} value={String(categoria.id)}>
                    {categoria.nombre}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      ) : (
        <CampoTexto
          control={c}
          name="categoriaId"
          etiqueta="Id de la categoría"
          inputMode="numeric"
          ayuda={categorias.isPending ? 'Cargando categorías…' : 'No se pudo cargar el catálogo.'}
        />
      )}
      <Field className="grid gap-4 sm:grid-cols-2">
        <CampoTexto control={c} name="cupoMaximo" etiqueta="Cupo máximo" inputMode="numeric" />
        <CampoTexto
          control={c}
          name="porcentajeAsistenciaMinimo"
          etiqueta="% de asistencia (opcional)"
          inputMode="numeric"
          opcional
        />
      </Field>
    </>
  )
}
