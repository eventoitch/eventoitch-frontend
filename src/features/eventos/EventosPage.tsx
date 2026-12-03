import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import {
  CalendarPlus,
  CircleAlert,
  Eye,
  Flag,
  Gavel,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react'
import { Campo, CampoSeleccion } from '../../components/Campo'
import {
  BarraFiltros,
  Confirmar,
  EncabezadoPagina,
  EstadoBadge,
  Falta,
} from '../../components/Diseno'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { boton, botonSecundario } from '../../components/estilos'
import { Tabla } from '../../components/Tabla'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  buscarEventos,
  eliminarEvento,
  finalizarEvento,
  marcarEnRiesgo,
  type Evento,
  type EstadoEvento,
} from './api'
import { gestiona } from '../../roles/roles'
import { useRol } from '../../roles/useRol'
import { estadoVisible } from './vencimiento'
import { useCategorias } from '../categorias/api'
import { nombreCompleto, useUsuarios } from '../usuarios/api'
import { DecisionForm } from './DecisionForm'
import { EditarEventoForm } from './EditarEventoForm'
import { ProgramacionForm } from './ProgramacionForm'
import { CAMPOS_ORDEN, leerPagina, paginar, TAMANOS } from './paginar'
import { useMutacionEvento } from './useMutacionEvento'

const ESTADOS: EstadoEvento[] = [
  'PROGRAMADO',
  'EN_RIESGO',
  'MANTENIDO',
  'REPROGRAMADO',
  'CAMBIO_UBICACION',
  'CANCELADO',
  'FINALIZADO',
]

type Accion =
  | { tipo: 'riesgo' | 'finalizar' | 'eliminar'; evento: Evento }
  | { tipo: 'editar' | 'programar' | 'decision'; evento: Evento }

