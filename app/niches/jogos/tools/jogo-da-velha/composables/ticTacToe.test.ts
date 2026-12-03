import { describe, expect, it } from 'vitest'
import { type Cell, findWinningLine, getWinner, isDraw } from './ticTacToe'

/** Builds a board from a 9-char string: X, O, or . for empty. */
function b(s: string): Cell[] {
  return s.split('').map((c) => (c === '.' ? null : (c as Cell)))
}

describe('tic-tac-toe', () => {
  it.each([
    ['XXX......', [0, 1, 2]],
    ['...OOO...', [3, 4, 5]],
    ['......XXX', [6, 7, 8]],
  ])('detects row win %s', (board, line) => {
    expect(findWinningLine(b(board))).toEqual(line)
  })

  it.each([
    ['O..O..O..', [0, 3, 6]],
    ['.X..X..X.', [1, 4, 7]],
    ['..O..O..O', [2, 5, 8]],
  ])('detects column win %s', (board, line) => {
    expect(findWinningLine(b(board))).toEqual(line)
  })

  it.each([
    ['X...X...X', [0, 4, 8]],
    ['..O.O.O..', [2, 4, 6]],
  ])('detects diagonal win %s', (board, line) => {
    expect(findWinningLine(b(board))).toEqual(line)
  })

  it('reports the winning player', () => {
    expect(getWinner(b('XXXOO....'))).toBe('X')
    expect(getWinner(b('OOOXX.X..'))).toBe('O')
  })

  it('full board with no line is a draw', () => {
    const board = b('XOXXOOOXX')
    expect(getWinner(board)).toBeNull()
    expect(isDraw(board)).toBe(true)
  })

  it('full board with a line is a win, not a draw', () => {
    const board = b('XXXOOXOXO')
    expect(getWinner(board)).toBe('X')
    expect(isDraw(board)).toBe(false)
  })

  it('empty and in-progress boards have no winner and are not a draw', () => {
    for (const board of [b('.........'), b('XO.......'), b('OXOXO....')]) {
      expect(findWinningLine(board)).toBeUndefined()
      expect(getWinner(board)).toBeNull()
      expect(isDraw(board)).toBe(false)
    }
  })
})
