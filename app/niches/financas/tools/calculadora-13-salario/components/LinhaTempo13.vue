<script setup lang="ts">
import { computed } from 'vue'
import { formatarData } from '~/utils/moeda'
import { REGRAS_2026 } from '../composables/regras2026'
import { marcosDoAno, posicaoNoAno, type IdMarco } from '../composables/linhaTempo'

const props = defineProps<{
  /** Data escolhida para a 2ª parcela (YYYY-MM-DD). */
  dataSegunda: string
  /** Data de hoje (YYYY-MM-DD); o marco só aparece se for de 2026. */
  hoje: string
}>()

const { datas, ano } = REGRAS_2026
// o losango da data escolhida fica logo acima do eixo para não cobrir o anel de 20/12
const pct = (p: number) => `${(p * 100).toFixed(2)}%`
const diaMes = (iso: string) => formatarData(iso).slice(0, 5)

const ABREV = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const mesesEixo = ABREV.map((rotulo, i) => ({
  rotulo,
  posicao: posicaoNoAno(`${ano}-${String(i + 1).padStart(2, '0')}-01`, ano),
  // no celular só os meses ímpares têm rótulo, para não encavalar
  soDesktop: i % 2 === 1,
}))

const janela = {
  inicio: posicaoNoAno(datas.inicioJanelaPrimeira, ano),
  fim: posicaoNoAno(datas.prazoPrimeira, ano),
}

const marcos = computed(() => marcosDoAno(props.dataSegunda, props.hoje))
/** Marcos com símbolo no eixo (o início da janela é a própria faixa). */
const marcosNoEixo = computed(() => marcos.value.filter((m) => m.id !== 'inicio-janela'))

const FORMA: Record<IdMarco, string> = {
  'inicio-janela': '',
  'prazo-primeira': 'h-3.5 w-3.5 rounded-full bg-primary-500',
  'segunda-parcela': 'h-3 w-3 rotate-45 bg-ink-950',
  'prazo-legal': 'h-3.5 w-3.5 rounded-full border-2 border-primary-400',
  hoje: '',
}
const NOME_FORMA: Record<IdMarco, string> = {
  'inicio-janela': 'faixa',
  'prazo-primeira': 'círculo',
  'segunda-parcela': 'losango',
  'prazo-legal': 'anel',
  hoje: 'linha tracejada',
}
</script>

<template>
  <figure>
    <figcaption class="font-display text-base font-semibold text-ink-950">
      Datas de pagamento em {{ ano }}
    </figcaption>

    <div class="relative mx-3 mt-6 h-16" aria-hidden="true">
      <!-- faixa da janela da 1ª parcela -->
      <div
        class="absolute top-3 h-4 rounded-sm bg-primary-500/25"
        :style="{ left: pct(janela.inicio), width: pct(janela.fim - janela.inicio) }"
      />
      <!-- eixo -->
      <div class="absolute left-0 right-0 top-5 h-0.5 bg-border-strong" />
      <!-- divisões e rótulos dos meses -->
      <div
        v-for="mes in mesesEixo"
        :key="mes.rotulo"
        class="absolute top-4 -translate-x-1/2"
        :style="{ left: pct(mes.posicao) }"
      >
        <div class="mx-auto h-2.5 w-px bg-border-strong" />
        <span class="mt-3 block text-xs text-ink-700" :class="mes.soDesktop ? 'hidden sm:block' : ''">
          {{ mes.rotulo }}
        </span>
      </div>
      <!-- marcos -->
      <template v-for="marco in marcosNoEixo" :key="marco.id">
        <div
          v-if="marco.id === 'hoje'"
          class="absolute -top-2 h-12 -translate-x-1/2 border-l-2 border-dashed border-ink-700"
          :style="{ left: pct(marco.posicao) }"
        />
        <div
          v-else
          class="absolute -translate-x-1/2 -translate-y-1/2"
          :class="marco.id === 'segunda-parcela' ? 'top-0.5' : 'top-5'"
          :style="{ left: pct(marco.posicao) }"
        >
          <div :class="FORMA[marco.id]" />
        </div>
      </template>
    </div>

    <ul class="mt-2 space-y-1.5 text-sm text-ink-700">
      <li class="flex items-start gap-2">
        <span class="mt-1 inline-block h-3 w-5 shrink-0 rounded-sm bg-primary-500/25" aria-hidden="true" />
        <span>
          <span class="text-ink-950">{{ diaMes(datas.inicioJanelaPrimeira) }} a {{ diaMes(datas.prazoPrimeira) }}</span>:
          janela da 1ª parcela (pode vir com as férias, se pedido em janeiro)
        </span>
      </li>
      <li v-for="marco in marcosNoEixo" :key="marco.id" class="flex items-start gap-2">
        <span class="mt-1 flex h-3.5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
          <span v-if="marco.id === 'hoje'" class="h-3.5 border-l-2 border-dashed border-ink-700" />
          <span v-else :class="FORMA[marco.id]" />
        </span>
        <span>
          <span class="text-ink-950">{{ diaMes(marco.iso) }} ({{ marco.diaSemana }})</span>:
          {{ marco.rotulo }}<span class="sr-only">, marcado com {{ NOME_FORMA[marco.id] }}</span>
        </span>
      </li>
    </ul>

    <p class="mt-3 text-sm text-ink-700">
      Como {{ diaMes(datas.prazoLegalSegunda) }} cai num domingo, é comum antecipar para sexta,
      {{ diaMes(datas.padraoSegunda) }}. Isso é prática das empresas, não uma regra escrita; ajuste a
      data em Ajustes opcionais.
    </p>

    <details class="mt-3 text-sm">
      <summary class="cursor-pointer font-medium text-primary-400">Ver os números em tabela</summary>
      <div class="mt-2 overflow-x-auto">
        <table class="w-full text-left text-ink-700">
          <caption class="sr-only">Datas do 13º em {{ ano }}</caption>
          <thead>
            <tr class="border-b border-border-strong text-ink-950">
              <th scope="col" class="py-1 pr-2 font-medium">Data</th>
              <th scope="col" class="py-1 pr-2 font-medium">Dia da semana</th>
              <th scope="col" class="py-1 font-medium">O que é</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="marco in marcos" :key="marco.id" class="border-b border-border">
              <th scope="row" class="py-1 pr-2 font-mono font-normal">{{ diaMes(marco.iso) }}</th>
              <td class="py-1 pr-2">{{ marco.diaSemana }}</td>
              <td class="py-1">{{ marco.rotulo }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>
  </figure>
</template>
