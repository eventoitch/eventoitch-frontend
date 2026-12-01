import type { Evento } from './api'

export const CAMPOS_ORDEN = {
  idEvento: 'Id',
  titulo: 'Título',
  ciclo: 'Ciclo',
  cupoMaximo: 'Cupo',
} as const

export const TAMANOS = [10, 20, 50]

type Campo = keyof typeof CAMPOS_ORDEN

const esCampo = (v: string): v is Campo => Object.hasOwn(CAMPOS_ORDEN, v)

/** Lee page (desde 0), size y sort=campo,direccion con la misma forma que el estandar REST. */
export function leerPagina(params: URLSearchParams) {
  const page = Number(params.get('page'))
  const size = Number(params.get('size'))
  const [campo = '', direccion] = (params.get('sort') ?? '').split(',')
  return {
    page: Number.isInteger(page) && page > 0 ? page : 0,
    size: TAMANOS.includes(size) ? size : TAMANOS[0],
    campo: esCampo(campo) ? campo : ('idEvento' as Campo),
    direccion: direccion === 'desc' ? ('desc' as const) : ('asc' as const),
  }
}

export function paginar(eventos: Evento[], pagina: ReturnType<typeof leerPagina>) {
  const { size, campo, direccion } = pagina
  const signo = direccion === 'asc' ? 1 : -1
  const ordenados = [...eventos].sort(
    (a, b) =>
      signo * String(a[campo] ?? '').localeCompare(String(b[campo] ?? ''), 'es', { numeric: true }),
  )
  const totalPaginas = Math.max(1, Math.ceil(ordenados.length / size))
  const page = Math.min(pagina.page, totalPaginas - 1)
  return { filas: ordenados.slice(page * size, (page + 1) * size), page, totalPaginas }
}
