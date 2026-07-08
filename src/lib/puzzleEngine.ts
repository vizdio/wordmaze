import type { Coord, DailyPuzzle, MazeWord } from '../types/game'

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'

function toCoordKey([row, col]: Coord): string {
  return `${row},${col}`
}

function randomLetter(): string {
  return LETTERS[Math.floor(Math.random() * LETTERS.length)]
}

export function buildLetterGrid(puzzle: DailyPuzzle): string[][] {
  const grid = Array.from({ length: puzzle.size }, () =>
    Array.from({ length: puzzle.size }, () => randomLetter()),
  )

  for (const word of puzzle.words) {
    word.cells.forEach(([row, col], index) => {
      if (row < 0 || col < 0 || row >= puzzle.size || col >= puzzle.size) {
        throw new Error(`Word ${word.id} has out-of-bounds coordinates`)
      }
      grid[row][col] = word.text[index].toLowerCase()
    })
  }

  return grid
}

export function endpointOf(word: MazeWord): Coord {
  return word.cells[word.cells.length - 1]
}

export function cellsOfPath(puzzle: DailyPuzzle, selectedWordIds: string[]): Set<string> {
  const wordsById = new Map(puzzle.words.map((word) => [word.id, word]))
  const visited = new Set<string>()

  for (const wordId of selectedWordIds) {
    const word = wordsById.get(wordId)
    if (!word) {
      continue
    }
    for (const cell of word.cells) {
      visited.add(toCoordKey(cell))
    }
  }

  return visited
}

export function optionsForStep(puzzle: DailyPuzzle, selectedWordIds: string[]): MazeWord[] {
  const wordsById = new Map(puzzle.words.map((word) => [word.id, word]))

  if (selectedWordIds.length === 0) {
    const first = wordsById.get(puzzle.startWordId)
    return first ? [first] : []
  }

  const lastWord = wordsById.get(selectedWordIds[selectedWordIds.length - 1])
  if (!lastWord) {
    return []
  }

  return lastWord.nextWordIds
    .map((wordId) => wordsById.get(wordId))
    .filter((word): word is MazeWord => Boolean(word))
}

export function wordByEndpoint(
  options: MazeWord[],
  cell: Coord,
): MazeWord | undefined {
  const key = toCoordKey(cell)
  return options.find((word) => toCoordKey(endpointOf(word)) === key)
}

export function isCorrectChoice(
  puzzle: DailyPuzzle,
  selectedWordIds: string[],
  choiceWordId: string,
): boolean {
  const expectedWordId = puzzle.correctPath[selectedWordIds.length]
  return expectedWordId === choiceWordId
}

export function isGoalReached(puzzle: DailyPuzzle, choice: MazeWord): boolean {
  const [row, col] = endpointOf(choice)
  const [goalRow, goalCol] = puzzle.goalCell
  return row === goalRow && col === goalCol
}

export function coordEquals(a: Coord, b: Coord): boolean {
  return a[0] === b[0] && a[1] === b[1]
}

export function getCoordKey(coord: Coord): string {
  return toCoordKey(coord)
}
