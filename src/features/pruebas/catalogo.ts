/**
 * Todas las consultas GET que exponen hoy los controladores de Eventos, Agenda y Asistencia
 * (mas /actuator/health). `{x}` es un parametro de ruta; en `query` va cada parametro opcional.
 * `clave` es el texto que se busca en el nombre registrado en Eureka.
 */
export interface Parametro {
  nombre: string
  ejemplo: string
  obligatorio?: boolean
}

export interface Consulta {
  titulo: string
  ruta: string
  query?: Parametro[]
}

export interface ServicioPrueba {
  id: string
  nombre: string
  clave: string
  consultas: Consulta[]
}

const p = (nombre: string, ejemplo: string, obligatorio = false): Parametro => ({
  nombre,
  ejemplo,
  obligatorio,
})
const HEALTH: Consulta = { titulo: 'Estado del servicio', ruta: '/actuator/health' }

export const CATALOGO: ServicioPrueba[] = [
  {
    id: 'eventos',
    nombre: 'Eventos',
    clave: 'EVENTO',
    consultas: [
      { titulo: 'Listar eventos', ruta: '/api/evento' },
      { titulo: 'Evento por id', ruta: '/api/evento/{idEvento}' },
      {
        titulo: 'Buscar eventos (filtros opcionales)',
        ruta: '/api/evento/buscar',
        query: [
          p('id', '1'),
          p('titulo', 'taller'),
          p('lugar', 'auditorio'),
          p('espacioId', '1'),
          p('categoriaId', '1'),
          p('organizadorId', '1'),
          p('ciclo', '2026-2'),
        ],
      },
      HEALTH,
    ],
  },
  {
    id: 'agenda',
    nombre: 'Agenda',
    clave: 'AGENDA',
    consultas: [
      { titulo: 'Agenda por id', ruta: '/api/agenda/{idAgenda}' },
      { titulo: 'Agendas de un evento', ruta: '/api/agenda/evento/{eventoId}' },
      {
        titulo: 'Buscar agendas (filtros opcionales)',
        ruta: '/api/agenda/buscar',
        query: [
          p('eventoId', '1'),
          p('evento', 'taller'),
          p('espacioId', '1'),
          p('espacio', 'auditorio'),
          p('fecha', '2026-12-15'),
          p('fechaDesde', '2026-12-01'),
          p('fechaHasta', '2026-12-31'),
          p('hora', '10:30'),
          p('horaDesde', '09:00'),
          p('horaHasta', '13:00'),
        ],
      },
      {
        titulo: 'Horarios ocupados de un espacio',
        ruta: '/api/agenda/espacio/{espacioId}/ocupacion',
        query: [p('desde', '2026-12-01'), p('hasta', '2026-12-31'), p('excluirAgendaId', '1')],
      },
      {
        titulo: 'Disponibilidad de un espacio',
        ruta: '/api/agenda/disponibilidad',
        query: [
          p('espacioId', '1', true),
          p('fechaInicio', '2026-12-15', true),
          p('fechaFin', '2026-12-16'),
          p('horaInicio', '10:00', true),
          p('horaFin', '12:00', true),
        ],
      },
      HEALTH,
    ],
  },
  {
    id: 'asistencia',
    nombre: 'Asistencia',
    clave: 'ASISTENCIA',
    consultas: [
      { titulo: 'Asistencia por id', ruta: '/api/asistencia/{idAsistencia}' },
      { titulo: 'Asistencias de un evento', ruta: '/api/asistencia/evento/{eventoId}' },
      { titulo: 'Resumen de un evento', ruta: '/api/asistencia/evento/{eventoId}/resumen' },
      { titulo: 'Inscritos de un evento', ruta: '/api/asistencia/evento/{eventoId}/inscritos' },
      { titulo: 'Asistencia de un estudiante', ruta: '/api/asistencia/estudiante/{estudianteId}' },
      HEALTH,
    ],
  },
]

export const parametrosDeRuta = (ruta: string) => [
  ...new Set([...ruta.matchAll(/\{(\w+)\}/g)].map((m) => m[1])),
]
