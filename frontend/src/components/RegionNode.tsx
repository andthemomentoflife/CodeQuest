import { Handle, Position, type NodeProps } from 'reactflow'
import type { Region } from '../types'

const LEVEL_STYLES: Record<string, string> = {
  Country: 'border-blue-500 bg-blue-950',
  Kingdom: 'border-purple-500 bg-purple-950',
  City: 'border-green-500 bg-green-950',
  District: 'border-orange-500 bg-orange-950',
  Village: 'border-gray-500 bg-gray-800',
}

export interface RegionNodeData {
  region: Region
}

export function RegionNode({ data }: NodeProps<RegionNodeData>) {
  const { region } = data
  const borderBg = LEVEL_STYLES[region.level] ?? 'border-gray-500 bg-gray-800'

  return (
    <>
      <Handle type="target" position={Position.Top} style={{ background: '#6b7280' }} />
      <div
        className={`border-2 ${borderBg} rounded-xl px-4 py-3 min-w-[180px] shadow-lg select-none`}
      >
        <div className="text-base font-bold">
          {region.emoji} {region.name}
        </div>
        <div className="text-xs text-gray-400 mt-0.5">{region.level}</div>
        <div className="text-xs text-yellow-400 mt-1">⚔ {region.npc_name}</div>
        {region.buildings.length > 0 && (
          <div className="text-xs text-gray-500 mt-1">건물 {region.buildings.length}개</div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: '#6b7280' }} />
    </>
  )
}
