import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch, type Control } from 'react-hook-form'
import { toast } from 'sonner'
import { EtiquetaCampo } from '@/shared/components/etiqueta-campo'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { marcarErroresDeCampo, NOTA_OBLIGATORIOS } from '@/shared/lib/formularios'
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
import { Field, FieldDescription, FieldError, FieldGroup } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/shared/ui/input-group'
import { Spinner } from '@/shared/ui/spinner'
import { Textarea } from '@/shared/ui/textarea'
import { useActualizarCategoria, useRegistrarCategoria } from '../queries/useCategorias'
import { categoriaFormSchema, type CategoriaForm } from '../schemas/categoriaSchema'
import type { Categoria } from '../types/categoria'

const ID_FORMULARIO = 'categoria-form'
const CAMPOS_SERVIDOR = ['nombre', 'descripcion', 'colorIdentificador'] as const
const COLOR_INICIAL = '#1E88E5'

interface CategoriaDialogProps {
  open: boolean
  onOpenChange: (abierto: boolean) => void
  /** Sin categoria es un alta; con categoria, su edicion. */
  categoria?: Categoria
}

/** Alta o edicion de una categoria de eventos. */
export function CategoriaDialog({ open, onOpenChange, categoria }: CategoriaDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{categoria ? 'Editar categoría' : 'Nueva categoría'}</DialogTitle>
          <DialogDescription>
            {categoria
              ? 'Los eventos de esta categoría mostrarán los cambios.'
              : 'Si el nombre es de una categoría eliminada, se vuelve a activar.'}
          </DialogDescription>
        </DialogHeader>
        {categoria ? (
          <Edicion categoria={categoria} alTerminar={() => onOpenChange(false)} />
        ) : (
          <Alta alTerminar={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function Alta({ alTerminar }: { alTerminar: () => void }) {
  const registrar = useRegistrarCategoria()
  return (
    <Formulario
      valores={{ nombre: '', descripcion: '', colorIdentificador: COLOR_INICIAL }}
      boton="Crear categoría"
      error={registrar.error}
      enviando={registrar.isPending}
      guardar={(datos, marcarErrores) =>
        registrar.mutate(datos, {
          onSuccess: (guardada) => {
            toast.success(`Se guardó la categoría ${guardada.nombre}`)
            alTerminar()
          },
          onError: marcarErrores,
        })
      }
    />
  )
}

function Edicion({ categoria, alTerminar }: { categoria: Categoria; alTerminar: () => void }) {
  const actualizar = useActualizarCategoria(categoria.id)
  return (
    <Formulario
      valores={{
        nombre: categoria.nombre,
        descripcion: categoria.descripcion ?? '',
        colorIdentificador: categoria.colorIdentificador,
      }}
      boton="Guardar cambios"
      error={actualizar.error}
      enviando={actualizar.isPending}
      guardar={(datos, marcarErrores) =>
        actualizar.mutate(datos, {
          onSuccess: (guardada) => {
            toast.success(`Se guardaron los cambios de ${guardada.nombre}`)
            alTerminar()
          },
          onError: marcarErrores,
        })
      }
    />
  )
}

interface FormularioProps {
  valores: CategoriaForm
  boton: string
  error: unknown
  enviando: boolean
  guardar: (datos: CategoriaForm, marcarErrores: (error: unknown) => void) => void
}

/** Como se vera la etiqueta de la categoria. */
function VistaPrevia({ control }: { control: Control<CategoriaForm> }) {
  const { nombre, colorIdentificador } = useWatch({ control })
  return (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      Vista previa:
      <span className="flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-foreground">
        <span
          aria-hidden
          className="size-2.5 rounded-full"
          style={{ backgroundColor: colorIdentificador }}
        />
        {nombre || 'Categoría'}
      </span>
    </p>
  )
}

function Formulario({ valores, boton, error, enviando, guardar }: FormularioProps) {
  const form = useForm<CategoriaForm>({
    resolver: zodResolver(categoriaFormSchema),
    defaultValues: valores,
  })
  const errorApi = error ? leerErrorApi(error) : null
  const errorGeneral =
    errorApi && Object.keys(errorApi.campos).length === 0 ? errorApi.mensaje : null

  const onSubmit = (datos: CategoriaForm) =>
    guardar(datos, (e) =>
      marcarErroresDeCampo(leerErrorApi(e).campos, form.setError, CAMPOS_SERVIDOR),
    )

  return (
    <>
      <form id={ID_FORMULARIO} noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          {errorGeneral && (
            <Alert variant="destructive">
              <AlertDescription>{errorGeneral}</AlertDescription>
            </Alert>
          )}
          <Controller
            name="nombre"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <EtiquetaCampo htmlFor="categoria-nombre" obligatorio>
                  Nombre
                </EtiquetaCampo>
                <Input
                  {...field}
                  id="categoria-nombre"
                  autoComplete="off"
                  required
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <VistaPrevia control={form.control} />
          <Controller
            name="descripcion"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <EtiquetaCampo htmlFor="categoria-descripcion">
                  Descripción (opcional)
                </EtiquetaCampo>
                <Textarea
                  {...field}
                  id="categoria-descripcion"
                  rows={3}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name="colorIdentificador"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <EtiquetaCampo htmlFor="categoria-color" obligatorio>
                  Color
                </EtiquetaCampo>
                <InputGroup>
                  <InputGroupAddon>
                    <input
                      type="color"
                      aria-label="Elegir color"
                      className="size-6 cursor-pointer rounded border-0 bg-transparent p-0"
                      value={/^#[0-9A-Fa-f]{6}$/.test(field.value) ? field.value : '#000000'}
                      onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                    />
                  </InputGroupAddon>
                  <InputGroupInput
                    {...field}
                    id="categoria-color"
                    autoComplete="off"
                    spellCheck={false}
                    required
                    aria-invalid={fieldState.invalid}
                    className="font-mono uppercase"
                  />
                </InputGroup>
                <FieldDescription>
                  Identifica la categoría en el catálogo de eventos.
                </FieldDescription>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <FieldDescription>{NOTA_OBLIGATORIOS}</FieldDescription>
        </FieldGroup>
      </form>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">Cancelar</Button>
        </DialogClose>
        <Button type="submit" form={ID_FORMULARIO} disabled={enviando}>
          {enviando && <Spinner data-icon="inline-start" />}
          {boton}
        </Button>
      </DialogFooter>
    </>
  )
}
