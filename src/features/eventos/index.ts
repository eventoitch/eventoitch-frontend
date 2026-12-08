export { CatalogoPage } from './pages/CatalogoPage'
export { EventoDetallePage, type DatosInscripcion } from './pages/EventoDetallePage'
export { BloqueFecha } from './components/bloque-fecha'
export { eventoAbierto, eventosDelDia, hoyLocal, proximaDe } from './lib/catalogo'
export { fechaCompleta, horario } from './lib/formato'
export { useCategorias } from './queries/useGestionEventos'
export { useEventos } from './queries/useEventos'
export { SelectorFecha } from './components/selector-fecha'
export type { Agenda, Evento } from './types/evento'
export type { Decision } from './schemas/eventoSchema'
export { GestionEventosPage } from './pages/GestionEventosPage'
export {
  CambiarLugarDialog,
  ProgramacionDialog,
  ReprogramarDialog,
  type ValoresProgramacion,
} from './components/programacion-dialogs'
export { useDecidirEvento } from './queries/useGestionEventos'
export { partesFecha } from './lib/formato'
