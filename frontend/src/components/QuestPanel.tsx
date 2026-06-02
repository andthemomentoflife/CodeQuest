import { useState } from 'react'
import { useGenerateQuests, useProgress, useQuests, useSubmitQuest } from '../api/quest'
import type { Quest, ValidationResult } from '../types'

interface QuestPanelProps {
  onClose: () => void
}

const TYPE_BADGE: Record<string, string> = {
  Beginner: 'bg-green-900 text-green-300',
  Exploration: 'bg-blue-900 text-blue-300',
  Structure: 'bg-purple-900 text-purple-300',
}

const TYPE_KO: Record<string, string> = {
  Beginner: '입문',
  Exploration: '탐험',
  Structure: '구조',
}

export function QuestPanel({ onClose }: QuestPanelProps) {
  const { data: quests } = useQuests()
  const { data: progress } = useProgress()
  const generateMutation = useGenerateQuests()
  const submitMutation = useSubmitQuest()

  const [selected, setSelected] = useState<Quest | null>(null)
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<ValidationResult | null>(null)

  const backToList = () => {
    setSelected(null)
    setAnswer('')
    setResult(null)
  }

  const handleSubmit = () => {
    if (!selected || !answer.trim()) return
    submitMutation.mutate(
      { id: selected.id, answer: answer.trim() },
      { onSuccess: (r) => setResult(r) },
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700 shrink-0">
        <div className="flex items-center gap-3">
          <span className="font-bold">📋 퀘스트</span>
          {progress && (
            <span className="text-yellow-400 text-sm">⭐ {progress.total_xp} XP</span>
          )}
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white text-lg leading-none">
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3">
        {!quests || quests.length === 0 ? (
          <div className="text-center py-8 space-y-4">
            <p className="text-gray-400 text-sm">아직 퀘스트가 없습니다</p>
            {generateMutation.isError && (
              <p className="text-red-400 text-xs">{generateMutation.error.message}</p>
            )}
            <button
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 rounded-lg text-sm font-medium transition-colors"
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending ? '생성 중...' : '퀘스트 생성'}
            </button>
          </div>
        ) : selected ? (
          <div className="space-y-4">
            <button className="text-sm text-gray-400 hover:text-white" onClick={backToList}>
              ← 목록으로
            </button>
            <div>
              <span className={`text-xs px-2 py-0.5 rounded ${TYPE_BADGE[selected.type]}`}>
                {TYPE_KO[selected.type]}
              </span>
              <h3 className="mt-2 font-semibold text-sm">{selected.title}</h3>
              <p className="text-sm text-gray-400 mt-1 leading-relaxed">{selected.description}</p>
              <p className="text-xs text-yellow-500 mt-2">+{selected.xp_reward} XP</p>
            </div>

            {!result ? (
              <div className="space-y-2">
                <input
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  placeholder="파일 경로 또는 이름을 입력하세요..."
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                />
                <button
                  className="w-full py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg text-sm font-medium transition-colors"
                  onClick={handleSubmit}
                  disabled={!answer.trim() || submitMutation.isPending}
                >
                  {submitMutation.isPending ? '확인 중...' : '제출'}
                </button>
              </div>
            ) : (
              <div
                className={`p-3 rounded-lg border ${
                  result.is_correct
                    ? 'bg-green-950 border-green-700'
                    : 'bg-red-950 border-red-700'
                }`}
              >
                <p className="font-semibold text-sm">
                  {result.is_correct ? '✅ 정답!' : '❌ 오답'}
                </p>
                <p className="text-sm text-gray-300 mt-1">{result.feedback}</p>
                {result.is_correct && (
                  <p className="text-yellow-400 text-sm mt-1">+{result.xp_gained} XP 획득!</p>
                )}
                <button
                  className="mt-3 text-sm text-gray-400 hover:text-white"
                  onClick={backToList}
                >
                  목록으로 →
                </button>
              </div>
            )}
          </div>
        ) : (
          <ul className="space-y-2">
            {quests.map((q) => (
              <li
                key={q.id}
                className={`px-3 py-2 rounded-lg border transition-colors ${
                  q.status === 'complete'
                    ? 'border-gray-700 opacity-40 cursor-default'
                    : 'border-gray-600 cursor-pointer hover:bg-gray-800'
                }`}
                onClick={() => q.status !== 'complete' && setSelected(q)}
              >
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${TYPE_BADGE[q.type]}`}>
                    {TYPE_KO[q.type]}
                  </span>
                  <span className="text-sm truncate">{q.title}</span>
                  {q.status === 'complete' && (
                    <span className="ml-auto shrink-0 text-green-400 text-xs">완료</span>
                  )}
                </div>
                <p className="text-xs text-yellow-500 mt-0.5 pl-0.5">+{q.xp_reward} XP</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
