/**
 * Datos de prueba para ver el front sin microservicios. Solo se instala con
 * `npm run dev:prueba` (modo datos-prueba, en desarrollo). No entra al build de produccion.
 * El login acepta cualquier correo y contrasena; las escrituras no estan simuladas.
 */
import MockAdapter from 'axios-mock-adapter'
import { http } from '../api/http'
import type { Asistencia, Inscrito, EventoEstudiante, Resumen } from '../features/asistencia/api'
import type { Agenda } from '../features/agenda/api'
import type { Evento } from '../features/eventos/api'

const EVENTOS: Evento[] = [
  {
    idEvento: 1,
    titulo: 'Taller de React',
    descripcion: 'Introducción a componentes y hooks.',
    categoriaId: 1,
    organizadorId: 10,
    cupoMaximo: 30,
    esAlAireLibre: false,
    estado: 'PROGRAMADO',
    porcentajeAsistenciaMinimo: 80,
    ciclo: '2026-2',
    agendas: [
      {
        idAgenda: 101,
        espacioId: 1,
        nombreEspacio: 'Lab. 3',
        fechaInicio: '2026-12-07',
        fechaFin: '2026-12-07',
        horaInicio: '10:00',
        horaFin: '12:00',
      },
    ],
  },
  {
    idEvento: 2,
    titulo: 'Feria de software libre',
    descripcion: null,
    categoriaId: 2,
    organizadorId: 11,
    cupoMaximo: 120,
    esAlAireLibre: true,
    estado: 'EN_RIESGO',
    porcentajeAsistenciaMinimo: null,
    ciclo: '2026-2',
    agendas: null,
  },
  {
    idEvento: 3,
    titulo: 'Conferencia de ciberseguridad',
    descripcion: 'Charla y mesa redonda.',
    categoriaId: 3,
    organizadorId: 10,
    cupoMaximo: 200,
    esAlAireLibre: false,
    estado: 'FINALIZADO',
    porcentajeAsistenciaMinimo: 70,
    ciclo: null,
    agendas: [],
  },
]

const AGENDAS: Agenda[] = [
  {
    idAgenda: 101,
    eventoId: 1,
    tituloEvento: 'Taller de React',
    espacioId: 1,
    nombreEspacio: 'Lab. 3',
    fechaInicio: '2026-12-07',
    fechaFin: '2026-12-07',
    horaInicio: '10:00',
    horaFin: '12:00',
  },
]

const INSCRITOS: Inscrito[] = [
  {
    id: 1,
    eventoId: 1,
    estudianteId: 501,
    estado: 'INSCRITO',
    diasAsistidos: 3,
    diasDelEvento: 4,
    porcentaje: 75,
    porcentajeMinimo: 80,
    cumple: false,
    definitivo: false,
    registros: [{ fecha: '2026-12-01', horaEntrada: '10:02', metodo: 'QR' }],
  },
]

const POR_ESTUDIANTE: EventoEstudiante[] = [
  {
    inscripcionId: 1,
    eventoId: 1,
    titulo: 'Taller de React',
    ciclo: '2026-2',
    estadoEvento: 'PROGRAMADO',
    diasAsistidos: 3,
    diasDelEvento: 4,
    porcentaje: 75,
    porcentajeMinimo: 80,
    cumple: false,
    definitivo: false,
    dias: [
      { fecha: '2026-12-01', situacion: 'PRESENTE' },
      { fecha: '2026-12-02', situacion: 'PRESENTE' },
      { fecha: '2026-12-03', situacion: 'FALTA' },
      { fecha: '2026-12-04', situacion: 'PRESENTE' },
    ],
  },
]

const RESUMENES: Resumen[] = EVENTOS.map((e) => ({ eventoId: e.idEvento, totalAsistentes: 0 }))

const ASISTENCIAS: Asistencia[] = []

const sesionPrueba = {
  usuarioId: 1,
  accessToken: 'token-de-prueba',
  tipoToken: 'Bearer',
  expiraEn: 3600,
}

/** Instala las respuestas simuladas en el cliente HTTP compartido. */
export function instalarDatosPrueba() {
  const mock = new MockAdapter(http, { delayResponse: 150 })

  mock.onPost(/\/auth\/login$/).reply(200, sesionPrueba)
  mock.onPost(/\/auth\/refresh$/).reply(401, { mensaje: 'Sin sesión (datos de prueba)' })
  mock.onPost(/\/auth\/logout$/).reply(204)

  mock.onGet(/\/api\/evento\/buscar/).reply((config) => {
    const titulo = String(config.params?.titulo ?? '').toLowerCase()
    return [200, EVENTOS.filter((e) => e.titulo.toLowerCase().includes(titulo))]
  })
  mock.onGet(/\/api\/evento\/\d+$/).reply((config) => {
    const id = Number(config.url?.split('/').pop())
    const evento = EVENTOS.find((e) => e.idEvento === id)
    return evento ? [200, evento] : [404, { mensaje: 'Evento no encontrado' }]
  })

  mock.onGet(/\/api\/agenda\/evento\/\d+$/).reply((config) => {
    const id = Number(config.url?.split('/').pop())
    return [200, AGENDAS.filter((a) => a.eventoId === id)]
  })

  mock.onGet(/\/api\/asistencia\/evento\/\d+\/resumen$/).reply((config) => {
    const id = Number(config.url?.split('/').at(-2))
    return [200, RESUMENES.find((r) => r.eventoId === id) ?? { eventoId: id, totalAsistentes: 0 }]
  })
  mock.onGet(/\/api\/asistencia\/evento\/\d+\/inscritos$/).reply((config) => {
    const id = Number(config.url?.split('/').at(-2))
    return [200, INSCRITOS.filter((i) => i.eventoId === id)]
  })
  mock.onGet(/\/api\/asistencia\/estudiante\/\d+$/).reply(200, POR_ESTUDIANTE)
  mock.onGet(/\/api\/asistencia\/asistencias/).reply(200, ASISTENCIAS)

  mock
    .onAny()
    .reply(404, { mensaje: 'Modo datos de prueba: esta acción no está simulada' })
}
