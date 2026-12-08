import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { CampoTexto } from '@/shared/components/campo-texto'
import { EtiquetaCampo } from '@/shared/components/etiqueta-campo'
import { FormularioDialog } from '@/shared/components/formulario-dialog'
import { Field, FieldError } from '@/shared/ui/field'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import type { Espacio } from '../api/espaciosApi'
import { useGuardarEspacio } from '../queries/useEspacios'

const schema = z.object({
  nombre: z.string().trim().min(1, 'Escribe el nombre'),
  ubicacionFisica: z.string().trim().min(1, 'Escribe la ubicación'),
  capacidad: z.string().regex(/^[1-9]\d*$/, 'Escribe un número mayor que cero'),
  idTipo: z.string().min(1, 'Elige el tipo'),
  idEstado: z.string().min(1, 'Elige el estado'),
  aireLibre: z.string(),
})

type Formulario = z.infer<typeof schema>
type Opcion = [number, string]

/** El gateway no expone los catalogos de tipo y estado: se arman con los lugares ya registrados. */
function opciones(espacios: Espacio[], id: 'idTipo' | 'idEstado', nombre: 'tipo' | 'estado') {
  const mapa = new Map<number, string>()
  // Los estados base de ms-espacios, aunque ningun lugar los use todavia.
  if (id === 'idEstado') mapa.set(1, 'Disponible').set(2, 'Mantenimiento')
  for (const e of espacios) if (e[id] && e[nombre]) mapa.set(e[id], e[nombre])
  return [...mapa]
}

interface Props {
  espacios: Espacio[]
  /** Sin lugar es un alta; con lugar, su edicion. */
  espacio?: Espacio
  alCerrar: () => void
}

export function EspacioDialog({ espacios, espacio, alCerrar }: Props) {
  const guardar = useGuardarEspacio(espacio?.id)
  const form = useForm<Formulario>({
    resolver: zodResolver(schema),
    defaultValues: {
      nombre: espacio?.nombre ?? '',
      ubicacionFisica: espacio?.ubicacionFisica ?? '',
      capacidad: String(espacio?.capacidad ?? ''),
      idTipo: String(espacio?.idTipo ?? ''),
      idEstado: String(espacio?.idEstado ?? 1),
      aireLibre: espacio?.esAlAireLibre ? 'si' : 'no',
    },
  })

  const enviar = form.handleSubmit((datos) =>
    guardar.mutate(
      {
        nombre: datos.nombre,
        ubicacionFisica: datos.ubicacionFisica,
        capacidad: Number(datos.capacidad),
        idTipo: Number(datos.idTipo),
        idEstado: Number(datos.idEstado),
        esAlAireLibre: datos.aireLibre === 'si',
      },
      {
        onSuccess: () => {
          toast.success(`Se guardó ${datos.nombre}`)
          alCerrar()
        },
      },
    ),
  )

  const lista = (
    name: 'idTipo' | 'idEstado' | 'aireLibre',
    etiqueta: string,
    ops: Opcion[] | [string, string][],
  ) => (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <EtiquetaCampo htmlFor={name} obligatorio>
            {etiqueta}
          </EtiquetaCampo>
          <NativeSelect {...field} id={name} aria-invalid={fieldState.invalid}>
            {name !== 'aireLibre' && <NativeSelectOption value="">Elige</NativeSelectOption>}
            {ops.map(([valor, texto]) => (
              <NativeSelectOption key={valor} value={valor}>
                {texto}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )

  return (
    <FormularioDialog
      titulo={espacio ? 'Editar lugar' : 'Nuevo lugar'}
      descripcion="Los lugares en mantenimiento no se pueden reservar."
      boton={espacio ? 'Guardar cambios' : 'Crear lugar'}
      enviando={guardar.isPending}
      error={guardar.error}
      alEnviar={enviar}
      alCerrar={alCerrar}
    >
      <CampoTexto control={form.control} name="nombre" etiqueta="Nombre" />
      <CampoTexto control={form.control} name="ubicacionFisica" etiqueta="Ubicación" />
      <CampoTexto
        control={form.control}
        name="capacidad"
        etiqueta="Capacidad"
        inputMode="numeric"
      />
      {lista('idTipo', 'Tipo', opciones(espacios, 'idTipo', 'tipo'))}
      {lista('idEstado', 'Estado', opciones(espacios, 'idEstado', 'estado'))}
      {lista('aireLibre', 'Al aire libre', [
        ['no', 'No'],
        ['si', 'Sí'],
      ])}
    </FormularioDialog>
  )
}
