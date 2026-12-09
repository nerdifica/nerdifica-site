<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import { Bar } from 'vue-chartjs'
import { formatarReais } from '~/utils/moeda'
import type { LinhaPeriodo, ResultadoJuros } from '../composables/compoundInterest'

ChartJS.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const props = defineProps<{ resultado: ResultadoJuros | null }>()

type Cores = { investido: string; juros: string; borda: string; texto: string; grade: string }
const cores = ref<Cores | null>(null)
onMounted(() => {
  const estilo = getComputedStyle(document.documentElement)
  const ler = (token: string) => estilo.getPropertyValue(`--color-${token}`).trim()
  cores.value = {
    investido: ler('ink-700'),
    juros: ler('primary-500'),
    borda: ler('surface'),
    texto: ler('ink-700'),
    grade: ler('border'),
  }
})

/** Por mês até 24 meses; por ano acima disso. */
const porMes = computed(() => (props.resultado?.meses ?? 0) <= 24)
const linhas = computed<LinhaPeriodo[]>(() =>
  props.resultado ? (porMes.value ? props.resultado.porMes : props.resultado.porAno) : []
)
const rotulo = (l: LinhaPeriodo) =>
  porMes.value ? `Mês ${l.periodo}` : l.meses < 12 ? `Ano ${l.periodo} (${l.meses} meses)` : `Ano ${l.periodo}`

/** Eixo Y abreviado: "R$ 10 mil", "R$ 1,5 mi". */
function abreviar(valor: number): string {
  const f = (n: number) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(n)
  if (valor >= 1_000_000) return `R$ ${f(valor / 1_000_000)} mi`
  if (valor >= 1000) return `R$ ${f(valor / 1000)} mil`
  return `R$ ${f(valor)}`
}

const ariaLabel = computed(() => {
  const r = props.resultado
  if (!r) return ''
  const unidade = porMes.value ? 'por mês' : 'por ano'
  return `Gráfico de barras ${unidade}: o saldo vai de ${formatarReais(r.porMes[0]!.saldo)} no mês 1 a ${formatarReais(r.montante)} no mês ${r.meses}, sendo ${formatarReais(r.totalInvestido)} investidos e ${formatarReais(r.juros)} de juros.`
})

/** Só com 24 meses ou mais: compara os juros dos últimos 12 meses com os dos primeiros 12. */
const comparacao = computed(() => {
  const r = props.resultado
  if (!r || r.meses < 24) return null
  const soma = (ls: LinhaPeriodo[]) => ls.reduce((s, l) => s + l.juros, 0)
  const primeiros = soma(r.porMes.slice(0, 12))
  const ultimos = soma(r.porMes.slice(-12))
  if (!(ultimos > primeiros)) return null
  return `Nos últimos 12 meses, os juros renderam ${formatarReais(ultimos)}, mais que nos primeiros 12 (${formatarReais(primeiros)}).`
})

const dados = computed<ChartData<'bar', number[], string>>(() => ({
  labels: linhas.value.map(rotulo),
  datasets: [
    {
      label: 'Total investido',
      data: linhas.value.map((l) => l.totalInvestido),
      backgroundColor: cores.value?.investido,
      borderColor: cores.value?.borda,
      borderWidth: 2,
      borderSkipped: false,
    },
    {
      label: 'Juros acumulados',
      data: linhas.value.map((l) => l.jurosAcumulados),
      backgroundColor: cores.value?.juros,
      borderColor: cores.value?.borda,
      borderWidth: 2,
      borderSkipped: false,
    },
  ],
}))

const opcoes = computed<ChartOptions<'bar'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  scales: {
    x: {
      stacked: true,
      ticks: { color: cores.value?.texto, font: { size: 12 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 },
      grid: { display: false },
    },
    y: {
      stacked: true,
      beginAtZero: true,
      ticks: { color: cores.value?.texto, font: { size: 12 }, maxTicksLimit: 5, callback: (v) => abreviar(Number(v)) },
      grid: { color: cores.value?.grade },
    },
  },
  plugins: {
    legend: { position: 'bottom', labels: { color: cores.value?.texto, font: { size: 12 }, boxWidth: 12 } },
    tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${formatarReais(Number(ctx.raw))}` } },
  },
}))
</script>

<template>
  <figure>
    <figcaption class="font-display text-base font-semibold text-ink-950">
      Evolução {{ porMes ? 'mês a mês' : 'ano a ano' }}
    </figcaption>
    <div class="mt-3">
      <template v-if="resultado && cores">
        <div class="relative h-60 w-full">
          <Bar :data="dados" :options="opcoes" role="img" :aria-label="ariaLabel" />
        </div>
        <p v-if="comparacao" class="mt-3 text-sm text-ink-700">{{ comparacao }}</p>
        <p class="mt-2 text-sm text-ink-700">
          Os números de cada barra estão na tabela logo abaixo.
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
