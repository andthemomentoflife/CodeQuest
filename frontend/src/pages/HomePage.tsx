import { useAnalyze } from '../api/analyze'
import type { GameWorld } from '../types'

interface HomePageProps {
  onAnalyzed: (world: GameWorld) => void
}

export function HomePage({ onAnalyzed }: HomePageProps) {
  const { mutate, isPending, error } = useAnalyze()

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const path = (e.currentTarget.elements.namedItem('path') as HTMLInputElement).value.trim()
    if (!path) return
    mutate(path, { onSuccess: onAnalyzed })
  }

  return (
    <div className="flex items-center justify-center min-h-screen px-6">
      <div className="text-center w-full max-w-md">
        <div className="text-6xl mb-4">🗺️</div>
        <h1 className="text-4xl font-bold mb-2">CodeQuest</h1>
        <p className="text-gray-400 mb-8">코드베이스를 게임처럼 탐험하세요</p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            name="path"
            type="text"
            className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 disabled:opacity-50"
            placeholder="/Users/me/my-project"
            autoFocus
            disabled={isPending}
          />
          {error && <p className="text-red-400 text-sm">{error.message}</p>}
          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg font-semibold transition-colors"
          >
            {isPending ? '분석 중...' : '탐험 시작'}
          </button>
        </form>
      </div>
    </div>
  )
}
