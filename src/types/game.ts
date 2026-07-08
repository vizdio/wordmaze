export type Coord = [row: number, col: number]

export interface MazeWord {
  id: string
  text: string
  cells: Coord[]
  nextWordIds: string[]
}

export interface DailyPuzzle {
  id: string
  dateKey: string
  title: string
  size: number
  startWordId: string
  goalCell: Coord
  words: MazeWord[]
  correctPath: string[]
}

export type GameStatus = 'idle' | 'playing' | 'won' | 'dead-end'

export interface Profile {
  id: string
  display_name: string | null
  streak_count: number
  last_completed_date: string | null
}

export interface RunRecord {
  user_id: string
  date_key: string
  time_ms: number
}
