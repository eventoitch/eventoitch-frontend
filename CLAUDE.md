# eventoitch-frontend

Frontend de EventoITCH. Hereda las reglas del `CLAUDE.md` de la raiz del workspace
(sin commits ni push, sin emojis, espanol, no inventar, verificar antes de terminar).

## Reglas obligatorias del frontend

1. **Skills siempre.** Antes de escribir o cambiar codigo del frontend, cargar `ub-mode` (codigo limpio)
   y `frontend-design:frontend-design` (diseno de UI). Sin excepciones, aunque el cambio sea pequeno.
2. **shadcn primero.** Toda UI se construye con componentes de shadcn/ui. Antes de escribir un componente,
   revisar si existe en shadcn y agregarlo con `npx shadcn@latest add <componente>`.
3. **Componentes propios solo cuando hacen falta.** Si shadcn no lo cubre, o la misma composicion se repite
   en dos o mas lugares, crear un componente propio que componga los de shadcn y reutilizarlo.
   - Reutilizable sin logica de negocio: `src/shared/components/`.
   - Propio de un dominio: `src/features/<feature>/components/`.
4. **No editar a mano `src/shared/ui/`.** Ahi viven los componentes generados por shadcn; se
   personalizan con variantes o envolviendolos en `shared/components/`, no modificando el archivo.
5. **Capas `app -> features -> shared`.** Las valida ESLint; otra feature se importa solo desde su
   `index.ts`. Ver README.md.
6. **Tokens no se guardan en el navegador.** El access token vive solo en memoria (`shared/api/tokenStore`);
   nunca `localStorage` ni `sessionStorage` (ADR-0002 en eventoitch-docs).
7. **Verificar.** `npm run lint`, `npm test` y `npm run build` en verde antes de dar algo por terminado.

## shadcn: seguir la documentacion

Fuente de verdad: https://ui.shadcn.com/docs (version para LLM: https://ui.shadcn.com/llms.txt).
Antes de usar un componente, leer su pagina (`/docs/components/<nombre>.md`).

- **Instalacion:** preset `nova` (estilo `radix-nova`), base y tema `neutral`, iconos `lucide-react`.
  Fuente Inter (`@fontsource-variable/inter`, `--font-sans` en `src/index.css`).
- **Ubicacion:** alias de `components.json` en `src/shared` (`ui`, `components`, `lib`, `hooks`).
  Al copiar ejemplos de la doc, cambiar `@/components/ui/...` por `@/shared/ui/...`.
  Si `shadcn init` regresa los alias a los de por defecto, restaurarlos y mover lo generado.
- **`src/shared/ui/` es codigo generado:** no se edita ni se formatea (esta en `.prettierignore`), para que
  `npx shadcn@latest add <componente> --overwrite` lo deje identico a la CLI.
- **Tema:** tokens de `src/index.css` tal como los genera shadcn (`:root` y `.dark`); se usan con clases
  semanticas (`bg-background`, `text-muted-foreground`...). Tokens nuevos segun /docs/theming.
- **Modo oscuro:** `ThemeProvider` y `ModeToggle` copiados de /docs/dark-mode/vite
  (`shared/components/theme-provider.tsx`, `mode-toggle.tsx`). La preferencia de tema si se guarda en
  `localStorage` (`vite-ui-theme`); la regla 6 aplica solo a tokens.
- **Formularios:** patron de /docs/forms/react-hook-form: `Controller` + `Field data-invalid` +
  `FieldLabel htmlFor={field.name}` + control con `aria-invalid` + `FieldError errors={[fieldState.error]}`.
  Radio group como "choice card" (`FieldLabel` > `Field orientation="horizontal"`).
- **Botones con carga:** `<Spinner data-icon="inline-start" />` dentro del `Button` (/docs/components/spinner).
- **Bloques:** se instalan con `npx shadcn@latest add <bloque>` y se adaptan en la feature que los usa.
  Login y registro: `login-04` y `signup-04` en `features/auth/components/`, con el layout, la pagina
  contenedora tal como los da la CLI; solo cambian textos (espanol), la conexion al backend y la
  imagen de la columna derecha (WebP de 900 px de ancho: `public/panel-login.webp` en login,
  `public/panel-auth.webp` en registro). Sin login social,
  recuperacion de contrasena ni terminos mientras el backend no los tenga.
- **Paso entre login y registro:** View Transitions de React Router (`<Link viewTransition>`) con
  `EnlacePanel` (`features/auth/components/enlace-panel.tsx`), que marca la direccion; el
  deslizamiento esta en `src/index.css` y se apaga con `prefers-reduced-motion`.
