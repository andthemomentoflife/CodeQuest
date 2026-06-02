import { useState } from 'react'
import { NPCDialog } from '../components/NPCDialog'
import { QuestPanel } from '../components/QuestPanel'
import { RegionDetailPanel } from '../components/RegionDetailPanel'
import { WorldMap } from '../components/WorldMap'
import type { GameWorld, Region } from '../types'

type PanelMode =
  | { type: 'closed' }
  | { type: 'detail'; region: Region }
  | { type: 'chat'; region: Region }

interface WorldPageProps {
  world: GameWorld
  onBack: () => void
}

export function WorldPage({ world, onBack }: WorldPageProps) {
  const [panel, setPanel] = useState<PanelMode>({ type: 'closed' })
  const [showQuests, setShowQuests] = useState(false)

  const handleRegionClick = (region: Region) => {
    setPanel({ type: 'detail', region })
  }

  const handleStartChat = () => {
    if (panel.type === 'detail') {
      setPanel({ type: 'chat', region: panel.region })
    }
  }

  const handleBackToDetail = () => {
    if (panel.type === 'chat') {
      setPanel({ type: 'detail', region: panel.region })
    }
  }

  const handleClose = () => setPanel({ type: 'closed' })

  const hasSidePanel = panel.type !== 'closed' || showQuests

  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-700 shrink-0">
        <h1 className="font-bold">🗺️ {world.world_name}</h1>
        <div className="flex gap-2">
          <button
            className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
              showQuests ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600'
            }`}
            onClick={() => setShowQuests((v) => !v)}
          >
            📋 퀘스트
          </button>
          <button
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-sm transition-colors"
            onClick={onBack}
          >
            ← 뒤로
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 min-w-0">
          <WorldMap world={world} onRegionClick={handleRegionClick} />
        </div>

        {hasSidePanel && (
          <div className="flex flex-col w-96 shrink-0 border-l border-gray-700 bg-gray-900 overflow-hidden">
            {panel.type !== 'closed' && (
              <div
                className={`flex flex-col overflow-hidden ${
                  showQuests ? 'h-1/2 border-b border-gray-700' : 'flex-1'
                }`}
              >
                {panel.type === 'detail' && (
                  <RegionDetailPanel
                    region={panel.region}
                    onStartChat={handleStartChat}
                    onClose={handleClose}
                  />
                )}
                {panel.type === 'chat' && (
                  <NPCDialog
                    region={panel.region}
                    onBack={handleBackToDetail}
                    onClose={handleClose}
                  />
                )}
              </div>
            )}

            {showQuests && (
              <div
                className={`flex flex-col overflow-hidden ${
                  panel.type !== 'closed' ? 'h-1/2' : 'flex-1'
                }`}
              >
                <QuestPanel onClose={() => setShowQuests(false)} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