export function EventosPage() {
  const [params, setParams] = useSearchParams()
  const titulo = params.get('titulo') ?? ''
  const pagina = leerPagina(params)
  const gestionar = gestiona(useRol().rol)
  const [estado, setEstado] = useState('TODOS')
  const [accion, setAccion] = useState<Accion | null>(null)
  const consulta = useQuery({
    queryKey: ['eventos', 'lista', titulo],
    queryFn: () => buscarEventos(titulo),
  })
  const categorias = useCategorias()
  const usuarios = useUsuarios()

  const cambiar = (cambios: Record<string, string>) => {
    const nuevos = new URLSearchParams(params)
    Object.entries({ page: '0', ...cambios }).forEach(([clave, valor]) => nuevos.set(clave, valor))
    setParams(nuevos)
  }

  // Cambios de estado y borrado: un solo punto que refresca eventos, agenda y asistencia.
  const mutacion = useMutacionEvento(
    async ({ tipo, id }: { tipo: 'riesgo' | 'finalizar' | 'eliminar'; id: number }) => {
      if (tipo === 'riesgo') await marcarEnRiesgo(id)
      else if (tipo === 'finalizar') await finalizarEvento(id)
      else await eliminarEvento(id)
    },
  )

  const confirmarAccion = () => {
    if (
      !accion ||
      (accion.tipo !== 'riesgo' && accion.tipo !== 'finalizar' && accion.tipo !== 'eliminar')
    )
      return
    mutacion.mutate({ tipo: accion.tipo, id: accion.evento.idEvento })
    setAccion(null)
  }

  const filtrados = (consulta.data ?? []).filter(
    (e) => estado === 'TODOS' || estadoVisible(e) === estado,
  )
  const resultado = paginar(filtrados, pagina)
  const cerrado = (e: Evento) => ['CANCELADO', 'FINALIZADO'].includes(estadoVisible(e))

  const TEXTO_CONFIRMAR = {
    riesgo: [
      'Marcar en riesgo',
      'El evento pasará a EN_RIESGO y el organizador deberá decidir qué hacer.',
      'Marcar en riesgo',
      false,
    ],
    finalizar: [
      'Finalizar evento',
      'El evento se marcará como finalizado y ya no se podrá modificar.',
      'Finalizar',
      false,
    ],
    eliminar: [
      'Eliminar evento',
      'Se dará de baja el evento y se liberarán sus espacios reservados.',
      'Eliminar',
      true,
    ],
  } as const

  return (
    <>
      <EncabezadoPagina
        titulo="Eventos"
        descripcion="Administra los eventos, sus fechas y su estado."
      >
        {gestionar && (
          <Link to="/eventos/nuevo" className={boton}>
            Nuevo evento
          </Link>
        )}
      </EncabezadoPagina>

      <BarraFiltros>
        <form
          role="search"
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            const texto = new FormData(e.currentTarget).get('titulo')
            cambiar({ titulo: String(texto).trim() })
          }}
        >
          <Campo key={titulo} etiqueta="Buscar por título" name="titulo" defaultValue={titulo} />
          <button type="submit" className={boton}>
            Buscar
          </button>
        </form>
        <div className="w-52">
          <CampoSeleccion
            etiqueta="Estado"
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
          >
            <option value="TODOS">Todos los estados</option>
            {ESTADOS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </CampoSeleccion>
        </div>
        <CampoSeleccion
          etiqueta="Ordenar por"
          value={`${pagina.campo},${pagina.direccion}`}
          onChange={(e) => cambiar({ sort: e.target.value })}
        >
          {Object.entries(CAMPOS_ORDEN).flatMap(([campo, nombre]) => [
            <option key={`${campo},asc`} value={`${campo},asc`}>
              {nombre} (ascendente)
            </option>,
            <option key={`${campo},desc`} value={`${campo},desc`}>
              {nombre} (descendente)
            </option>,
          ])}
        </CampoSeleccion>
        <CampoSeleccion
          etiqueta="Por página"
          value={pagina.size}
          onChange={(e) => cambiar({ size: e.target.value })}
        >
          {TAMANOS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </CampoSeleccion>
      </BarraFiltros>

      {mutacion.isError && <EstadoError error={mutacion.error} />}

      {consulta.isPending ? (
        <EstadoCarga />
      ) : consulta.isError ? (
        <EstadoError error={consulta.error} />
      ) : consulta.data.length === 0 ? (
        <EstadoVacio mensaje="No hay eventos" />
      ) : (
        <>
          <Tabla
            etiqueta="Eventos"
            filas={resultado.filas}
            clave={(e) => e.idEvento}
            columnas={[
              {
                titulo: 'Evento',
                celda: (e) => (
                  <div>
                    <Link
                      to={`/eventos/${e.idEvento}`}
                      className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                      {e.titulo}
                    </Link>
                    {e.esAlAireLibre && (
                      <p className="text-xs text-muted-foreground">Al aire libre</p>
                    )}
                  </div>
                ),
              },
              {
                titulo: 'Categoría',
                celda: (e) => {
                  if (categorias.isPending) return '…'
                  const nombre = categorias.data?.find((c) => c.id === e.categoriaId)?.nombre
                  return nombre ?? <Falta texto={`categoría ${e.categoriaId} no encontrada`} />
                },
              },
              {
                titulo: 'Organizador',
                celda: (e) => {
                  if (usuarios.isPending) return '…'
                  const u = usuarios.data?.get(e.organizadorId)
                  return u ? (
                    nombreCompleto(u)
                  ) : (
                    <Falta texto={`usuario ${e.organizadorId} no encontrado`} />
                  )
                },
              },
              {
                titulo: 'Próxima fecha',
                celda: (e) => {
                  const fechas = (e.agendas ?? []).map((a) => a.fechaInicio).sort()
                  return fechas.length ? (
                    <>
                      {fechas[0]}
                      {fechas.length > 1 && (
                        <span className="text-xs text-muted-foreground"> +{fechas.length - 1}</span>
                      )}
                    </>
                  ) : (
                    '—'
                  )
                },
              },
              { titulo: 'Ciclo', celda: (e) => e.ciclo ?? '—' },
              { titulo: 'Cupo', celda: (e) => e.cupoMaximo },
              { titulo: 'Estado', celda: (e) => <EstadoBadge estado={estadoVisible(e)} /> },
              ...(gestionar
                ? [
                    {
                      titulo: 'Acciones',
                      celda: (e: Evento) => (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Acciones de ${e.titulo}`}
                              />
                            }
                          >
                            <MoreHorizontal />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                            <DropdownMenuItem render={<Link to={`/eventos/${e.idEvento}`} />}>
                              <Eye />
                              Ver detalle
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={cerrado(e)}
                              onClick={() => setAccion({ tipo: 'editar', evento: e })}
                            >
                              <Pencil />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={cerrado(e)}
                              onClick={() => setAccion({ tipo: 'programar', evento: e })}
                            >
                              <CalendarPlus />
                              Agregar fecha
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              disabled={cerrado(e) || e.estado === 'EN_RIESGO'}
                              onClick={() => setAccion({ tipo: 'riesgo', evento: e })}
                            >
                              <CircleAlert />
                              Marcar en riesgo
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={e.estado !== 'EN_RIESGO'}
                              onClick={() => setAccion({ tipo: 'decision', evento: e })}
                            >
                              <Gavel />
                              Tomar decisión
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={cerrado(e)}
                              onClick={() => setAccion({ tipo: 'finalizar', evento: e })}
                            >
                              <Flag />
                              Finalizar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              destructive
                              onClick={() => setAccion({ tipo: 'eliminar', evento: e })}
                            >
                              <Trash2 />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ),
                    },
                  ]
                : []),
            ]}
          />
          {resultado.filas.length === 0 && (
            <EstadoVacio mensaje="No se encontraron eventos con ese estado." />
          )}
          <div className="flex items-center gap-3">
            <button
              type="button"
              className={botonSecundario}
              disabled={resultado.page === 0}
              onClick={() => cambiar({ page: String(resultado.page - 1) })}
            >
              Anterior
            </button>
            <span className="text-sm">
              Página {resultado.page + 1} de {resultado.totalPaginas}
            </span>
            <button
              type="button"
              className={botonSecundario}
              disabled={resultado.page + 1 >= resultado.totalPaginas}
              onClick={() => cambiar({ page: String(resultado.page + 1) })}
            >
              Siguiente
            </button>
          </div>
        </>
      )}

      <Dialog open={accion?.tipo === 'editar'} onOpenChange={(o) => !o && setAccion(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{accion?.evento.titulo}</DialogTitle>
          </DialogHeader>
          {accion?.tipo === 'editar' && <EditarEventoForm evento={accion.evento} />}
        </DialogContent>
      </Dialog>

      <Dialog open={accion?.tipo === 'programar'} onOpenChange={(o) => !o && setAccion(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{accion?.evento.titulo}</DialogTitle>
          </DialogHeader>
          {accion?.tipo === 'programar' && <ProgramacionForm idEvento={accion.evento.idEvento} />}
        </DialogContent>
      </Dialog>

      <Dialog open={accion?.tipo === 'decision'} onOpenChange={(o) => !o && setAccion(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{accion?.evento.titulo}</DialogTitle>
          </DialogHeader>
          {accion?.tipo === 'decision' && <DecisionForm evento={accion.evento} />}
        </DialogContent>
      </Dialog>

      <Confirmar
        abierto={
          accion?.tipo === 'riesgo' || accion?.tipo === 'finalizar' || accion?.tipo === 'eliminar'
        }
        onCerrar={() => setAccion(null)}
        onConfirmar={confirmarAccion}
        titulo={
          accion?.tipo === 'riesgo' || accion?.tipo === 'finalizar' || accion?.tipo === 'eliminar'
            ? `${TEXTO_CONFIRMAR[accion.tipo][0]}: ${accion.evento.titulo}`
            : ''
        }
        descripcion={
          accion?.tipo === 'riesgo' || accion?.tipo === 'finalizar' || accion?.tipo === 'eliminar'
            ? TEXTO_CONFIRMAR[accion.tipo][1]
            : ''
        }
        accion={
          accion?.tipo === 'riesgo' || accion?.tipo === 'finalizar' || accion?.tipo === 'eliminar'
            ? TEXTO_CONFIRMAR[accion.tipo][2]
            : ''
        }
        destructivo={accion?.tipo === 'eliminar'}
      />
    </>
  )
}
