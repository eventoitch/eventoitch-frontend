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
import { hoyISO } from '../features/asistencia/dia'

/** Fechas relativas a hoy para que 'Eventos de hoy' y la agenda siempre tengan datos. */
const enDias = (n: number) => hoyISO(new Date(Date.now() + n * 86_400_000))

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
        fechaInicio: enDias(0),
        fechaFin: enDias(3),
        horaInicio: '10:00',
        horaFin: '23:59',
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
    fechaInicio: enDias(0),
    fechaFin: enDias(3),
    horaInicio: '10:00',
    horaFin: '23:59',
  },
  {
    idAgenda: 102,
    eventoId: 2,
    tituloEvento: 'Feria de software libre',
    espacioId: 2,
    nombreEspacio: null,
    fechaInicio: enDias(8),
    fechaFin: enDias(8),
    horaInicio: '09:00',
    horaFin: '14:00',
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
    registros: [{ fecha: enDias(-1), horaEntrada: '10:02', metodo: 'QR' }],
  },
  {
    id: 2,
    eventoId: 1,
    estudianteId: 502,
    estado: 'INSCRITO',
    diasAsistidos: 4,
    diasDelEvento: 4,
    porcentaje: 100,
    porcentajeMinimo: 80,
    cumple: true,
    definitivo: false,
    registros: [{ fecha: enDias(0), horaEntrada: '10:05', metodo: 'MANUAL' }],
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

const RESUMENES: Resumen[] = EVENTOS.map((e) => ({
  eventoId: e.idEvento,
  totalAsistentes: e.idEvento === 1 ? 2 : 0,
}))

const ASISTENCIAS: Asistencia[] = [
  {
    idAsistencia: 1,
    inscripcionId: 1,
    eventoId: 1,
    estudianteId: 501,
    fecha: enDias(-1),
    fechaHoraEntrada: `${enDias(-1)}T10:02:00`,
    metodoValidacion: 'QR',
    asistio: true,
  },
  {
    idAsistencia: 2,
    inscripcionId: 2,
    eventoId: 1,
    estudianteId: 502,
    fecha: enDias(0),
    fechaHoraEntrada: `${enDias(0)}T10:05:00`,
    metodoValidacion: 'MANUAL',
    asistio: true,
  },
]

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

  mock.onGet(/\/api\/agenda\/buscar/).reply((config) => {
    const titulo = String(config.params?.evento ?? '').toLowerCase()
    return [200, AGENDAS.filter((a) => (a.tituloEvento ?? '').toLowerCase().includes(titulo))]
  })
  mock.onGet(/\/api\/agenda\/\d+$/).reply((config) => {
    const id = Number(config.url?.split('/').pop())
    const agenda = AGENDAS.find((a) => a.idAgenda === id)
    return agenda ? [200, agenda] : [404, { mensaje: 'Programación no encontrada' }]
  })
  mock.onGet(/\/api\/asistencia\/evento\/\d+$/).reply((config) => {
    const id = Number(config.url?.split('/').pop())
    return [200, ASISTENCIAS.filter((a) => a.eventoId === id)]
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

  mock.onAny().reply(404, { mensaje: 'Modo datos de prueba: esta acción no está simulada' })
}
