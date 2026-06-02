import { useState } from 'react'
import { HomePage } from './pages/HomePage'
import { WorldPage } from './pages/WorldPage'
import type { GameWorld } from './types'

function App() {
  const [world, setWorld] = useState<GameWorld | null>(null)

  if (world) {
    return <WorldPage world={world} onBack={() => setWorld(null)} />
  }

  return <HomePage onAnalyzed={setWorld} />
}

export default App
