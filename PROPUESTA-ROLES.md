# Propuesta de rediseño por roles

Rama `propuesta/rediseno-por-roles` (sale de `feature/base-diseno-sin-login`). **Es solo una
propuesta**: el login se hace en otra rama y otra persona lo conecta a este front.

## Requisitos de la maestra (pizarrón)

| Rol                                | Puede                                                                                                                                                                                                                                                                                                                   |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Público (localhost, sin loguearse) | Ver todos los eventos presentes y futuros                                                                                                                                                                                                                                                                               |
| Estudiante                         | 1 Ver/descargar QR · 2 Consultar eventos presentes y futuros (búsqueda por fecha o nombre) · 3 Ver/descargar constancias si cumple el % de asistencia · 4 Ver su asistencia a eventos inscritos · 5 Notificaciones · 6 Inscribirse a uno o varios eventos (valida fecha y hora)                                         |
| Invitado                           | Solicitar inscripción (falta autorización del organizador) · Consultar eventos presentes y futuros · 3 constancias · 5 notificaciones                                                                                                                                                                                   |
| Docente                            | Buscar/ver asistencia de alumnos por alumno o por evento · si participa en un evento: 3 constancias y 5 notificaciones                                                                                                                                                                                                  |
| Organizador                        | Define el % de asistencia para la constancia · CRUD eventos, agenda e inscripciones · Detalle de cada inscrito (QR, asistencias) · Asistencia manual (abre 30 min antes, cierra al finalizar) · Alerta de clima · Enviar notificaciones si no son automáticas · Reportes · Autoriza inscripción de invitados y docentes |
| Administrador                      | Todo: lugares, categorías, usuarios · Cambio de roles                                                                                                                                                                                                                                                                   |

Pendiente de aclarar con la maestra: la nota de tablas (inscritos con columna de estado, tabla
de estados con _Aceptado_ / _Rechazado_) sugiere que la inscripción lleva un estado.

## Qué cambia en el front

- `src/roles/roles.ts`: tipo `Rol` (igual que `Usuario.tipoUsuario` + `PUBLICO`).
- `src/roles/RolProvider.tsx` + `useRol.ts`: el rol actual. **Es el único punto de unión con la
  sesión**: quien conecte el login reemplaza el estado por el `tipoUsuario` del usuario autenticado
  (y `PUBLICO` sin sesión). Hoy lo da un selector «Ver como (propuesta)» en el pie del menú.
- `src/app/modulos.ts`: cada módulo declara `roles`, `grupo` y `descripcion`. El menú, el inicio y
  las rutas salen de esa lista; para cambiar un permiso se edita una línea.
- `src/roles/RutaPorRol.tsx`: ruta sin permiso redirige a la entrada del rol.
- Menú agrupado: Principal · Mi actividad · Gestión · Administración.
- Inicio por rol: tarjetas de acceso; organizador y admin conservan el resumen de eventos/usuarios.

## Matriz de módulos

| Módulo                    | Púb. | Est. | Inv. | Doc. | Org. | Adm. | Estado                        |
| ------------------------- | :--: | :--: | :--: | :--: | :--: | :--: | ----------------------------- |
| Eventos (catálogo)        |  ✔   |  ✔   |  ✔   |  ✔   |  ✔   |  ✔   | existe                        |
| Mis inscripciones         |      |  ✔   |  ✔   |  ✔   |      |      | Hace falta                    |
| Mi asistencia             |      |  ✔   |      |      |      |      | Hace falta                    |
| Mi código QR              |      |  ✔   |      |      |      |      | Hace falta (ms-qr)            |
| Constancias               |      |  ✔   |  ✔   |  ✔   |      |      | Hace falta                    |
| Notificaciones            |      |  ✔   |  ✔   |  ✔   |  ✔   |      | Hace falta                    |
| Asistencia                |      |      |      |  ✔   |  ✔   |  ✔   | existe                        |
| Agenda                    |      |      |      |      |  ✔   |  ✔   | existe                        |
| Inscripciones (autorizar) |      |      |      |      |  ✔   |  ✔   | Hace falta                    |
| Reportes                  |      |      |      |      |  ✔   |  ✔   | Hace falta                    |
| Alerta de clima           |      |      |      |      |  ✔   |  ✔   | Hace falta                    |
| Usuarios y roles          |      |      |      |      |      |  ✔   | existe (falta cambio de rol)  |
| Lugares                   |      |      |      |      |      |  ✔   | Hace falta (ms-espacios)      |
| Categorías                |      |      |      |      |      |  ✔   | Hace falta (solo lectura hoy) |

## Restricciones dentro de las pantallas

Solo organizador y administrador gestionan; el resto solo consulta (`gestiona(rol)` en `roles.ts`).

| Pantalla         | Sin permiso de gestión                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------- |
| Eventos (lista)  | Sin «Nuevo evento» ni menú de acciones (editar, agregar fecha, riesgo, finalizar, eliminar) |
| Evento (detalle) | Sin editar datos/cupo, sin agregar programaciones, sin decisión ni finalizar                |
| Asistencia       | El docente solo consulta: sin «Registrar asistencia», corregir ni eliminar registros        |
| Agenda           | Ruta solo para organizador y administrador                                                  |

## Verificador de fechas

`src/features/eventos/vencimiento.ts`. Un evento cuya última programación ya pasó (fecha final y
hora final) se **muestra como Finalizado** para cualquier rol. Además, mientras un organizador o
admin usa el front, `FinalizadorAutomatico` lo finaliza en el servidor (una vez por evento y
sesión; si el servidor lo rechaza solo queda la vista). **Pendiente en backend:** una tarea
programada en ms-eventos que finalice por fecha; el front no puede hacerlo si nadie lo abre.

## Pendiente

El backend debe validar los permisos: ocultar en el front no es seguridad.
