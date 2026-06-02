import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from './client'
import type { Quest, UserProgress, ValidationResult } from '../types'

export async function generateQuests(): Promise<Quest[]> {
  const data = await apiFetch<{ quests: Quest[] }>('/quest/generate', { method: 'POST' })
  return data.quests
}

export async function getQuests(): Promise<Quest[]> {
  const data = await apiFetch<{ quests: Quest[] }>('/quest/list')
  return data.quests
}

export async function submitQuest(id: string, answer: string): Promise<ValidationResult> {
  return apiFetch<ValidationResult>(`/quest/${id}/submit`, {
    method: 'POST',
    body: JSON.stringify({ quest_id: id, answer }),
  })
}

export async function getProgress(): Promise<UserProgress> {
  return apiFetch<UserProgress>('/quest/progress')
}

export function useQuests() {
  return useQuery({ queryKey: ['quests'], queryFn: getQuests })
}

export function useProgress() {
  return useQuery({ queryKey: ['progress'], queryFn: getProgress })
}

export function useGenerateQuests() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: generateQuests,
    onSuccess: (quests) => {
      qc.setQueryData(['quests'], quests)
      void qc.invalidateQueries({ queryKey: ['progress'] })
    },
  })
}

export function useSubmitQuest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, answer }: { id: string; answer: string }) => submitQuest(id, answer),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['quests'] })
      void qc.invalidateQueries({ queryKey: ['progress'] })
    },
  })
}
