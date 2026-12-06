/** Ciclos escolares: ms-eventos guarda `AAAA-1` (enero a julio) o `AAAA-2` (agosto a diciembre). */
export const cicloDeFecha = (iso: string) =>
  `${iso.slice(0, 4)}-${Number(iso.slice(5, 7)) <= 7 ? 1 : 2}`
