<script setup lang="ts">
import { formatarReais } from '~/utils/moeda'
import type { LinhaPeriodo } from '../composables/compoundInterest'

defineProps<{
  linhas: LinhaPeriodo[]
  visiveis: LinhaPeriodo[]
  modo: 'ano' | 'mes'
}>()
const mostrarTodas = defineModel<boolean>('mostrarTodas', { required: true })
const emit = defineEmits<{ alternar: [modo: 'ano' | 'mes'] }>()

const rotulo = (l: LinhaPeriodo, modo: 'ano' | 'mes') =>
  modo === 'mes' ? `Mês ${l.periodo}` : l.meses < 12 ? `Ano ${l.periodo} (${l.meses} meses)` : `Ano ${l.periodo}`
</script>

<template>
  <section aria-labelledby="juros-tabela-titulo">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h3 id="juros-tabela-titulo" class="font-display text-base font-semibold text-ink-950">Tabela</h3>
      <div class="flex gap-2 text-sm">
        <button
          type="button"
          class="rounded-control border border-border px-3 py-1.5 text-ink-950 aria-pressed:border-primary-500 aria-pressed:font-medium"
          :aria-pressed="modo === 'ano'"
          @click="emit('alternar', 'ano')"
        >
          por ano
        </button>
        <button
          type="button"
          class="rounded-control border border-border px-3 py-1.5 text-ink-950 aria-pressed:border-primary-500 aria-pressed:font-medium"
          :aria-pressed="modo === 'mes'"
          @click="emit('alternar', 'mes')"
        >
          mês a mês
        </button>
      </div>
    </div>

    <div
      class="mt-3 overflow-x-auto"
      tabindex="0"
      role="region"
      aria-label="Tabela de evolução do saldo (role para os lados para ver todas as colunas)"
    >
      <table class="w-full min-w-[40rem] text-left text-sm text-ink-700">
        <caption class="sr-only">
          Evolução do saldo {{ modo === 'ano' ? 'por ano' : 'mês a mês' }}
        </caption>
        <thead>
          <tr class="border-b border-border-strong text-ink-950">
            <th scope="col" class="py-2 pr-3 font-medium">Período</th>
            <th scope="col" class="py-2 pr-3 text-right font-medium">Aportes</th>
            <th scope="col" class="py-2 pr-3 text-right font-medium">Juros do período</th>
            <th scope="col" class="py-2 pr-3 text-right font-medium">Total investido</th>
            <th scope="col" class="py-2 pr-3 text-right font-medium">Juros acumulados</th>
            <th scope="col" class="py-2 text-right font-medium">Saldo</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="l in visiveis" :key="l.periodo" class="border-b border-border">
            <th scope="row" class="py-1.5 pr-3 font-normal text-ink-950">{{ rotulo(l, modo) }}</th>
            <td class="py-1.5 pr-3 text-right font-mono">{{ formatarReais(l.aportes) }}</td>
            <td class="py-1.5 pr-3 text-right font-mono">{{ formatarReais(l.juros) }}</td>
            <td class="py-1.5 pr-3 text-right font-mono">{{ formatarReais(l.totalInvestido) }}</td>
            <td class="py-1.5 pr-3 text-right font-mono">{{ formatarReais(l.jurosAcumulados) }}</td>
            <td class="py-1.5 text-right font-mono text-ink-950">{{ formatarReais(l.saldo) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <button
      v-if="modo === 'mes' && !mostrarTodas && linhas.length > 60"
      type="button"
      class="mt-3 text-sm font-medium text-primary-400 underline"
      @click="mostrarTodas = true"
    >
      mostrar todas ({{ linhas.length }})
    </button>
  </section>
</template>
