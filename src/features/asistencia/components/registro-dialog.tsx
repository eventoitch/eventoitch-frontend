import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import type { z } from 'zod'
import type { Evento } from '@/features/eventos'
import { CampoTexto } from '@/shared/components/campo-texto'
import { FormularioDialog } from '@/shared/components/formulario-dialog'
import { Field, FieldLabel, FieldLegend, FieldSet } from '@/shared/ui/field'
import { RadioGroup, RadioGroupItem } from '@/shared/ui/radio-group'
import { useRegistrar } from '../queries/useAsistencia'
import { registroSchema } from '../schemas/registroSchema'

const METODOS = [
  { valor: 'MANUAL', nombre: 'Manual' },
  { valor: 'QR', nombre: 'Código QR' },
] as const

/** Registra la asistencia de hoy de un estudiante en un evento, manual o con QR. */
export function RegistroDialog({ evento, alCerrar }: { evento: Evento; alCerrar: () => void }) {
  const registrar = useRegistrar()
  const form = useForm<z.input<typeof registroSchema>, unknown, z.output<typeof registroSchema>>({
    resolver: zodResolver(registroSchema),
    defaultValues: { estudianteId: '', metodoValidacion: 'MANUAL', codigoHash: '' },
  })
  const metodo = useWatch({ control: form.control, name: 'metodoValidacion' })

  const enviar = form.handleSubmit(({ codigoHash, ...datos }) =>
    registrar.mutate(
      {
        ...datos,
        eventoId: evento.idEvento,
        ...(datos.metodoValidacion === 'QR' && { codigoHash }),
      },
      {
        onSuccess: () => {
          toast.success('Asistencia registrada')
          alCerrar()
        },
      },
    ),
  )

  return (
    <FormularioDialog
      titulo="Registrar asistencia"
      descripcion={`${evento.titulo}. Se registra con la fecha de hoy.`}
      boton="Registrar"
      enviando={registrar.isPending}
      error={registrar.error}
      alEnviar={enviar}
      alCerrar={alCerrar}
    >
      <Controller
        name="metodoValidacion"
        control={form.control}
        render={({ field }) => (
          <FieldSet>
            <FieldLegend variant="label">Método</FieldLegend>
            <RadioGroup value={field.value} onValueChange={field.onChange} className="flex gap-6">
              {METODOS.map(({ valor, nombre }) => (
                <Field key={valor} orientation="horizontal" className="w-auto">
                  <RadioGroupItem value={valor} id={`metodo-${valor}`} />
                  <FieldLabel htmlFor={`metodo-${valor}`}>{nombre}</FieldLabel>
                </Field>
              ))}
            </RadioGroup>
          </FieldSet>
        )}
      />
      <CampoTexto
        control={form.control}
        name="estudianteId"
        etiqueta="Id del estudiante"
        inputMode="numeric"
        autoComplete="off"
      />
      {metodo === 'QR' && (
        <CampoTexto
          control={form.control}
          name="codigoHash"
          etiqueta="Código del QR"
          autoComplete="off"
        />
      )}
    </FormularioDialog>
  )
}
