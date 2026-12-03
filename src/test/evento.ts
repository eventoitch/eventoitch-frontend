import type { Evento } from '../features/eventos/api'

export const evento = (cambios: Partial<Evento> = {}): Evento => ({
  idEvento: 1,
  titulo: 'Feria de ciencias',
  descripcion: 'Anual',
  categoriaId: 2,
  organizadorId: 3,
  cupoMaximo: 100,
  esAlAireLibre: false,
  estado: 'PROGRAMADO',
  porcentajeAsistenciaMinimo: null,
  ciclo: '2027-1',
  agendas: [
    {
      idAgenda: 10,
      espacioId: 4,
      nombreEspacio: 'Auditorio',
      fechaInicio: '2027-03-01',
      fechaFin: '2027-03-02',
      horaInicio: '09:00:00',
      horaFin: '11:00:00',
    },
  ],
  ...cambios,
})
