import { useMutation } from '@tanstack/react-query'
import { API_BASE, apiFetch } from './client'
import type { Message } from '../types'

export function streamNPCDescription(
  regionId: string,
  onChunk: (text: string) => void,
  onDone: () => void,
  onError?: (message: string) => void,
): () => void {
  const controller = new AbortController()

  void (async () => {
    try {
      const res = await fetch(`${API_BASE}/npc/${regionId}/description`, {
        signal: controller.signal,
      })
      if (!res.ok) {
        const text = await res.text().catch(() => res.statusText)
        onError?.(`서버 오류 ${res.status}: ${text}`)
        onDone()
        return
      }
      if (!res.body) {
        onError?.('스트리밍 응답을 받을 수 없습니다.')
        onDone()
        return
      }
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        onChunk(decoder.decode(value, { stream: true }))
      }
      onDone()
    } catch (e) {
      if (e instanceof Error && e.name !== 'AbortError') {
        onError?.(e.message)
        onDone()
      }
    }
  })()

  return () => controller.abort()
}

interface ChatResponse {
  response: string
}

export async function chatWithNPC(
  regionId: string,
  message: string,
  history: Message[],
): Promise<ChatResponse> {
  return apiFetch<ChatResponse>(`/npc/${regionId}/chat`, {
    method: 'POST',
    body: JSON.stringify({ user_message: message, history }),
  })
}

export function useNPCChat(regionId: string) {
  return useMutation({
    mutationFn: ({ message, history }: { message: string; history: Message[] }) =>
      chatWithNPC(regionId, message, history),
  })
}
