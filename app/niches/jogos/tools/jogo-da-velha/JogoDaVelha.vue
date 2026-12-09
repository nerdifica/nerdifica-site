<script setup lang="ts">
import { useTicTacToe } from './composables/useTicTacToe'

const { board, currentPlayer, winner, winningLine, isDraw, play, reset } = useTicTacToe()
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <p class="text-sm font-medium text-ink-700">
      <template v-if="winner">
        Vitória de <strong class="text-primary-400">{{ winner }}</strong>!
      </template>
      <template v-else-if="isDraw"> Empate! </template>
      <template v-else>
        Vez de <strong class="text-primary-400">{{ currentPlayer }}</strong>
      </template>
    </p>

    <div class="grid grid-cols-3 gap-2">
      <button
        v-for="(cell, index) in board"
        :key="index"
        type="button"
        class="flex h-20 w-20 items-center justify-center rounded-control border font-display text-3xl font-bold transition-colors"
        :class="
          winningLine?.includes(index)
            ? 'border-primary-500 bg-primary-500/15 text-primary-400 shadow-glow'
            : 'border-border bg-elevated text-ink-950 enabled:hover:border-primary-500/60'
        "
        :aria-label="`Casa ${index + 1}: ${cell || 'vazia'}`"
        :disabled="!!cell || !!winner"
        @click="play(index)"
      >
        {{ cell }}
      </button>
    </div>

    <button
      type="button"
      class="btn btn-primary btn-sm"
      @click="reset"
    >
      Reiniciar
    </button>
  </div>
</template>