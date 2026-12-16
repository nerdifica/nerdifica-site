<script setup lang="ts">
import { formatarReais } from '~/utils/moeda'
import type { LinhaParcela } from '../composables/amortizacao'

defineProps<{
  visiveis: { price: LinhaParcela; sac: LinhaParcela }[]
  total: number
}>()
const mostrarTodas = defineModel<boolean>('mostrarTodas', { required: true })
const sistema = defineModel<'price' | 'sac'>('sistema', { required: true })

const colunas = ['parcela', 'juros', 'amortizacao', 'saldo'] as const
const titulos = { parcela: 'Parcela', juros: 'Juros', amortizacao: 'Amortização', saldo: 'Saldo' }
const mostra = (s: 'price' | 'sac', atual: 'price' | 'sac') => (s === atual ? '' : 'max-md:hidden')
</script>

<template>
  <section aria-labelledby="ps-tabela-titulo">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h3 id="ps-tabela-titulo" class="font-display text-base font-semibold text-ink-950">Tabela de parcelas</h3>
      <div class="flex gap-2 text-sm md:hidden">
        <button
          type="button"
          class="rounded-control border border-border px-3 py-1.5 text-ink-950 aria-pressed:border-primary-500 aria-pressed:font-medium"
          :aria-pressed="sistema === 'price'"
          @click="sistema = 'price'"
        >
          Price
        </button>
        <button
          type="button"
          class="rounded-control border border-border px-3 py-1.5 text-ink-950 aria-pressed:border-primary-500 aria-pressed:font-medium"
          :aria-pressed="sistema === 'sac'"
          @click="sistema = 'sac'"
        >
          SAC
        </button>
      </div>
    </div>

    <div
      class="mt-3 overflow-x-auto"
      tabindex="0"
      role="region"
      aria-label="Tabela de parcelas de Price e SAC (role para os lados para ver todas as colunas)"
    >
      <table class="w-full text-left text-sm text-ink-700 md:min-w-[56rem]">
        <caption class="sr-only">
          Parcelas, juros, amortização e saldo devedor de cada mês, no Price e no SAC
        </caption>
        <thead>
          <tr class="border-b border-border text-ink-950">
            <td class="py-2 pr-3"></td>
            <th scope="colgroup" colspan="4" class="py-2 pr-3 text-center font-medium" :class="mostra('price', sistema)">Price</th>
            <th scope="colgroup" colspan="4" class="py-2 text-center font-medium" :class="mostra('sac', sistema)">SAC</th>
          </tr>
          <tr class="border-b border-border-strong text-ink-950">
            <th scope="col" class="py-2 pr-3 font-medium">Mês</th>
            <th v-for="c in colunas" :key="'p' + c" scope="col" class="py-2 pr-3 text-right font-medium" :class="mostra('price', sistema)">{{ titulos[c] }}</th>
            <th v-for="c in colunas" :key="'s' + c" scope="col" class="py-2 pr-3 text-right font-medium last:pr-0" :class="mostra('sac', sistema)">{{ titulos[c] }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="l in visiveis" :key="l.price.mes" class="border-b border-border">
            <th scope="row" class="py-1.5 pr-3 font-normal text-ink-950">{{ l.price.mes }}</th>
            <td v-for="c in colunas" :key="'p' + c" class="py-1.5 pr-3 text-right font-mono" :class="mostra('price', sistema)">{{ formatarReais(l.price[c]) }}</td>
            <td v-for="c in colunas" :key="'s' + c" class="py-1.5 pr-3 text-right font-mono last:pr-0" :class="mostra('sac', sistema)">{{ formatarReais(l.sac[c]) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <button
      v-if="!mostrarTodas && total > visiveis.length"
      type="button"
      class="mt-3 text-sm font-medium text-primary-400 underline"
      @click="mostrarTodas = true"
    >
      mostrar todas ({{ total }})
    </button>
  </section>
</template>
