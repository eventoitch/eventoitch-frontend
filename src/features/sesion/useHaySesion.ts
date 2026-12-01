import { useSyncExternalStore } from 'react'
import { tokenStore } from '../../auth/tokenStore'

export const useHaySesion = () =>
  useSyncExternalStore(tokenStore.subscribe, () => tokenStore.get() !== null)
