<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import { Line } from 'vue-chartjs'
import { formatarReais } from '~/utils/moeda'
import type { Comparacao } from '../composables/amortizacao'

ChartJS.register(LineController, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend)

const props = defineProps<{ resultado: Comparacao | null; valor: number }>()

type Cores = { price: string; sac: string; texto: string; grade: string }
const cores = ref<Cores | null>(null)
onMounted(() => {
  const estilo = getComputedStyle(document.documentElement)
  const ler = (token: string) => estilo.getPropertyValue(`--color-${token}`).trim()
  cores.value = { price: ler('ink-700'), sac: ler('primary-500'), texto: ler('ink-700'), grade: ler('border') }
})

function abreviar(v: number): string {
  const f = (n: number) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(n)
  if (v >= 1_000_000) return `R$ ${f(v / 1_000_000)} mi`
  if (v >= 1000) return `R$ ${f(v / 1000)} mil`
  return `R$ ${f(v)}`
}

const saldos = (linhas: { saldo: number }[]) => [props.valor, ...linhas.map((l) => l.saldo)]

const ariaLabel = computed(() => {
  const r = props.resultado
  if (!r) return ''
  const meio = Math.max(1, Math.floor(r.meses / 2))
  return `Gráfico de linhas do saldo devedor, do mês 0 ao mês ${r.meses}. Começa em ${formatarReais(props.valor)} nos dois sistemas. No mês ${meio}, o saldo é ${formatarReais(r.price.linhas[meio - 1]!.saldo)} na Price e ${formatarReais(r.sac.linhas[meio - 1]!.saldo)} no SAC. Os dois chegam a zero no mês ${r.meses}.`
})

const dados = computed<ChartData<'line', number[], string>>(() => {
  const r = props.resultado
  return {
    labels: r ? ['0', ...r.price.linhas.map((l) => String(l.mes))] : [],
    datasets: [
      {
        label: 'Price',
        data: r ? saldos(r.price.linhas) : [],
        borderColor: cores.value?.price,
        backgroundColor: cores.value?.price,
        borderDash: [6, 4],
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
      },
      {
        label: 'SAC',
        data: r ? saldos(r.sac.linhas) : [],
        borderColor: cores.value?.sac,
        backgroundColor: cores.value?.sac,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
      },
    ],
  }
})

const opcoes = computed<ChartOptions<'line'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  interaction: { mode: 'index', intersect: false },
  scales: {
    x: {
      title: { display: true, text: 'Mês', color: cores.value?.texto },
      ticks: { color: cores.value?.texto, font: { size: 12 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 },
      grid: { display: false },
    },
    y: {
      beginAtZero: true,
      ticks: { color: cores.value?.texto, font: { size: 12 }, maxTicksLimit: 5, callback: (v) => abreviar(Number(v)) },
      grid: { color: cores.value?.grade },
    },
  },
  plugins: {
    legend: { position: 'bottom', labels: { color: cores.value?.texto, font: { size: 12 }, boxWidth: 24 } },
    tooltip: {
      callbacks: {
        title: (items) => `Mês ${items[0]?.label ?? ''}`,
        label: (ctx) => `${ctx.dataset.label}: ${formatarReais(Number(ctx.raw))}`,
      },
    },
  },
}))
</script>

<template>
  <figure>
    <figcaption class="font-display text-base font-semibold text-ink-950">Saldo devedor</figcaption>
    <div class="mt-3">
      <template v-if="resultado && cores">
        <div class="relative h-60 w-full">
          <Line :data="dados" :options="opcoes" role="img" :aria-label="ariaLabel" />
        </div>
        <p class="mt-2 text-sm text-ink-700">
          Linha tracejada: Price. Linha contínua: SAC. Os valores de cada mês estão na tabela logo abaixo.
        </p>
      </template>
      <p
        v-else
        class="flex h-40 items-center justify-center rounded-control border border-dashed border-border-strong px-4 text-center text-sm text-ink-700"
      >
        O gráfico aparece quando houver uma simulação válida.
      </p>
    </div>
  </figure>
</template>
