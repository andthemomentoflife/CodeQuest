import { useCallback, useEffect, useRef, useState } from 'react'
import { streamNPCDescription, useNPCChat } from '../api/npc'
import type { Message, Region } from '../types'
import { ChatInput } from './ChatInput'
import { MarkdownText } from './MarkdownText'

interface NPCDialogProps {
  region: Region
  onClose: () => void
  onBack: () => void
  initialMessage?: string
}

export function NPCDialog({ region, onClose, onBack, initialMessage }: NPCDialogProps) {
  const [intro, setIntro] = useState('')
  const [introLoading, setIntroLoading] = useState(true)
  const [introError, setIntroError] = useState<string | null>(null)
  const [history, setHistory] = useState<Message[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)
  const chatMutation = useNPCChat(region.id)
  const initialSent = useRef(false)

  useEffect(() => {
    setIntro('')
    setIntroLoading(true)
    setIntroError(null)
    setHistory([])
    initialSent.current = false
    const stop = streamNPCDescription(
      region.id,
      (chunk) => setIntro((prev) => prev + chunk),
      () => setIntroLoading(false),
      (err) => {
        setIntroError(err)
        setIntroLoading(false)
      },
    )
    return stop
  }, [region.id])

  // 인트로가 끝나면 initialMessage 자동 전송
  useEffect(() => {
    if (!introLoading && initialMessage && !initialSent.current && !introError) {
      initialSent.current = true
      handleSend(initialMessage)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [introLoading])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history, chatMutation.isPending])

  const handleSend = useCallback(
    (message: string) => {
      const prevHistory = history
      setHistory((h) => [...h, { role: 'user', content: message }])
      chatMutation.mutate(
        { message, history: prevHistory },
        {
          onSuccess: (data) => {
            setHistory((h) => [...h, { role: 'assistant', content: data.response }])
          },
        },
      )
    },
    [history, chatMutation],
  )

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onBack}
            className="text-gray-400 hover:text-white text-sm shrink-0"
            title="파일 목록으로"
          >
            ←
          </button>
          <span className="font-bold truncate">
            {region.emoji} {region.name}
          </span>
          <span className="text-xs text-yellow-400 shrink-0">{region.npc_name}</span>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white text-lg leading-none shrink-0 ml-2">
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {introError ? (
          <div className="bg-red-950 border border-red-800 rounded-lg p-3">
            <p className="text-red-400 text-sm font-medium mb-1">LLM 연결 실패</p>
            <p className="text-red-300 text-xs font-mono break-all">{introError}</p>
            <p className="text-gray-500 text-xs mt-2">
              .env의 BASE_URL과 vLLM 서버 상태를 확인하세요.
            </p>
          </div>
        ) : (
          <div className="text-sm text-gray-300 bg-gray-800 rounded-lg p-3">
            <MarkdownText>{intro || (introLoading ? '​' : '(응답 없음)')}</MarkdownText>
            {introLoading && <span className="animate-pulse">▌</span>}
          </div>
        )}

        {history.map((msg, i) => (
          <div
            key={i}
            className={`text-sm rounded-lg px-3 py-2 ${
              msg.role === 'user' ? 'bg-blue-900 ml-8' : 'bg-gray-700 mr-8'
            }`}
          >
            <span className="text-xs text-gray-400 block mb-1">
              {msg.role === 'user' ? '나' : region.npc_name}
            </span>
            {msg.role === 'user' ? (
              <span className="whitespace-pre-wrap">{msg.content}</span>
            ) : (
              <MarkdownText>{msg.content}</MarkdownText>
            )}
          </div>
        ))}

        {chatMutation.isPending && (
          <div className="text-sm text-gray-400 bg-gray-700 rounded-lg px-3 py-2 mr-8">
            <span className="text-xs text-gray-500 block mb-0.5">{region.npc_name}</span>
            <span className="animate-pulse">생각하는 중...</span>
          </div>
        )}

        {chatMutation.isError && (
          <div className="bg-red-950 border border-red-800 rounded-lg px-3 py-2">
            <p className="text-red-400 text-xs">
              응답 오류: {chatMutation.error.message}
            </p>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="px-4 py-3 border-t border-gray-700 shrink-0">
        <ChatInput
          onSend={handleSend}
          disabled={introLoading || chatMutation.isPending}
        />
      </div>
    </div>
  )
}