- **Layout de la app:** bloque `sidebar-07` (menu lateral que se colapsa a iconos). La pagina del
  bloque es `src/app/layout/app-layout.tsx` (layout de las rutas privadas, con `Outlet`) y su
  `AppSidebar` esta en `src/app/layout/app-sidebar.tsx`. `NavMain` queda en `shared/components` con
  enlaces de React Router; `NavUser` en `features/auth` porque usa la sesion. Sin `TeamSwitcher` ni
  `NavProjects` (EventoITCH no tiene equipos ni proyectos). Las entradas del menu salen de la
  matriz de modulos (ver "Menu por rol") y el titulo del breadcrumb en el `handle` de cada ruta
  (`{ titulo }`). `TooltipProvider` envuelve la app en `main.tsx` y los helpers de prueba.
- **Rutas:** `/` es el catalogo publico de eventos (`PublicLayout`, se ve con o sin sesion) y el area
  con sesion vive bajo `/panel` (`AppLayout` con el menu lateral). Constantes en
  `src/shared/config/rutas.ts` (`RUTAS_APP`); tras iniciar sesion o registrarse se entra al panel.
- **Catalogo:** feature `eventos` sobre `GET /eventos/buscar` (publico en ms-eventos). El servicio no
  filtra por fecha ni pagina: `lib/catalogo.ts` deja los eventos presentes y futuros, los ordena,
  busca y filtra por fecha en el cliente. `agendas: null` significa que ms-eventos no pudo consultar
  a ms-agenda: el evento se muestra con "Fecha por confirmar".
- **Catalogo (diseno):** portada con el proximo evento (`components/portada.tsx`), barra de filtros
  (busqueda con `InputGroup`, periodos con `ToggleGroup`, Date Picker = `Popover` + `Calendar` con
  locale `es`, `Switch` de aire libre), eventos agrupados por mes y "Agregar a mi calendario" (.ics) con
  toast. El fondo de la portada es un `Carousel` de shadcn (Embla, plugins autoplay y fade) con las
  imagenes de `lib/imagenes-portada.ts` y controles propios en espanol.
- **Imagenes:** en `public/` solo WebP optimizado (`sips -Z` + `cwebp`, ~1200 px); los originales
  de Gemini no se suben porque `public/` se copia entero al build.
- **Toasts:** `sonner` de shadcn a traves de `shared/components/toaster.tsx`, que le pasa el tema de
  nuestro `ThemeProvider` (el generado usa `next-themes`). Se usa `toast` de `sonner`.
- **Detalle de evento:** `/eventos/:id` publico (`EventoDetallePage`): cabecera con imagen
  (`imagenDeEvento`: al aire libre o interior, estable por id), descripcion, todas las programaciones y
  tarjeta de inscripcion. Las tarjetas del catalogo enlazan con un `::after` que cubre la tarjeta.
- **Inscripciones:** feature `inscripciones` sobre ms-inscripciones (`POST /inscripciones`,
  `GET /inscripciones/estudiante/{id}`, `DELETE /inscripciones/{id}`). `InscripcionEvento`: sin sesion
  manda al login con `state.desde`; solo ESTUDIANTE, INVITADO y DOCENTE se inscriben; el servicio valida
  cupo, fechas y traslapes y el front muestra su respuesta (toast segun el estado).
- **Menu por rol:** `src/app/modulos/modulos.ts` es la matriz de modulos (de la propuesta de roles del
  equipo). El menu lateral muestra solo los modulos del rol, agrupados y sin grupos vacios. Si se abre
  uno ajeno por URL, `PantallaModulo` no monta su pantalla y muestra "No tienes acceso a este modulo"
  con el rol al que corresponde; el backend valida igual cada accion. Los que no tienen pantalla
  (`pendiente`) muestran "En construccion". Las rutas del panel se generan de la matriz; las pantallas
  hechas se registran en `PANTALLAS` de `router.tsx`. El inicio (`App.tsx`) muestra accesos a los
  modulos del rol. Para cambiar un permiso se edita una linea de la matriz; el backend valida igual.
- **Gestion de inscripciones:** `InscripcionesGestionPage` (ORGANIZADOR y ADMINISTRADOR) sobre
  `GET /inscripciones/evento/{id}`, `PUT /inscripciones/{id}` (`{ estado }`, solo INSCRITO o
  EN_LISTA_ESPERA) y `DELETE /inscripciones/{id}`. El nombre de cada participante sale de
  `useUsuario` (feature `usuarios`, `GET /usuarios/{id}`); si el rol no puede consultarlo se muestra el id.
- **Categorias:** feature `categorias` (ADMINISTRADOR) sobre ms-categorias: `GET /categorias`,
  `GET /categorias/eliminadas`, `POST`, `PUT /categorias/{id}` y `DELETE` (borrado logico). Reactivar
  es volver a hacer `POST` con el mismo nombre: el servicio recupera la categoria con su id.
