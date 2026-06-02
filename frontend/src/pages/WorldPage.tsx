import { useCallback, useRef, useState } from 'react'
import { CodePanel } from '../components/CodePanel'
import { FileView } from '../components/FileView'
import { NPCDialog } from '../components/NPCDialog'
import { QuestPanel } from '../components/QuestPanel'
import { RegionDetailPanel } from '../components/RegionDetailPanel'
import { WorldMap } from '../components/WorldMap'
import type { Building, GameWorld, Region } from '../types'

// 메인 영역: 월드맵 or 파일 뷰
type MainContent =
  | { type: 'map' }
  | { type: 'file'; building: Building; region: Region }

// 우측 사이드바 내용
type SidebarContent =
  | { type: 'closed' }
  | { type: 'files'; region: Region }
  | { type: 'chat'; region: Region; initialMessage?: string }
  | { type: 'code'; name: string; code: string }

interface WorldPageProps {
  world: GameWorld
  onBack: () => void
}

export function WorldPage({ world, onBack }: WorldPageProps) {
  const [main, setMain] = useState<MainContent>({ type: 'map' })
  const [sidebar, setSidebar] = useState<SidebarContent>({ type: 'closed' })
  const [showQuests, setShowQuests] = useState(false)
  const [sidebarWidth, setSidebarWidth] = useState(320)
  const isResizing = useRef(false)

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    isResizing.current = true
    const startX = e.clientX
    const startWidth = sidebarWidth

    const onMove = (ev: MouseEvent) => {
      if (!isResizing.current) return
      const delta = startX - ev.clientX
      setSidebarWidth(Math.max(240, Math.min(720, startWidth + delta)))
    }
    const onUp = () => {
      isResizing.current = false
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }, [sidebarWidth])

  // 노드 클릭 → 파일 리스트
  const handleNodeClick = (region: Region) => {
    setMain({ type: 'map' })
    setSidebar({ type: 'files', region })
  }

  // 파일 클릭 → 파일 뷰 (메인 영역 교체)
  const handleFileClick = (building: Building) => {
    const region = sidebar.type === 'files' || sidebar.type === 'chat'
      ? sidebar.region
      : main.type === 'file' ? main.region : null
    if (!region) return
    setMain({ type: 'file', building, region })
    setSidebar({ type: 'closed' })
  }

  // 파일 뷰에서 뒤로 → 맵 + 파일 리스트 복원
  const handleBackToMap = () => {
    const region = main.type === 'file' ? main.region : null
    setMain({ type: 'map' })
    if (region) setSidebar({ type: 'files', region })
  }

  // 클래스/함수 클릭 → 사이드바에 코드 표시
  const handleSelectCode = (name: string, code: string) => {
    setSidebar({ type: 'code', name, code })
  }

  // CodePanel에서 NPC 질문 버튼 → 해당 코드에 대해 자동 질문
  const handleAskNPC = useCallback((codeName: string) => {
    if (main.type !== 'file') return
    setSidebar({
      type: 'chat',
      region: main.region,
      initialMessage: `\`${codeName}\` 코드를 방금 봤어. 이게 어떤 역할을 하는지 설명해줄 수 있어?`,
    })
  }, [main])

  // NPC 대화 시작 (파일 리스트에서)
  const handleStartChat = () => {
    if (sidebar.type === 'files') setSidebar({ type: 'chat', region: sidebar.region })
  }

  // NPC 뒤로 → 파일 리스트
  const handleBackToFiles = () => {
    if (sidebar.type === 'chat') setSidebar({ type: 'files', region: sidebar.region })
  }

  const hasSidebar = sidebar.type !== 'closed' || showQuests

  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-700 shrink-0">
        <div className="flex items-center gap-2">
          {main.type === 'file' ? (
            <button
              onClick={handleBackToMap}
              className="text-gray-400 hover:text-white text-sm transition-colors"
            >
              ← 맵으로
            </button>
          ) : (
            <h1 className="font-bold">🗺️ {world.world_name}</h1>
          )}
        </div>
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
        {/* 메인 영역 */}
        <div className="flex-1 min-w-0">
          {main.type === 'map' ? (
            <WorldMap world={world} onRegionClick={handleNodeClick} />
          ) : (
            <FileView
              building={main.building}
              region={main.region}
              onBack={handleBackToMap}
              onSelectCode={handleSelectCode}
            />
          )}
        </div>

        {/* 우측 사이드바 */}
        {hasSidebar && (
          <div
            className="flex shrink-0 border-l border-gray-700 bg-gray-900 overflow-hidden"
            style={{ width: sidebarWidth }}
          >
            {/* 드래그 핸들 */}
            <div
              className="w-1 shrink-0 cursor-col-resize hover:bg-blue-500 active:bg-blue-400 transition-colors"
              onMouseDown={handleResizeStart}
            />
          <div className="flex flex-col flex-1 overflow-hidden">
            {sidebar.type !== 'closed' && (
              <div
                className={`flex flex-col overflow-hidden ${
                  showQuests ? 'h-1/2 border-b border-gray-700' : 'flex-1'
                }`}
              >
                {sidebar.type === 'files' && (
                  <RegionDetailPanel
                    region={sidebar.region}
                    onFileClick={handleFileClick}
                    onStartChat={handleStartChat}
                    onClose={() => setSidebar({ type: 'closed' })}
                  />
                )}
                {sidebar.type === 'chat' && (
                  <NPCDialog
                    region={sidebar.region}
                    initialMessage={sidebar.initialMessage}
                    onBack={handleBackToFiles}
                    onClose={() => setSidebar({ type: 'closed' })}
                  />
                )}
                {sidebar.type === 'code' && (
                  <CodePanel
                    name={sidebar.name}
                    code={sidebar.code}
                    onClose={() => setSidebar({ type: 'closed' })}
                    onAskNPC={main.type === 'file' ? handleAskNPC : undefined}
                  />
                )}
              </div>
            )}

            {showQuests && (
              <div
                className={`flex flex-col overflow-hidden ${
                  sidebar.type !== 'closed' ? 'h-1/2' : 'flex-1'
                }`}
              >
                <QuestPanel onClose={() => setShowQuests(false)} />
              </div>
            )}
          </div>
          </div>
        )}
      </div>
    </div>
  )
}
