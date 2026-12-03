# Propuesta de rediseño por roles

El código de esta propuesta vive en la rama `feature/base-diseno-sin-login` (no está en esta
rama). **Es solo una propuesta**: el login se hace en otra rama y otra persona lo conecta a este front.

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

## Siguiente paso (no incluido)

Dentro de las pantallas existentes, ocultar acciones según el rol (por ejemplo «Nuevo evento»,
editar y cancelar solo para organizador/admin; en Asistencia, el docente solo consulta). Hoy solo
`/eventos/nuevo` está protegido. **El backend debe validar los permisos**: ocultar en el front no
es seguridad.
