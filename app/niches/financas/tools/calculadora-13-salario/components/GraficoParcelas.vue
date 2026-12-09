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

ChartJS.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const props = defineProps<{
  /** null = sem dados (sem salário ou com erro) */
  valores: {
    primeira: number
    segundaLiquida: number
    inss: number
    irrf: number
    pensao: number
    bruto: number
  } | null
  rotuloPrimeira: string
  rotuloSegunda: string
}>()

type Cores = { liquido: string; inss: string; irrf: string; pensao: string; borda: string; texto: string; grade: string }
const cores = ref<Cores | null>(null)

onMounted(() => {
  const estilo = getComputedStyle(document.documentElement)
  const ler = (token: string) => estilo.getPropertyValue(`--color-${token}`).trim()
  cores.value = {
    liquido: ler('primary-500'),
    inss: ler('ink-700'),
    irrf: ler('ink-950'),
    pensao: ler('warning'),
    borda: ler('surface'),
    texto: ler('ink-700'),
    grade: ler('border'),
  }
})

interface Segmento {
  rotulo: string
  primeira: number
  segunda: number
  cor: keyof Cores
}

const segmentos = computed<Segmento[]>(() => {
  const v = props.valores
  if (!v) return []
  return (
    [
      { rotulo: 'Líquido', primeira: v.primeira, segunda: Math.max(0, v.segundaLiquida), cor: 'liquido' },
      { rotulo: 'INSS', primeira: 0, segunda: v.inss, cor: 'inss' },
      { rotulo: 'IRRF', primeira: 0, segunda: v.irrf, cor: 'irrf' },
      { rotulo: 'Pensão', primeira: 0, segunda: v.pensao, cor: 'pensao' },
    ] satisfies Segmento[]
  ).filter((s) => s.primeira > 0 || s.segunda > 0)
})

const linhas = computed(() => {
  const v = props.valores
  if (!v) return []
  return [
    {
      rotulo: props.rotuloPrimeira,
      partes: [`Líquido ${formatarReais(v.primeira)}`],
    },
    {
      rotulo: props.rotuloSegunda,
      partes: [
        v.segundaLiquida < 0
          ? `Líquido −${formatarReais(-v.segundaLiquida)} (não desenhado: os descontos passam da 2ª parcela)`
          : `Líquido ${formatarReais(v.segundaLiquida)}`,
        ...(v.inss > 0 ? [`INSS ${formatarReais(v.inss)}`] : []),
        ...(v.irrf > 0 ? [`IRRF ${formatarReais(v.irrf)}`] : []),
        ...(v.pensao > 0 ? [`Pensão ${formatarReais(v.pensao)}`] : []),
      ],
    },
  ]
})

const partesSegunda = computed(() => {
  const v = props.valores
  if (!v) return []
  return [
    { rotulo: 'Líquido', valor: v.segundaLiquida },
    { rotulo: 'INSS', valor: v.inss },
    { rotulo: 'IRRF', valor: v.irrf },
    ...(v.pensao > 0 ? [{ rotulo: 'Pensão', valor: v.pensao }] : []),
  ]
})

const ariaLabel = computed(() =>
  linhas.value.map((l) => `${l.rotulo}: ${l.partes.join(', ')}`).join('. ')
)

const dados = computed<ChartData<'bar', (number | null)[], string>>(() => ({
  labels: [props.rotuloPrimeira, props.rotuloSegunda],
  datasets: segmentos.value.map((s) => ({
    label: s.rotulo,
    // segmento com valor 0 não é desenhado
    data: [s.primeira || null, s.segunda || null],
    backgroundColor: cores.value?.[s.cor],
    borderColor: cores.value?.borda,
    borderWidth: 2,
    borderSkipped: false,
  })),
}))

const opcoes = computed<ChartOptions<'bar'>>(() => ({
  indexAxis: 'y',
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  scales: {
    x: {
      stacked: true,
      beginAtZero: true,
      min: 0,
      ticks: {
        color: cores.value?.texto,
        font: { size: 12 },
        maxTicksLimit: 4,
        callback: (valor) => formatarReais(Number(valor)).replace(',00', ''),
      },
      grid: { color: cores.value?.grade },
    },
    y: {
      stacked: true,
      ticks: {
        color: cores.value?.texto,
        font: { size: 12 },
        // só "1ª parcela" / "2ª parcela" no eixo; a data fica no rótulo em HTML
        callback: (_valor, indice) => [props.rotuloPrimeira, props.rotuloSegunda][indice]?.split(' · ')[0],
      },
      grid: { display: false },
    },
  },
  plugins: {
    legend: {
      position: 'bottom',
      labels: { color: cores.value?.texto, font: { size: 12 }, boxWidth: 12 },
    },
    tooltip: {
      callbacks: {
        label: (ctx) => `${ctx.dataset.label}: ${formatarReais(Number(ctx.raw))}`,
      },
    },
  },
}))
</script>

<template>
  <figure>
    <figcaption class="font-display text-base font-semibold text-ink-950">
      Quanto sai em cada parcela
    </figcaption>
    <div class="mt-3">
      <template v-if="valores && cores">
        <div class="relative h-40 w-full">
          <Bar :data="dados" :options="opcoes" :aria-label="ariaLabel" />
        </div>
        <ul class="mt-3 space-y-2 text-sm text-ink-700">
          <li v-for="linha in linhas" :key="linha.rotulo">
            <span class="font-medium text-ink-950">{{ linha.rotulo }}</span>
            <span class="mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
              <span v-for="(parte, i) in linha.partes" :key="parte">
                <span v-if="i > 0" aria-hidden="true">· </span>{{ parte }}
              </span>
            </span>
          </li>
        </ul>
        <p class="mt-3 text-sm text-ink-700">
          A 2ª parcela é menor porque o INSS ({{ formatarReais(valores.inss) }}) e o IR
          ({{ formatarReais(valores.irrf) }}) são calculados sobre o 13º inteiro
          ({{ formatarReais(valores.bruto) }}) e descontados de uma vez só na 2ª.
        </p>
        <details class="mt-3 text-sm">
          <summary class="cursor-pointer font-medium text-primary-400">Ver os números em tabela</summary>
          <div class="mt-2 overflow-x-auto">
            <table class="w-full text-left text-ink-700">
              <caption class="sr-only">Valores de cada parcela do 13º</caption>
              <thead>
                <tr class="border-b border-border-strong text-ink-950">
                  <th scope="col" class="py-1 pr-2 font-medium">Parcela</th>
                  <th scope="col" class="py-1 pr-2 font-medium">Parte</th>
                  <th scope="col" class="py-1 text-right font-medium">Valor</th>
                </tr>
              </thead>
              <tbody>
                <tr class="border-b border-border">
                  <th scope="row" class="py-1 pr-2 font-normal">{{ rotuloPrimeira }}</th>
                  <td class="py-1 pr-2">Líquido</td>
                  <td class="py-1 text-right font-mono">{{ formatarReais(valores.primeira) }}</td>
                </tr>
                <tr v-for="parte in partesSegunda" :key="parte.rotulo" class="border-b border-border">
                  <th scope="row" class="py-1 pr-2 font-normal">{{ rotuloSegunda }}</th>
                  <td class="py-1 pr-2">{{ parte.rotulo }}</td>
                  <td class="py-1 text-right font-mono">{{ formatarReais(parte.valor) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </details>
      </template>
      <p
        v-else
        class="flex h-40 items-center justify-center rounded-control border border-dashed border-border-strong px-4 text-center text-sm text-ink-700"
      >
        O gráfico aparece quando houver salário.
      </p>
    </div>
  </figure>
</template>
