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

## shadcn

- Configuracion en `components.json`: estilo `radix-nova`, iconos `lucide-react`, utilidades `cn`.
- Los alias ya apuntan a `shared/`: `shadcn add` escribe en `src/shared/ui/`.
- Tema (colores y tipografia) en `src/index.css`. PENDIENTE: definir la identidad visual de EventoITCH.
