import { useCallback, useMemo } from 'react'
import ReactFlow, {
  Background,
  Controls,
  type Edge,
  type Node,
  type OnConnect,
  type OnEdgesChange,
  type OnNodesChange,
  useEdgesState,
  useNodesState,
} from 'reactflow'
import type { GameWorld, Region } from '../types'
import { RegionNode, type RegionNodeData } from './RegionNode'

const NODE_TYPES = { regionNode: RegionNode }

function pathToId(path: string): string {
  return path.replace(/\//g, '_').replace(/\./g, 'root')
}

function buildLayout(regions: Region[]): Node<RegionNodeData>[] {
  const byDepth = new Map<number, Region[]>()
  for (const r of regions) {
    const arr = byDepth.get(r.depth) ?? []
    arr.push(r)
    byDepth.set(r.depth, arr)
  }

  return regions.map((region) => {
    const siblings = byDepth.get(region.depth) ?? []
    const idx = siblings.indexOf(region)
    const total = siblings.length
    return {
      id: region.id,
      type: 'regionNode',
      position: {
        x: (idx - (total - 1) / 2) * 280,
        y: (region.depth - 1) * 200,
      },
      data: { region },
    }
  })
}

function buildEdges(regions: Region[]): Edge[] {
  const regionIds = new Set(regions.map((r) => r.id))
  const edges: Edge[] = []
  for (const region of regions) {
    for (const childPath of region.children) {
      const childId = pathToId(childPath)
      if (regionIds.has(childId)) {
        edges.push({
          id: `${region.id}→${childId}`,
          source: region.id,
          target: childId,
          type: 'smoothstep',
          style: { stroke: '#4b5563' },
        })
      }
    }
  }
  return edges
}

interface WorldMapProps {
  world: GameWorld
  onRegionClick: (region: Region) => void
}

export function WorldMap({ world, onRegionClick }: WorldMapProps) {
  const initialNodes = useMemo(() => buildLayout(world.regions), [world.regions])
  const initialEdges = useMemo(() => buildEdges(world.regions), [world.regions])

  const [nodes, , onNodesChange] = useNodesState<RegionNodeData>(initialNodes)
  const [edges, , onEdgesChange] = useEdgesState(initialEdges)

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node<RegionNodeData>) => {
      onRegionClick(node.data.region)
    },
    [onRegionClick],
  )

  const noop: OnConnect = useCallback(() => {}, [])

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange as OnNodesChange}
      onEdgesChange={onEdgesChange as OnEdgesChange}
      onConnect={noop}
      onNodeClick={handleNodeClick}
      nodeTypes={NODE_TYPES}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      minZoom={0.2}
      maxZoom={2}
    >
      <Background color="#1f2937" gap={24} />
      <Controls />
    </ReactFlow>
  )
}
