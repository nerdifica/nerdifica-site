<script setup lang="ts">
import { formatarReais } from '~/utils/moeda'
import { descreverPrazo, useAmortizacao } from './composables/useAmortizacao'
import GraficoSaldo from './components/GraficoSaldo.vue'
import TabelaParcelas from './components/TabelaParcelas.vue'

const {
  valorTexto, taxaTexto, unidadeTaxa, prazoTexto, unidadePrazo,
  erros, resultado, estadoVazio, taxaEquivalenteTexto, frase,
  sistemaMobile, mostrarTodas, linhasVisiveis, textoAoVivo, normalizar,
} = useAmortizacao()

const descr = (campo: string) => `ps-${campo}-dica ps-${campo}-erro`
const classeErro = (erro: string | null) => (erro ? 'border-error' : '')
</script>

<template>
  <div>
    <div class="grid gap-8 md:grid-cols-2 md:gap-6">
      <section aria-labelledby="ps-dados-titulo" class="min-w-0">
        <h2 id="ps-dados-titulo" class="font-display text-lg font-semibold text-ink-950">Seus dados</h2>

        <div class="mt-4 space-y-5">
          <label class="block text-sm font-medium text-ink-950">
            Valor financiado
            <span class="relative mt-1 block">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700" aria-hidden="true">R$</span>
              <input
                id="ps-valor"
                v-model="valorTexto"
                type="text"
                inputmode="decimal"
                autocomplete="off"
                class="input pl-10"
                :class="classeErro(erros.valor)"
                :aria-invalid="erros.valor ? 'true' : undefined"
                :aria-describedby="descr('valor')"
                @blur="normalizar()"
              />
            </span>
            <span id="ps-valor-dica" class="mt-1 block font-normal text-ink-700">Já sem a entrada.</span>
            <span id="ps-valor-erro" class="block font-normal text-ink-950">
              <template v-if="erros.valor">
                <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.valor }}
              </template>
            </span>
          </label>

          <div>
            <label for="ps-taxa" class="block text-sm font-medium text-ink-950">Taxa de juros</label>
            <div class="mt-1 flex gap-2">
              <span class="relative block min-w-0 flex-1">
                <input
                  id="ps-taxa"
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
            <span id="ps-taxa-dica" class="mt-1 block text-sm text-ink-700">
              Use a taxa efetiva do contrato. Ao ano, ela é convertida em mensal equivalente.
            </span>
            <span id="ps-taxa-erro" class="block text-sm text-ink-950">
              <template v-if="erros.taxa">
                <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.taxa }}
              </template>
            </span>
          </div>

          <div>
            <label for="ps-prazo" class="block text-sm font-medium text-ink-950">Prazo</label>
            <div class="mt-1 flex gap-2">
              <input
                id="ps-prazo"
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
            <span id="ps-prazo-dica" class="mt-1 block text-sm text-ink-700">De 1 a 600 meses (50 anos).</span>
            <span id="ps-prazo-erro" class="block text-sm text-ink-950">
              <template v-if="erros.prazo">
                <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.prazo }}
              </template>
            </span>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="ps-resultado-titulo"
        class="min-w-0 rounded-control border border-border bg-elevated p-4 sm:p-5 md:sticky md:top-20 md:self-start"
      >
        <h2 id="ps-resultado-titulo" class="font-display text-lg font-semibold text-ink-950">Resultado</h2>

        <p v-if="!resultado" class="mt-3 text-sm text-ink-700">{{ estadoVazio }}</p>

        <div v-else class="mt-3 text-sm">
          <div class="grid gap-3 min-[420px]:grid-cols-2">
            <section :aria-labelledby="'ps-cartao-price'" class="rounded-control border border-border bg-surface p-3 sm:p-4">
              <h3 id="ps-cartao-price" class="font-display text-base font-semibold text-ink-950">Price</h3>
              <dl class="mt-2 space-y-2">
                <div class="flex flex-wrap items-baseline justify-between gap-x-3"><dt class="text-ink-950">Primeira parcela</dt><dd class="font-mono text-ink-950">{{ formatarReais(resultado.price.primeira) }}</dd></div>
                <div class="flex flex-wrap items-baseline justify-between gap-x-3"><dt class="text-ink-950">Última parcela</dt><dd class="font-mono text-ink-950">{{ formatarReais(resultado.price.ultima) }}</dd></div>
                <div class="flex flex-wrap items-baseline justify-between gap-x-3"><dt class="text-ink-950">Total de juros</dt><dd class="font-mono text-ink-950">{{ formatarReais(resultado.price.totalJuros) }}</dd></div>
                <div class="flex flex-wrap items-baseline justify-between gap-x-3"><dt class="text-ink-950">Total pago</dt><dd class="font-mono text-ink-950">{{ formatarReais(resultado.price.totalPago) }}</dd></div>
              </dl>
            </section>
            <section :aria-labelledby="'ps-cartao-sac'" class="rounded-control border border-border bg-surface p-3 sm:p-4">
              <h3 id="ps-cartao-sac" class="font-display text-base font-semibold text-ink-950">SAC</h3>
              <dl class="mt-2 space-y-2">
                <div class="flex flex-wrap items-baseline justify-between gap-x-3"><dt class="text-ink-950">Primeira parcela</dt><dd class="font-mono text-ink-950">{{ formatarReais(resultado.sac.primeira) }}</dd></div>
                <div class="flex flex-wrap items-baseline justify-between gap-x-3"><dt class="text-ink-950">Última parcela</dt><dd class="font-mono text-ink-950">{{ formatarReais(resultado.sac.ultima) }}</dd></div>
                <div class="flex flex-wrap items-baseline justify-between gap-x-3"><dt class="text-ink-950">Total de juros</dt><dd class="font-mono text-ink-950">{{ formatarReais(resultado.sac.totalJuros) }}</dd></div>
                <div class="flex flex-wrap items-baseline justify-between gap-x-3"><dt class="text-ink-950">Total pago</dt><dd class="font-mono text-ink-950">{{ formatarReais(resultado.sac.totalPago) }}</dd></div>
              </dl>
            </section>
          </div>
          <p class="mt-4 text-ink-950">{{ frase }}</p>
          <dl class="mt-3 space-y-3">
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

    <section aria-labelledby="ps-evolucao-titulo" class="mt-10 border-t border-border pt-8">
      <h2 id="ps-evolucao-titulo" class="font-display text-lg font-semibold text-ink-950">Evolução</h2>
      <div class="mt-5 space-y-10">
        <GraficoSaldo :resultado="resultado" :valor="resultado ? resultado.price.linhas[0]!.saldo + resultado.price.linhas[0]!.amortizacao : 0" />
        <TabelaParcelas
          v-if="resultado"
          v-model:mostrar-todas="mostrarTodas"
          v-model:sistema="sistemaMobile"
          :visiveis="linhasVisiveis"
          :total="resultado.meses"
        />
      </div>
    </section>

    <p class="sr-only" aria-live="polite" aria-atomic="true">{{ textoAoVivo }}</p>
  </div>
</template>