- **Constancias:** feature `constancias` (participantes) sobre ms-constancias. No hay consulta por
  usuario: `GET /constancias` y se filtra por `estudianteId`. Se piden con `POST /constancias`
  (`{ eventoId, estudianteId }`) para eventos FINALIZADOS con inscripcion INSCRITO; el servicio decide
  la plantilla y valida la asistencia. El PDF (`GET /constancias/{id}/pdf`) se baja como Blob.
- **Dependencias entre features:** `inscripciones` usa `eventos`, no al reves: el detalle de evento
  recibe la tarjeta de inscripcion por prop (`accionInscripcion`) desde el router.
- **Formularios compartidos:** `src/shared/lib/formularios.ts` tiene las reglas que se repiten
  (`textoRequerido`, `telefonoOpcional`), la nota de obligatorios y `marcarErroresDeCampo` para los
  errores por campo del servidor. Las reglas siguen a los DTO del backend.
- **Perfil:** modal `PerfilDialog` (feature `usuarios`) sobre `GET/PATCH /usuarios/me` y la
  fotografia (`PUT/GET /usuarios/{id}/fotografia`, descargada como Blob porque pide token). Se abre
  desde "Mi perfil" del menu de la cuenta: `AppSidebar` le pasa a `NavUser` las `acciones` y
  controla el modal. El menu lateral comparte la cache del perfil (`useCuentaActual`).
- **Usuarios y roles:** `/panel/usuarios`, solo ADMINISTRADOR (`UsuariosAdminPage`, feature
  `usuarios`). Tabla paginada en el servidor (10, `sort=apellidos,asc`), un buscador que decide el
  filtro (`lib/busqueda.ts`: con "@" correo, con digitos numero de control, si no nombre), filtro por
  rol y por estado. Alta de cualquier rol con contrasena inicial (`POST /usuarios` y luego
  `PUT /auth/credenciales`), edicion, asignar contrasena, baja y reactivacion. El administrador no
  puede quitarse el rol ni darse de baja (el front lo oculta y ms-usuarios responde 409).
- **Alerta de clima:** `/panel/clima`, ORGANIZADOR y ADMINISTRADOR (feature `clima` sobre
  ms-clima, `/consultas-clima`). `lib/programaciones.ts` deja los horarios de eventos al aire libre
  dentro de los 16 dias de pronostico; cada tarjeta muestra la ultima consulta del evento solo si es
  del mismo dia y hora, y "Consultar clima" la pide de nuevo (ms-clima reutiliza una de hace menos
  de 30 min). Sin ubicacion: el servicio usa la del instituto.
  Con riesgo, ms-clima pasa el evento a EN_RIESGO en ms-eventos y la tarjeta muestra "Decidir"
  (`DecisionDialog`, escenario 4): Mantener, Reprogramar o Cancelar sobre esa programacion
  (`PUT /eventos/{id}/decision`, `useDecidirEvento` en la feature `eventos`). "Cambiar ubicacion"
  queda deshabilitado hasta que exista ms-espacios.
- **Mi codigo QR:** `/panel/mi-qr`, ESTUDIANTE e INVITADO (feature `qr` sobre ms-qr, `/codigos-qr`). Un pase por
  inscripcion INSCRITO de eventos proximos (`clasificarInscripciones` de `inscripciones`). Cada pase
  pide `GET /codigos-qr/inscripciones/{id}` (404 = sin codigo) y genera con `POST /codigos-qr`
  (`{ inscripcionId }`), que invalida el anterior: por eso "Generar uno nuevo" pide confirmar. El
  codigo vence al terminar su programacion (se puede pedir otro) y, ya usado, ms-qr no da otro. La
  imagen va sobre fondo blanco en ambos temas para que el lector la lea.
- **Despliegue (Cloudflare Workers):** `wrangler.jsonc` sirve `dist` como SPA y manda `/api/*` a
  `worker/index.ts`, que lo reenvia al gateway (`GATEWAY_URL`) desde el mismo dominio por la cookie del
  refresh (ADR-0002). Quita el header `Origin`: con el, el gateway trata la peticion como CORS y responde
  403. Node 22 por `.node-version`. Conectado desde la organizacion de GitHub (Workers Builds:
  `npm run build` y `npx wrangler deploy`); el nombre del Worker debe ser `eventoitch-frontend`.
- **`src/shared/hooks/` tambien es codigo generado** (`use-mobile`): fuera de Prettier y con
  override de ESLint, igual que `src/shared/ui/`.
- **Logo:** `shared/components/logo.tsx` (gafete con patron de QR, `currentColor`, mascara con
  `useId` para no chocar si hay varios). Mismo dibujo en `public/favicon.svg` (cambia con el tema del
  sistema) y `public/apple-touch-icon.png` (180 px). Concepto generado con Gemini y redibujado en SVG.
- **Sin piezas de diseno propias** (logos, paneles, envoltorios) salvo que el usuario las pida.
