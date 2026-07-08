import type { DailyPuzzle, GameStatus, MazeWord } from '../types/game'
import { endpointOf, getCoordKey } from '../lib/puzzleEngine'

interface WordMazeBoardProps {
  puzzle: DailyPuzzle
  grid: string[][]
  options: MazeWord[]
  visitedCells: Set<string>
  status: GameStatus
  selectedWordIds: string[]
  onPickEndpoint: (row: number, col: number) => void
}

export function WordMazeBoard({
  puzzle,
  grid,
  options,
  visitedCells,
  status,
  selectedWordIds,
  onPickEndpoint,
}: WordMazeBoardProps) {
  const optionEndpoints = new Set(options.map((word) => getCoordKey(endpointOf(word))))

  return (
    <section className="panel game-panel">
      <div className="game-head">
        <h2>{puzzle.title}</h2>
        <p>
          Pick the last letter of the next word path. Reach row {puzzle.goalCell[0] + 1}, col{' '}
          {puzzle.goalCell[1] + 1}.
        </p>
      </div>

      <div
        className="grid"
        style={{ gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))` }}
      >
        {grid.map((row, rowIndex) =>
          row.map((letter, colIndex) => {
            const key = `${rowIndex}-${colIndex}`
            const coordKey = getCoordKey([rowIndex, colIndex])
            const isVisited = visitedCells.has(coordKey)
            const isOption = optionEndpoints.has(coordKey)
            const isGoal = rowIndex === puzzle.goalCell[0] && colIndex === puzzle.goalCell[1]

            return (
              <button
                key={key}
                type="button"
                className={[
                  'cell',
                  isVisited ? 'visited' : '',
                  isOption ? 'option' : '',
                  isGoal ? 'goal' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => onPickEndpoint(rowIndex, colIndex)}
                disabled={status === 'won' || status === 'dead-end'}
                aria-label={`row ${rowIndex + 1} column ${colIndex + 1} letter ${letter}`}
              >
                {letter.toUpperCase()}
              </button>
            )
          }),
        )}
      </div>

      <div className="game-meta">
        <p>
          Current chain: {selectedWordIds.length === 0 ? 'none yet' : selectedWordIds.join(' -> ')}
        </p>
        <p>
          {status === 'dead-end' && 'Dead end. Try again.'}
          {status === 'won' && 'Goal reached!'}
          {status !== 'won' && status !== 'dead-end' &&
            `Choices available: ${options.map((word) => word.text).join(', ')}`}
        </p>
      </div>
    </section>
  )
}
