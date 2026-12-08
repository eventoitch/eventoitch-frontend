import { opcionesDeEspacio, useEspacios } from '@/features/espacios'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import {
  fechaCompleta,
  horario,
  SelectorFecha,
  useDecidirEvento,
  type Decision,
} from '@/features/eventos'
import { EtiquetaCampo } from '@/shared/components/etiqueta-campo'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { RadioGroup, RadioGroupItem } from '@/shared/ui/radio-group'
import { Spinner } from '@/shared/ui/spinner'
import { Textarea } from '@/shared/ui/textarea'
import type { Programacion } from '../lib/programaciones'
import { aDecision, decisionSchema, type DecisionForm } from '../schemas/decisionSchema'

type Accion = Decision['accion']

/** Opciones del PDF (escenario 4), con el boton y el aviso que corresponden a cada una. */
const OPCIONES: {
  accion: Accion
  titulo: string
  descripcion: string
  boton: string
  hecho: string
}[] = [
  {
    accion: 'MANTENER',
    titulo: 'Mantener',
    descripcion: 'Se realiza en la fecha y el lugar programados.',
    boton: 'Mantener evento',
    hecho: 'Se mantuvo',
  },
  {
    accion: 'REPROGRAMAR',
    titulo: 'Reprogramar',
    descripcion: 'Mueve esta fecha a otro día u horario.',
    boton: 'Reprogramar evento',
    hecho: 'Se reprogramó',
  },
  {
    accion: 'CAMBIAR_UBICACION',
    titulo: 'Cambiar ubicación',
    descripcion: 'Mueve esta fecha a otro lugar.',
    boton: 'Cambiar ubicación',
    hecho: 'Se cambió la ubicación de',
  },
  {
    accion: 'CANCELAR',
    titulo: 'Cancelar',
    descripcion: 'Cancela esta fecha. Si es la única, se cancela el evento.',
    boton: 'Cancelar evento',
    hecho: 'Se canceló',
  },
]

const opcionDe = (accion: Accion) => OPCIONES.find((opcion) => opcion.accion === accion)!

const VACIO: DecisionForm = {
  accion: 'MANTENER',
  espacioId: '',
  fecha: '',
  horaInicio: '',
  horaFin: '',
  motivo: '',
}

interface DecisionDialogProps {
  programacion: Programacion
  open: boolean
  onOpenChange: (abierto: boolean) => void
}

/**
 * Escenario 4: con el evento en riesgo por el clima, el organizador decide que hacer. El sistema
 * nunca cancela solo; ms-eventos aplica la decision sobre la programacion de la tarjeta.
 */
export function DecisionDialog({ programacion, open, onOpenChange }: DecisionDialogProps) {
  const { evento, agenda, fecha } = programacion
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>¿Qué hacemos con {evento.titulo}?</DialogTitle>
          <DialogDescription>
            El pronóstico marca riesgo para el {fechaCompleta(fecha)}, {horario(agenda)}. El sistema
            no cancela eventos por su cuenta: la decisión es tuya.
          </DialogDescription>
        </DialogHeader>
        {open && <Formulario programacion={programacion} alTerminar={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function Formulario({
  programacion,
  alTerminar,
}: {
  programacion: Programacion
  alTerminar: () => void
}) {
  const { evento, agenda } = programacion
  const decidir = useDecidirEvento()
  const espacios = useEspacios()
  const form = useForm<DecisionForm>({
    resolver: zodResolver(decisionSchema),
    defaultValues: VACIO,
  })
  const opcion = opcionDe(useWatch({ control: form.control, name: 'accion' }))

  function onSubmit(datos: DecisionForm) {
    decidir.mutate(
      { id: evento.idEvento, datos: aDecision(datos, agenda.idAgenda) },
      {
        onSuccess: () => {
          toast.success(`${opcionDe(datos.accion).hecho} ${evento.titulo}`)
          alTerminar()
        },
      },
    )
  }

  return (
    <form id="decision-clima" onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="accion"
          control={form.control}
          render={({ field }) => (
            <RadioGroup
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
              aria-label="Decisión"
              className="grid gap-2 sm:grid-cols-2"
            >
              {OPCIONES.map((op) => (
                <FieldLabel key={op.accion} htmlFor={`decision-${op.accion}`}>
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldTitle>{op.titulo}</FieldTitle>
                      <FieldDescription>{op.descripcion}</FieldDescription>
                    </FieldContent>
                    <RadioGroupItem value={op.accion} id={`decision-${op.accion}`} />
                  </Field>
                </FieldLabel>
              ))}
            </RadioGroup>
          )}
        />

        {opcion.accion === 'CAMBIAR_UBICACION' && (
          <Controller
            name="espacioId"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <EtiquetaCampo htmlFor={field.name} obligatorio>
                  Nuevo lugar
                </EtiquetaCampo>
                <NativeSelect {...field} id={field.name} className="w-full">
                  <NativeSelectOption value="">Elige un lugar</NativeSelectOption>
                  {opcionesDeEspacio(espacios.data ?? [])}
                </NativeSelect>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        )}

        {opcion.accion === 'REPROGRAMAR' && (
          <div className="grid gap-4 sm:grid-cols-3">
            <Controller
              name="fecha"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <EtiquetaCampo obligatorio>Nueva fecha</EtiquetaCampo>
                  <SelectorFecha valor={field.value} alCambiar={field.onChange} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <CampoHora form={form} name="horaInicio" etiqueta="Hora de inicio" />
            <CampoHora form={form} name="horaFin" etiqueta="Hora de fin" />
          </div>
        )}

        <Controller
          name="motivo"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>Motivo</FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                rows={2}
                placeholder="Por ejemplo: pronóstico de tormenta eléctrica"
              />
              <FieldDescription>Se incluye en el aviso a los inscritos.</FieldDescription>
            </Field>
          )}
        />

        {decidir.error && (
          <Alert variant="destructive">
            <AlertDescription>{leerErrorApi(decidir.error).mensaje}</AlertDescription>
          </Alert>
        )}
      </FieldGroup>

      <DialogFooter className="mt-6">
        <DialogClose asChild>
          <Button variant="outline" type="button">
            Volver
          </Button>
        </DialogClose>
        <Button
          type="submit"
          variant={opcion.accion === 'CANCELAR' ? 'destructive' : 'default'}
          disabled={decidir.isPending}
        >
          {decidir.isPending && <Spinner data-icon="inline-start" />}
          {opcion.boton}
        </Button>
      </DialogFooter>
    </form>
  )
}

function CampoHora({
  form,
  name,
  etiqueta,
}: {
  form: ReturnType<typeof useForm<DecisionForm>>
  name: 'horaInicio' | 'horaFin'
  etiqueta: string
}) {
  return (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <EtiquetaCampo htmlFor={field.name} obligatorio>
            {etiqueta}
          </EtiquetaCampo>
          <Input
            {...field}
            id={field.name}
            type="time"
            required
            aria-invalid={fieldState.invalid}
          />
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}
