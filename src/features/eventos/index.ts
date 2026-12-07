export { CatalogoPage } from './pages/CatalogoPage'
export { EventoDetallePage, type DatosInscripcion } from './pages/EventoDetallePage'
export { BloqueFecha } from './components/bloque-fecha'
export { eventoAbierto, eventosDelDia, hoyLocal, proximaDe } from './lib/catalogo'
export { fechaCompleta, horario } from './lib/formato'
export { useEventos } from './queries/useEventos'
export { SelectorFecha } from './components/selector-fecha'
export type { DecisionEvento } from './api/eventosApi'
export { eventoAbierto, hoyLocal, proximaDe } from './lib/catalogo'
export { fechaCompleta, horario } from './lib/formato'
export { useDecidirEvento, useEventos } from './queries/useEventos'
export type { Agenda, Evento } from './types/evento'
export { GestionEventosPage } from './pages/GestionEventosPage'
export {
  CambiarLugarDialog,
  ProgramacionDialog,
  ReprogramarDialog,
  type ValoresProgramacion,
} from './components/programacion-dialogs'
export { useDecidirEvento } from './queries/useGestionEventos'
