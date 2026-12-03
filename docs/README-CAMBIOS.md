# Cambios del front y pendientes

Resumen de la rama `feature/pantallas-eventos-agenda-asistencia` al 2 de diciembre de 2026.

## Cómo levantarlo

Requiere Node 22.

```bash
nvm use
npm install
npm run dev:prueba   # datos de prueba, sin microservicios
npm run dev          # contra el API Gateway (VITE_GATEWAY_URL, por defecto http://localhost:8080)
npm run dev:lectura  # datos de producción, solo lectura (GET), vía Eureka
```

`dev:lectura` necesita las variables `EUREKA_USER` y `EUREKA_PASSWORD` del servidor Eureka del
equipo, y un token pegado en el pie del menú (ver la siguiente sección).

El rol se elige en el selector «Ver como (propuesta)» del menú. Sin elegir nada se entra como
Público.

## Generar un token (JWT) de prueba

Eventos, Agenda y Asistencia piden un access token. El script `generar-token.py` está en el
repositorio `eventoitch-docs`, carpeta `postman/` (al escribir esto, en la rama
`docs/postman-eureka-produccion`; todavía no está en `main`).

Requisitos: Python 3, Google Cloud CLI con sesión iniciada (`gcloud auth login`) y acceso al
secreto `jwt-secret` del proyecto `eventoitch`.

Desde la carpeta `eventoitch-docs/postman`:

```bash
JWT_SECRET="$(gcloud secrets versions access latest --secret=jwt-secret --project=eventoitch)" python3 generar-token.py
```

- Copia la línea que imprime y pégala en «Pega el access token» (modo `dev:lectura`) o en la
  variable `token` de Postman.
- Dura 1 hora. Al vencer, las peticiones responden 401: genera otro.
- En el front se guarda solo en memoria: al recargar la página hay que pegarlo de nuevo.
- El rol del token es `ADMIN` por defecto; se cambia anteponiendo `ROL=...` al comando. El selector
  «Ver como» del front es independiente del rol del token.
- Sin `gcloud`: `python3 generar-token.py` pide el secreto sin mostrarlo.
- **No guardes el token ni el secreto en un commit, un archivo del repo o un chat.**
- Sirve para probar los servicios, no el login de `ms-autenticacion`.

## Cambios realizados

### Base de la aplicación

- App con React, TypeScript y Vite; cliente HTTP con token solo en memoria.
- Pantallas de Eventos, Agenda y Asistencia, con componentes shadcn/ui.
- Diseño con barra lateral y tarjetas de resumen, sin login (la sesión va en otra rama).
- Pantalla de Usuarios y catálogo de categorías desde `ms-categorias` (selector y nombre en lugar
  del id).
- Modo de datos de prueba (`dev:prueba`) y modo lectura contra producción (`dev:lectura`) con
  página «Pruebas API».

### Roles

- Menú, rutas e inicio según el rol (Público, Estudiante, Invitado, Docente, Organizador y
  Administrador). Detalle en [PROPUESTA-ROLES.md](../PROPUESTA-ROLES.md).
- Solo Organizador y Administrador crean y gestionan eventos y usan Agenda.
- Docente, Organizador y Administrador registran asistencia; las correcciones son solo de
  Organizador y Administrador.

### Eventos

- Menú de acciones, filtro por estado, próxima fecha e insignias de estado.
- Ciclo por selección (enero-junio, agosto-diciembre) con el año tomado de la fecha.
- Un evento vencido se muestra como Finalizado; si está abierto por un Organizador o
  Administrador, el front además lo finaliza en el servidor.

### Agenda

- Un solo filtro (evento, espacio y rango de fechas) y una sola lista de programaciones.
- Ver detalle, reprogramar y eliminar desde la lista; consulta de disponibilidad.
- «Nueva reserva» y «Cambiar título» se abren en ventanas. Al elegir el evento, el título se toma
  de la lista.
- Detalle sin datos repetidos: espacio, fechas y horario.

### Asistencia

- Pestañas «Hoy», «Por evento» y «Por estudiante».
- «Hoy»: eventos del día y registro por inscrito.
- Registro manual o QR en una ventana, por evento y estudiante o por número de inscripción. Ya no
  pide fecha: el servidor solo acepta el día en curso.
- Avance con barras, resultado (cumple / no cumple) y días marcados.
- Corrección y eliminación de registros.

### Diseño general

- Más espacio entre bloques, fechas legibles y tablas de Agenda e inscritos apiladas en móvil.

## Funciones por implementar

### Sesión y permisos

- [ ] Login con `ms-autenticacion` y conectar el rol real en `src/roles/RolProvider.tsx`. Las
      pantallas de sesión existen en `src/features/sesion/` pero no están montadas, y sus pruebas
      están omitidas.
- [ ] Validar los permisos en el backend: ocultar botones en el front no es seguridad.
- [ ] Cambio de rol desde «Usuarios y roles».

### Pantallas que hoy muestran «Hace falta»

| Módulo            | Qué falta                                                              |
| ----------------- | ---------------------------------------------------------------------- |
| Mis inscripciones | Servicio de inscripciones y su estado (aceptada, rechazada, en espera) |
| Inscripciones     | CRUD y autorización de invitados y docentes                            |
| Mi asistencia     | Usar el id del usuario de la sesión sobre `ms-asistencia`              |
| Mi código QR      | Pantalla sobre `ms-qr`: ver y descargar                                |
| Constancias       | Generar y descargar el PDF (el porcentaje ya lo da `ms-asistencia`)    |
| Notificaciones    | Servicio de notificaciones                                             |
| Reportes          | Definir los reportes y el endpoint del porcentaje mínimo               |
| Alerta de clima   | Integración con el servicio de clima                                   |
| Lugares           | Pantalla sobre `ms-espacios`                                           |
| Categorías        | CRUD en `ms-categorias` (hoy solo lectura)                             |

### Dentro de las pantallas existentes

- [ ] Elegir espacios por nombre en Agenda (hoy se escribe el id).
- [ ] Mostrar nombres de estudiantes en Asistencia (hoy se muestra el id).
- [ ] Agenda de una persona: `ms-agenda` no tiene esa consulta.
- [ ] Paginación y orden de eventos en el servicio (hoy se hacen en el front).
- [ ] Tarea programada en `ms-eventos` que finalice los eventos vencidos.

### Verificación

- [ ] Probar el rediseño de Agenda y Asistencia contra los servicios reales; se verificó con
      pruebas automáticas y datos de prueba. Las escrituras no se pueden probar en `dev:lectura`.
