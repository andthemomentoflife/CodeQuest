import type { Building, Region } from '../types'

interface RegionDetailPanelProps {
  region: Region
  onStartChat: () => void
  onClose: () => void
}

export function RegionDetailPanel({ region, onStartChat, onClose }: RegionDetailPanelProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700 shrink-0">
        <div>
          <span className="font-bold">
            {region.emoji} {region.name}
          </span>
          <span className="ml-2 text-xs px-1.5 py-0.5 rounded bg-gray-700 text-gray-300">
            {region.level}
          </span>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white text-lg leading-none">
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {region.buildings.length === 0 ? (
          <p className="text-gray-500 text-sm py-4 text-center">건물이 없습니다</p>
        ) : (
          region.buildings.map((b) => <BuildingCard key={b.id} building={b} />)
        )}
      </div>

      <div className="px-4 py-3 border-t border-gray-700 shrink-0">
        <p className="text-xs text-gray-500 mb-2">⚔️ NPC: {region.npc_name}</p>
        <button
          onClick={onStartChat}
          className="w-full py-2.5 bg-yellow-700 hover:bg-yellow-600 text-white rounded-lg text-sm font-semibold transition-colors"
        >
          {region.npc_name}와 대화 시작하기 →
        </button>
      </div>
    </div>
  )
}

function BuildingCard({ building }: { building: Building }) {
  const hasClasses = building.classes.length > 0
  const hasFunctions = building.functions.length > 0

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
      <div className="px-3 py-2 border-b border-gray-700 flex items-center gap-2">
        <span>{building.emoji}</span>
        <span className="font-medium text-sm">{building.name}</span>
      </div>
      <div className="px-3 py-2">
        <p className="text-xs text-gray-500 font-mono mb-2 truncate" title={building.file_path}>
          {building.file_path}
        </p>

        {!hasClasses && !hasFunctions && (
          <p className="text-xs text-gray-600 italic">클래스/함수 없음</p>
        )}

        {hasClasses && (
          <div className="mb-1.5">
            <p className="text-xs text-gray-500 mb-1">클래스</p>
            <ul className="space-y-0.5">
              {building.classes.map((cls) => (
                <li key={cls} className="flex items-center gap-1.5 text-xs">
                  <span className="text-blue-400 shrink-0">⬡</span>
                  <span className="text-blue-300 font-mono">{cls}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {hasFunctions && (
          <div>
            <p className="text-xs text-gray-500 mb-1">함수</p>
            <ul className="space-y-0.5">
              {building.functions.map((fn) => (
                <li key={fn} className="flex items-center gap-1.5 text-xs">
                  <span className="text-orange-400 shrink-0">⚡</span>
                  <span className="text-gray-300 font-mono">{fn}()</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
