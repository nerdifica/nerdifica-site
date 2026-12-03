import { type Cell, type Player, findWinningLine, isDraw as isBoardDraw } from './ticTacToe'

export function useTicTacToe() {
  const board = ref<Cell[]>(Array(9).fill(null))
  const currentPlayer = ref<Player>('X')

  const winningLine = computed(() => findWinningLine(board.value))

  const winner = computed<Player | null>(() => {
    const line = winningLine.value
    return line ? (board.value[line[0]] as Player) : null
  })

  const isDraw = computed(() => isBoardDraw(board.value))

  function play(index: number) {
    if (board.value[index] || winner.value) return
    board.value[index] = currentPlayer.value
    currentPlayer.value = currentPlayer.value === 'X' ? 'O' : 'X'
  }

  function reset() {
    board.value = Array(9).fill(null)
    currentPlayer.value = 'X'
  }

  return { board, currentPlayer, winner, winningLine, isDraw, play, reset }
}
