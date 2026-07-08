import type { DailyPuzzle } from '../types/game'

const SAMPLE_PUZZLES: DailyPuzzle[] = [
  {
    id: 'sample-9',
    dateKey: '1970-01-01',
    title: 'Switchback Sprint',
    size: 9,
    startWordId: 'w1',
    goalCell: [8, 8],
    words: [
      { id: 'w1', text: 'maze', cells: [[0, 0], [0, 1], [0, 2], [0, 3]], nextWordIds: ['w2', 'b1'] },
      { id: 'w2', text: 'echo', cells: [[0, 3], [1, 3], [2, 3], [3, 3]], nextWordIds: ['w3', 'b2'] },
      { id: 'w3', text: 'orbit', cells: [[3, 3], [3, 4], [3, 5], [3, 6], [3, 7]], nextWordIds: ['w4', 'b3'] },
      { id: 'w4', text: 'trail', cells: [[3, 7], [4, 7], [5, 7], [6, 7], [7, 7]], nextWordIds: ['w5', 'b4'] },
      { id: 'w5', text: 'grid', cells: [[7, 7], [7, 8], [8, 8], [8, 7]], nextWordIds: ['w6'] },
      { id: 'w6', text: 'end', cells: [[8, 7], [8, 8], [7, 8]], nextWordIds: [] },
      { id: 'b1', text: 'rift', cells: [[0, 3], [0, 4], [0, 5], [0, 6]], nextWordIds: [] },
      { id: 'b2', text: 'void', cells: [[3, 3], [4, 3], [5, 3], [6, 3]], nextWordIds: [] },
      { id: 'b3', text: 'trap', cells: [[3, 7], [2, 7], [1, 7], [0, 7]], nextWordIds: [] },
      { id: 'b4', text: 'mist', cells: [[7, 7], [7, 6], [7, 5], [7, 4]], nextWordIds: [] },
    ],
    correctPath: ['w1', 'w2', 'w3', 'w4', 'w5'],
  },
  {
    id: 'sample-10',
    dateKey: '1970-01-02',
    title: 'Corner Cascade',
    size: 10,
    startWordId: 'a1',
    goalCell: [9, 9],
    words: [
      { id: 'a1', text: 'spark', cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], nextWordIds: ['a2', 'x1'] },
      { id: 'a2', text: 'knot', cells: [[4, 0], [4, 1], [4, 2], [4, 3]], nextWordIds: ['a3', 'x2'] },
      { id: 'a3', text: 'tempo', cells: [[4, 3], [5, 3], [6, 3], [7, 3], [8, 3]], nextWordIds: ['a4', 'x3'] },
      { id: 'a4', text: 'oasis', cells: [[8, 3], [8, 4], [8, 5], [8, 6], [8, 7]], nextWordIds: ['a5'] },
      { id: 'a5', text: 'stride', cells: [[8, 7], [9, 7], [9, 8], [9, 9], [8, 9], [7, 9]], nextWordIds: [] },
      { id: 'x1', text: 'clay', cells: [[4, 0], [5, 0], [6, 0], [7, 0]], nextWordIds: [] },
      { id: 'x2', text: 'drip', cells: [[4, 3], [3, 3], [2, 3], [1, 3]], nextWordIds: [] },
      { id: 'x3', text: 'blink', cells: [[8, 3], [8, 2], [8, 1], [8, 0], [9, 0]], nextWordIds: [] },
    ],
    correctPath: ['a1', 'a2', 'a3', 'a4', 'a5'],
  },
  {
    id: 'sample-8',
    dateKey: '1970-01-03',
    title: 'Pulse Corridor',
    size: 8,
    startWordId: 'p1',
    goalCell: [7, 7],
    words: [
      { id: 'p1', text: 'path', cells: [[0, 0], [0, 1], [0, 2], [0, 3]], nextWordIds: ['p2', 'y1'] },
      { id: 'p2', text: 'hinge', cells: [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3]], nextWordIds: ['p3', 'y2'] },
      { id: 'p3', text: 'ember', cells: [[4, 3], [4, 4], [4, 5], [4, 6], [4, 7]], nextWordIds: ['p4', 'y3'] },
      { id: 'p4', text: 'rally', cells: [[4, 7], [5, 7], [6, 7], [7, 7], [7, 6]], nextWordIds: [] },
      { id: 'y1', text: 'vast', cells: [[0, 3], [0, 4], [0, 5], [0, 6]], nextWordIds: [] },
      { id: 'y2', text: 'noise', cells: [[4, 3], [5, 3], [6, 3], [7, 3], [7, 2]], nextWordIds: [] },
      { id: 'y3', text: 'trace', cells: [[4, 7], [3, 7], [2, 7], [1, 7], [0, 7]], nextWordIds: [] },
    ],
    correctPath: ['p1', 'p2', 'p3', 'p4'],
  },
]

function hashDate(dateKey: string): number {
  let hash = 0
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) % 2147483647
  }
  return hash
}

export function getFallbackPuzzleForDate(dateKey: string): DailyPuzzle {
  const puzzle = SAMPLE_PUZZLES[hashDate(dateKey) % SAMPLE_PUZZLES.length]
  return {
    ...puzzle,
    dateKey,
    id: `${puzzle.id}-${dateKey}`,
  }
}
