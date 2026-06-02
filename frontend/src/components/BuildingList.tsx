import type { Building } from '../types'

export function BuildingList({ buildings }: { buildings: Building[] }) {
  if (buildings.length === 0) return null
  return (
    <ul className="space-y-1">
      {buildings.map((b) => (
        <li key={b.id} className="text-sm text-gray-300">
          {b.emoji} {b.name}
        </li>
      ))}
    </ul>
  )
}
