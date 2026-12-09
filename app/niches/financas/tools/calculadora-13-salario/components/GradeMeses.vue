<script setup lang="ts">
import { computed } from 'vue'
import type { MesAvo } from '../composables/decimoTerceiro'

const props = defineProps<{
  /** null = período ainda não informado */
  meses: MesAvo[] | null
  modo: 'meses' | 'admissao'
  /** Mês da admissão (0-11) quando foi em 2026; senão null. */
  mesAdmissao: number | null
  diasMinimos: number
}>()

const ABREV = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const NOMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

const avos = computed(() => props.meses?.filter((m) => m.conta).length ?? 0)

const legenda = computed(() => {
  if (!props.meses) return ''
  if (props.modo === 'meses') {
    return `Considerando trabalho até dezembro: últimos ${avos.value} ${avos.value === 1 ? 'mês' : 'meses'}.`
  }
  if (props.mesAdmissao === null) return 'Admissão antes de 2026: todos os meses contam.'
  const mes = props.meses[props.mesAdmissao]
  if (!mes) return ''
  const dias = mes.diasTrabalhados
  return `${NOMES[props.mesAdmissao]}: ${dias} ${dias === 1 ? 'dia trabalhado' : 'dias trabalhados'}, ${
    mes.conta ? 'conta como mês' : `não conta (precisa de ${props.diasMinimos} dias ou mais)`
  }.`
})
</script>

<template>
  <figure>
    <figcaption class="font-display text-base font-semibold text-ink-950">
      Meses que contam para o 13º
      <span v-if="meses" class="font-sans text-sm font-normal text-ink-700">({{ avos }}/12 avos)</span>
    </figcaption>
    <template v-if="meses">
      <ol class="mt-3 grid grid-cols-6 gap-1.5 min-[480px]:grid-cols-12" aria-hidden="true">
        <li
          v-for="mes in meses"
          :key="mes.mes"
          class="flex flex-col items-center justify-center gap-0.5 rounded-md py-1.5 text-xs font-semibold"
          :class="[
            mes.conta
              ? 'bg-primary-500 text-bg'
              : 'border border-dashed border-border-strong bg-surface text-ink-700',
            mes.mes === mesAdmissao ? 'ring-2 ring-ink-950 ring-offset-2 ring-offset-surface' : '',
          ]"
        >
          <span>{{ ABREV[mes.mes] }}</span>
          <Icon v-if="mes.conta" name="i-heroicons-check" class="h-3.5 w-3.5" />
          <span v-else>–</span>
        </li>
      </ol>
      <p class="mt-3 text-sm text-ink-700">{{ legenda }}</p>
      <details class="mt-3 text-sm">
        <summary class="cursor-pointer font-medium text-primary-400">Ver os números em tabela</summary>
        <div class="mt-2 overflow-x-auto">
          <table class="w-full text-left text-ink-700">
            <caption class="sr-only">Meses de 2026 que contam para o 13º</caption>
            <thead>
              <tr class="border-b border-border-strong text-ink-950">
                <th scope="col" class="py-1 pr-2 font-medium">Mês</th>
                <th scope="col" class="py-1 pr-2 font-medium">Conta?</th>
                <th scope="col" class="py-1 text-right font-medium">Dias trabalhados</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="mes in meses" :key="mes.mes" class="border-b border-border">
                <th scope="row" class="py-1 pr-2 font-normal">{{ NOMES[mes.mes] }}</th>
                <td class="py-1 pr-2">{{ mes.conta ? 'Sim' : 'Não' }}</td>
                <td class="py-1 text-right font-mono">{{ mes.diasTrabalhados }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </template>
    <p v-else class="mt-3 text-sm text-ink-700">
      A grade aparece quando o período em 2026 estiver preenchido.
    </p>
  </figure>
</template>
