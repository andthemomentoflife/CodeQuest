import { useMutation } from '@tanstack/react-query'
import { apiFetch } from './client'
import type { GameWorld } from '../types'

export async function analyzeProject(projectPath: string): Promise<GameWorld> {
  return apiFetch<GameWorld>('/analyze', {
    method: 'POST',
    body: JSON.stringify({ project_path: projectPath }),
  })
}

export function useAnalyze() {
  return useMutation({ mutationFn: analyzeProject })
}
