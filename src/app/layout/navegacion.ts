import { HouseIcon } from 'lucide-react'
import type { EntradaNav } from '@/shared/components/nav-main'

/**
 * Entradas del menu lateral. Solo lleva rutas que ya existen en la app.
 * PENDIENTE: modulos por rol (eventos, agenda, asistencia...) segun la propuesta de
 * docs/PROPUESTA-ROLES.md de la rama feature/pantallas-eventos-agenda-asistencia, cuando sus
 * pantallas se integren.
 */
export const NAVEGACION: EntradaNav[] = [{ titulo: 'Inicio', ruta: '/', icono: HouseIcon }]
