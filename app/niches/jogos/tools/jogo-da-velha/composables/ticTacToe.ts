export type Cell = 'X' | 'O' | null
export type Player = 'X' | 'O'

export const WINNING_LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

/** First completed line on the board (indexes 0-8, row-major), or undefined. */
export function findWinningLine(board: readonly Cell[]): readonly [number, number, number] | undefined {
  return WINNING_LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c])
}

export function getWinner(board: readonly Cell[]): Player | null {
  const line = findWinningLine(board)
  return line ? (board[line[0]] as Player) : null
}

/** Board full and nobody won. */
export function isDraw(board: readonly Cell[]): boolean {
  return !getWinner(board) && board.every((cell) => cell !== null)
}
