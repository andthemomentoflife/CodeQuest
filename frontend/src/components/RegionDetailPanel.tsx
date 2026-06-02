import type { Building, Region } from '../types'

interface RegionDetailPanelProps {
  region: Region
  onFileClick: (building: Building) => void
  onStartChat: () => void
  onClose: () => void
}

export function RegionDetailPanel({ region, onFileClick, onStartChat, onClose }: RegionDetailPanelProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700 shrink-0">
        <div>
          <span className="font-bold">{region.emoji} {region.name}</span>
          <span className="ml-2 text-xs px-1.5 py-0.5 rounded bg-gray-700 text-gray-400">
            {region.level}
          </span>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white text-lg leading-none">
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {region.buildings.length === 0 ? (
          <p className="text-gray-600 text-sm py-6 text-center">파일 없음</p>
        ) : (
          region.buildings.map((b) => (
            <button
              key={b.id}
              className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-800 border border-transparent hover:border-gray-600 transition-colors group"
              onClick={() => onFileClick(b)}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-base shrink-0">{b.emoji}</span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-gray-200 group-hover:text-white">
                    {b.name}
                  </div>
                  <div className="text-xs text-gray-600 font-mono truncate">{b.file_path}</div>
                </div>
                <span className="ml-auto text-gray-700 group-hover:text-gray-400 text-sm shrink-0">
                  →
                </span>
              </div>
            </button>
          ))
        )}
      </div>

      <div className="px-4 py-3 border-t border-gray-700 shrink-0">
        <p className="text-xs text-gray-600 mb-2">⚔️ {region.npc_name}</p>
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
