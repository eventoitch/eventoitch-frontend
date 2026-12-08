import { useQuery } from '@tanstack/react-query'
import { listarEspacios } from '../api/espaciosApi'

export function useEspacios() {
  return useQuery({ queryKey: ['espacios'], queryFn: listarEspacios, retry: false })
}
