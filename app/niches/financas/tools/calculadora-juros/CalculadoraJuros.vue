<script setup lang="ts">
import { formatarReais } from '~/utils/moeda'
import { descreverPrazo, useCompoundInterest } from './composables/useCompoundInterest'
import GraficoEvolucao from './components/GraficoEvolucao.vue'
import TabelaEvolucao from './components/TabelaEvolucao.vue'

const {
  inicialTexto, aporteTexto, taxaTexto, unidadeTaxa, prazoTexto, unidadePrazo,
  erros, resultado, estadoVazio, taxaEquivalenteTexto, percentualJuros,
  modoTabela, modoEfetivo, linhasTabela, linhasVisiveis, mostrarTodas,
  textoAoVivo, normalizar,
} = useCompoundInterest()

const descr = (campo: string) => `jc-${campo}-dica jc-${campo}-erro`
const classeErro = (erro: string | null) => (erro ? 'border-error' : '')
</script>

<template>
  <div>
    <div class="grid gap-8 md:grid-cols-2 md:gap-6">
      <section aria-labelledby="jc-dados-titulo" class="min-w-0">
        <h2 id="jc-dados-titulo" class="font-display text-lg font-semibold text-ink-950">Seus dados</h2>

        <div class="mt-4 space-y-5">
          <label class="block text-sm font-medium text-ink-950">
            Valor inicial
            <span class="relative mt-1 block">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700" aria-hidden="true">R$</span>
              <input
                id="jc-inicial"
                v-model="inicialTexto"
                type="text"
                inputmode="decimal"
                autocomplete="off"
                class="input pl-10"
                :class="classeErro(erros.inicial)"
                :aria-invalid="erros.inicial ? 'true' : undefined"
                :aria-describedby="descr('inicial')"
                @blur="normalizar('inicial')"
              />
            </span>
            <span id="jc-inicial-dica" class="mt-1 block font-normal text-ink-700">
              Quanto você aplica no começo. Pode ser zero se só houver aportes.
            </span>
            <span id="jc-inicial-erro" class="block font-normal text-ink-950">
              <template v-if="erros.inicial">
                <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.inicial }}
              </template>
            </span>
          </label>

          <label class="block text-sm font-medium text-ink-950">
            Aporte mensal
            <span class="relative mt-1 block">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700" aria-hidden="true">R$</span>
              <input
                id="jc-aporte"
                v-model="aporteTexto"
                type="text"
                inputmode="decimal"
                autocomplete="off"
                class="input pl-10"
                :class="classeErro(erros.aporte)"
                :aria-invalid="erros.aporte ? 'true' : undefined"
                :aria-describedby="descr('aporte')"
                @blur="normalizar('aporte')"
              />
            </span>
            <span id="jc-aporte-dica" class="mt-1 block font-normal text-ink-700">
              Valor somado ao fim de cada mês.
            </span>
            <span id="jc-aporte-erro" class="block font-normal text-ink-950">
              <template v-if="erros.aporte">
                <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.aporte }}
              </template>
            </span>
          </label>

          <div>
            <label for="jc-taxa" class="block text-sm font-medium text-ink-950">Taxa de juros</label>
            <div class="mt-1 flex gap-2">
              <span class="relative block min-w-0 flex-1">
                <input
                  id="jc-taxa"
                  v-model="taxaTexto"
                  type="text"
                  inputmode="decimal"
                  autocomplete="off"
                  class="input pr-8"
                  :class="classeErro(erros.taxa)"
                  :aria-invalid="erros.taxa ? 'true' : undefined"
                  :aria-describedby="descr('taxa')"
                />
                <span class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-700" aria-hidden="true">%</span>
              </span>
              <select v-model="unidadeTaxa" class="input w-auto" aria-label="Período da taxa">
                <option value="mes">ao mês</option>
                <option value="ano">ao ano</option>
              </select>
            </div>
            <span id="jc-taxa-dica" class="mt-1 block text-sm text-ink-700">
              Taxa ao ano é convertida em mensal equivalente: (1 + taxa anual)^(1/12) − 1.
            </span>
            <span id="jc-taxa-erro" class="block text-sm text-ink-950">
              <template v-if="erros.taxa">
                <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.taxa }}
              </template>
            </span>
          </div>

          <div>
            <label for="jc-prazo" class="block text-sm font-medium text-ink-950">Prazo</label>
            <div class="mt-1 flex gap-2">
              <input
                id="jc-prazo"
                v-model="prazoTexto"
                type="number"
                min="1"
                step="1"
                inputmode="numeric"
                class="input min-w-0 flex-1"
                :class="classeErro(erros.prazo)"
                :aria-invalid="erros.prazo ? 'true' : undefined"
                :aria-describedby="descr('prazo')"
              />
              <select v-model="unidadePrazo" class="input w-auto" aria-label="Unidade do prazo">
                <option value="meses">meses</option>
                <option value="anos">anos</option>
              </select>
            </div>
            <span id="jc-prazo-dica" class="mt-1 block text-sm text-ink-700">De 1 a 600 meses (50 anos).</span>
            <span id="jc-prazo-erro" class="block text-sm text-ink-950">
              <template v-if="erros.prazo">
                <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.prazo }}
              </template>
            </span>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="jc-resultado-titulo"
        class="min-w-0 rounded-control border border-border bg-elevated p-4 sm:p-5 md:sticky md:top-20 md:self-start"
      >
        <h2 id="jc-resultado-titulo" class="font-display text-lg font-semibold text-ink-950">Resultado</h2>

        <p v-if="!resultado" class="mt-3 text-sm text-ink-700">{{ estadoVazio }}</p>

        <div v-else class="mt-3 text-sm">
          <div class="rounded-control border border-border bg-surface p-3 sm:p-4">
            <p class="font-medium text-ink-950">Montante final</p>
            <p class="mt-1 whitespace-nowrap font-mono text-2xl text-primary-400 min-[400px]:text-3xl">
              {{ formatarReais(resultado.montante) }}
            </p>
          </div>

          <dl class="mt-4 space-y-3">
            <div class="flex flex-wrap items-baseline justify-between gap-x-3">
              <dt class="text-ink-950">Total investido</dt>
              <dd class="font-mono text-ink-950">{{ formatarReais(resultado.totalInvestido) }}</dd>
            </div>
            <div>
              <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                <dt class="text-ink-950">Juros acumulados</dt>
                <dd class="font-mono text-ink-950">{{ formatarReais(resultado.juros) }}</dd>
              </div>
              <p class="text-ink-700">
                {{ new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(percentualJuros) }}% do montante veio de juros
              </p>
            </div>
            <div v-if="taxaEquivalenteTexto">
              <dt class="text-ink-950">Taxa mensal equivalente</dt>
              <dd class="font-mono text-ink-950">{{ taxaEquivalenteTexto }}</dd>
            </div>
            <div>
              <dt class="text-ink-950">Prazo</dt>
              <dd class="font-mono text-ink-950">{{ descreverPrazo(resultado.meses) }}</dd>
            </div>
          </dl>
        </div>
      </section>
    </div>

    <section aria-labelledby="jc-evolucao-titulo" class="mt-10 border-t border-border pt-8">
      <h2 id="jc-evolucao-titulo" class="font-display text-lg font-semibold text-ink-950">Evolução</h2>
      <div class="mt-5 space-y-10">
        <GraficoEvolucao :resultado="resultado" />
        <TabelaEvolucao
          v-if="resultado"
          v-model:mostrar-todas="mostrarTodas"
          :linhas="linhasTabela"
          :visiveis="linhasVisiveis"
          :modo="modoEfetivo"
          @alternar="modoTabela = $event"
        />
      </div>
    </section>

    <p class="sr-only" aria-live="polite" aria-atomic="true">{{ textoAoVivo }}</p>
  </div>
</template>
