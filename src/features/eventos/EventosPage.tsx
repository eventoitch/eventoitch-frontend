import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { Campo, CampoSeleccion } from '../../components/Campo'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { boton, botonSecundario } from '../../components/estilos'
import { Tabla } from '../../components/Tabla'
import { buscarEventos } from './api'
import { CAMPOS_ORDEN, leerPagina, paginar, TAMANOS } from './paginar'

export function EventosPage() {
  const [params, setParams] = useSearchParams()
  const titulo = params.get('titulo') ?? ''
  const pagina = leerPagina(params)
  const consulta = useQuery({
    queryKey: ['eventos', 'lista', titulo],
    queryFn: () => buscarEventos(titulo),
  })

  const cambiar = (cambios: Record<string, string>) => {
    const nuevos = new URLSearchParams(params)
    Object.entries({ page: '0', ...cambios }).forEach(([clave, valor]) => nuevos.set(clave, valor))
    setParams(nuevos)
  }

  const resultado = paginar(consulta.data ?? [], pagina)

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Eventos</h1>
        <Link to="/eventos/nuevo" className={boton}>
          Nuevo evento
        </Link>
      </div>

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
      </form>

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
                titulo: 'Título',
                celda: (e) => (
                  <Link to={`/eventos/${e.idEvento}`} className="font-medium text-primary underline-offset-4 hover:underline">
                    {e.titulo}
                  </Link>
                ),
              },
              { titulo: 'Ciclo', celda: (e) => e.ciclo ?? '—' },
              { titulo: 'Cupo', celda: (e) => e.cupoMaximo },
              { titulo: 'Estado', celda: (e) => e.estado },
            ]}
          />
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
    </>
  )
}
