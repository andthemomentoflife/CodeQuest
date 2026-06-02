import { useQuery } from '@tanstack/react-query'
import { apiFetch } from './client'
import type { GameWorld } from '../types'

export async function getWorld(): Promise<GameWorld> {
  return apiFetch<GameWorld>('/world')
}

export function useWorld() {
  return useQuery({ queryKey: ['world'], queryFn: getWorld })
}
