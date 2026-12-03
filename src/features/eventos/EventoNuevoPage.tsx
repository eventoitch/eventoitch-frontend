import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import type { z } from 'zod'
import { Campo, CampoSeleccion } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { boton, botonSecundario } from '../../components/estilos'
import { useCategorias } from '../categorias/api'
import { crearEvento } from './api'
import { CamposProgramacion } from './CamposProgramacion'
import { PERIODOS, anioDeFecha, nombrePeriodo, periodoDeFecha, periodoDeMes } from './ciclos'
import { eventoNuevoSchema, type EventoNuevo } from './schema'
import { PROGRAMACION_VACIA } from './valoresIniciales'

type Formulario = z.input<typeof eventoNuevoSchema>

export function EventoNuevoPage() {
  const navegar = useNavigate()
  const queryClient = useQueryClient()
  const categorias = useCategorias()
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, dirtyFields },
  } = useForm<Formulario, unknown, EventoNuevo>({
    resolver: zodResolver(eventoNuevoSchema),
    defaultValues: {
      titulo: '',
      descripcion: '',
      periodo: periodoDeMes(new Date().getMonth() + 1),
      categoriaId: '',
      organizadorId: '',
      cupoMaximo: '',
      porcentajeAsistenciaMinimo: '',
      esAlAireLibre: false,
      programaciones: [PROGRAMACION_VACIA],
    },
  })
  // Ciclo por defecto: el de la fecha de inicio. Si la persona ya eligio otro, se respeta.
  const primeraFecha = useWatch({ control, name: 'programaciones.0.fechaInicio' })
  const anio = anioDeFecha(primeraFecha) ?? String(new Date().getFullYear())
  useEffect(() => {
    const sugerido = periodoDeFecha(primeraFecha)
    if (sugerido && !dirtyFields.periodo) setValue('periodo', sugerido)
  }, [primeraFecha, dirtyFields.periodo, setValue])
  const programaciones = useFieldArray({ control, name: 'programaciones' })
  const crear = useMutation({
    mutationFn: crearEvento,
    // Tambien ante error: el servidor puede haber guardado y liberado reservas a medias.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['eventos'] }),
        queryClient.invalidateQueries({ queryKey: ['agenda'] }),
      ]),
    onSuccess: (evento) => navegar(`/eventos/${evento.idEvento}`),
  })

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Nuevo evento</h1>
      <form noValidate className="space-y-3" onSubmit={handleSubmit((d) => crear.mutate(d))}>
        <Campo etiqueta="Título" error={errors.titulo?.message} {...register('titulo')} />
        <Campo
          etiqueta="Descripción (opcional)"
          error={errors.descripcion?.message}
          {...register('descripcion')}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <CampoSeleccion etiqueta="Ciclo" error={errors.periodo?.message} {...register('periodo')}>
            {PERIODOS.map((p) => (
              <option key={p.valor} value={p.valor}>
                {nombrePeriodo(p.valor, anio)}
              </option>
            ))}
          </CampoSeleccion>
          <CampoSeleccion
            etiqueta="Categoría"
            error={errors.categoriaId?.message}
            {...register('categoriaId')}
          >
            <option value="">Selecciona una categoría</option>
            {categorias.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </CampoSeleccion>
          <Campo
            etiqueta="Id del organizador"
            inputMode="numeric"
            error={errors.organizadorId?.message}
            {...register('organizadorId')}
          />
          <Campo
            etiqueta="Cupo máximo"
            inputMode="numeric"
            error={errors.cupoMaximo?.message}
            {...register('cupoMaximo')}
          />
          <Campo
            etiqueta="Asistencia mínima % (opcional)"
            inputMode="numeric"
            error={errors.porcentajeAsistenciaMinimo?.message}
            {...register('porcentajeAsistenciaMinimo')}
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register('esAlAireLibre')} />
            Es al aire libre
          </label>
        </div>

        {programaciones.fields.map((campo, i) => (
          <fieldset key={campo.id} className="space-y-2 rounded-lg border border p-3">
            <legend className="px-1 text-sm font-semibold">Programación {i + 1}</legend>
            <CamposProgramacion
              register={register}
              prefijo={`programaciones.${i}.`}
              errores={errors.programaciones?.[i]}
            />
            {programaciones.fields.length > 1 && (
              <button
                type="button"
                className={botonSecundario}
                onClick={() => programaciones.remove(i)}
              >
                Quitar programación {i + 1}
              </button>
            )}
          </fieldset>
        ))}
        <button
          type="button"
          className={botonSecundario}
          onClick={() => programaciones.append(PROGRAMACION_VACIA)}
        >
          Agregar otra programación
        </button>

        {crear.isError && <EstadoError error={crear.error} />}
        <div>
          <button type="submit" className={boton} disabled={crear.isPending}>
            {crear.isPending ? 'Guardando…' : 'Crear evento'}
          </button>
        </div>
      </form>
    </>
  )
}
