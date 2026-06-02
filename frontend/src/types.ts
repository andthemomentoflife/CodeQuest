export interface Building {
  id: string
  name: string
  emoji: string
  file_path: string
  type: string
  classes: string[]
  functions: string[]
}

export interface Region {
  id: string
  name: string
  level: string
  emoji: string
  path: string
  depth: number
  buildings: Building[]
  npc_name: string
  children: string[]
}

export interface GameWorld {
  world_name: string
  regions: Region[]
}

export interface Quest {
  id: string
  type: 'Beginner' | 'Exploration' | 'Structure'
  title: string
  description: string
  target: { type: string; name: string; file_path?: string }
  xp_reward: number
  status: 'incomplete' | 'complete'
}

export interface ValidationResult {
  is_correct: boolean
  xp_gained: number
  total_xp: number
  feedback: string
}

export interface UserProgress {
  total_xp: number
  completed_quests: string[]
  incomplete_quests: string[]
}

export interface Message {
  role: 'user' | 'assistant'
  content: string
}
