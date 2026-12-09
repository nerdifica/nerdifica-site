<script setup lang="ts">
import { computed } from 'vue'
import { formatarPercentual, formatarReais } from '~/utils/moeda'
import { diaMes, useDecimoTerceiro } from './composables/useDecimoTerceiro'
import GraficoParcelas from './components/GraficoParcelas.vue'
import GradeMeses from './components/GradeMeses.vue'
import LinhaTempo13 from './components/LinhaTempo13.vue'

const {
  regras,
  salarioTexto,
  modoPeriodo,
  meses,
  dataAdmissao,
  dependentes,
  mediaTexto,
  pensaoTexto,
  primeiraTexto,
  dataSegunda,
  dataSegundaEfetiva,
  erros,
  avisoSalario,
  avisoAdmissao,
  avisoDataSegunda,
  resultado,
  estadoVazio,
  remuneracaoBase,
  admitidoNoAno,
  primeiraCalculada,
  primeiraInformada,
  ajustesPreenchidos,
  mesesDoAno,
  textoAoVivo,
  normalizar,
  restaurarDataSegunda,
  sairDataAdmissao,
} = useDecimoTerceiro()

const { datas } = regras
const opcoesMeses = Array.from({ length: 12 }, (_, i) => 12 - i)

// Só roda no navegador (o componente está em <ClientOnly>): data local de hoje.
const agora = new Date()
const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`

const rotuloPrimeira = computed(() => `1ª parcela · até ${diaMes(datas.prazoPrimeira)}`)
const rotuloSegunda = computed(() => `2ª parcela · até ${diaMes(dataSegundaEfetiva.value)}`)

const mesAdmissao = computed(() =>
  modoPeriodo.value === 'admissao' &&
  dataAdmissao.value.startsWith(`${regras.ano}-`) &&
  !erros.value.admissao
    ? Number(dataAdmissao.value.slice(5, 7)) - 1
    : null
)

const valoresGrafico = computed(() =>
  resultado.value
    ? {
        primeira: resultado.value.primeiraParcela,
        segundaLiquida: resultado.value.segundaLiquida,
        inss: resultado.value.inss,
        irrf: resultado.value.irrf,
        pensao: resultado.value.pensao,
        bruto: resultado.value.bruto,
      }
    : null
)

const placeholderPrimeira = computed(() =>
  primeiraCalculada.value !== null
    ? `calculado: ${formatarReais(primeiraCalculada.value)}`
    : 'calculado automaticamente'
)

/** ids de dica, aviso e erro de um campo, para o aria-describedby */
const descr = (campo: string, comAviso = false) =>
  [`d13-${campo}-dica`, comAviso ? `d13-${campo}-aviso` : '', `d13-${campo}-erro`]
    .filter(Boolean)
    .join(' ')
const classeErro = (erro: string | null) => (erro ? 'border-error' : '')
</script>

<template>
  <div>
    <div class="grid gap-8 md:grid-cols-2 md:gap-6">
      <!-- Seus dados -->
      <section aria-labelledby="d13-dados-titulo" class="min-w-0">
        <h2 id="d13-dados-titulo" class="font-display text-lg font-semibold text-ink-950">Seus dados</h2>

        <div class="mt-4 space-y-5">
          <!-- Salário -->
          <label class="block text-sm font-medium text-ink-950">
            Salário bruto mensal
            <span class="relative mt-1 block">
              <span
                class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700"
                aria-hidden="true"
              >R$</span>
              <input
                id="d13-salario"
                v-model="salarioTexto"
                type="text"
                inputmode="decimal"
                autocomplete="off"
                placeholder="Ex.: 3.500,00"
                class="input pl-10"
                :class="classeErro(erros.salario)"
                :aria-invalid="erros.salario ? 'true' : undefined"
                :aria-describedby="descr('salario', true)"
                @blur="normalizar('salario')"
              />
            </span>
            <span id="d13-salario-dica" class="mt-1 block font-normal text-ink-700">
              Valor de carteira antes dos descontos; é a base de todo o cálculo.
            </span>
            <span id="d13-salario-aviso" class="block font-normal text-warning">
              <template v-if="avisoSalario">{{ avisoSalario }}</template>
            </span>
            <span id="d13-salario-erro" class="block font-normal text-ink-950">
              <template v-if="erros.salario">
                <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.salario }}
              </template>
            </span>
          </label>

          <!-- Período -->
          <fieldset>
            <legend class="text-sm font-medium text-ink-950">Período trabalhado em {{ regras.ano }}</legend>
            <div class="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-950">
              <label class="inline-flex items-center gap-2">
                <input v-model="modoPeriodo" type="radio" name="d13-periodo" value="meses" class="h-4 w-4 accent-primary-500" />
                Meses trabalhados
              </label>
              <label class="inline-flex items-center gap-2">
                <input v-model="modoPeriodo" type="radio" name="d13-periodo" value="admissao" class="h-4 w-4 accent-primary-500" />
                Data de admissão
              </label>
            </div>

            <label v-if="modoPeriodo === 'meses'" class="mt-3 block text-sm font-medium text-ink-950">
              Meses trabalhados
              <select
                id="d13-meses"
                v-model.number="meses"
                class="input mt-1"
                aria-describedby="d13-meses-dica d13-meses-erro"
              >
                <option v-for="n in opcoesMeses" :key="n" :value="n">{{ n }} {{ n === 1 ? 'mês' : 'meses' }}</option>
              </select>
              <span id="d13-meses-dica" class="mt-1 block font-normal text-ink-700">
                Cada mês com 15 dias ou mais vale 1/12; considera os últimos meses até dezembro.
              </span>
              <span id="d13-meses-erro" class="block" />
            </label>

            <label v-else class="mt-3 block text-sm font-medium text-ink-950">
              Data de admissão
              <input
                id="d13-admissao"
                v-model="dataAdmissao"
                type="date"
                :max="`${regras.ano}-12-31`"
                class="input mt-1"
                :class="classeErro(erros.admissao)"
                :aria-invalid="erros.admissao ? 'true' : undefined"
                :aria-describedby="descr('admissao', true)"
                @blur="sairDataAdmissao"
              />
              <span id="d13-admissao-dica" class="mt-1 block font-normal text-ink-700">
                No mês de entrada, 15 dias ou mais contam como mês inteiro.
              </span>
              <span id="d13-admissao-aviso" class="block font-normal text-warning">
                <template v-if="avisoAdmissao">{{ avisoAdmissao }}</template>
              </span>
              <span id="d13-admissao-erro" class="block font-normal text-ink-950">
                <template v-if="erros.admissao">
                  <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.admissao }}
                </template>
              </span>
            </label>
          </fieldset>

          <!-- Dependentes -->
          <label class="block text-sm font-medium text-ink-950">
            Dependentes para o IR
            <input
              id="d13-dependentes"
              v-model="dependentes"
              type="number"
              min="0"
              max="20"
              step="1"
              inputmode="numeric"
              class="input mt-1"
              :class="classeErro(erros.dependentes)"
              :aria-invalid="erros.dependentes ? 'true' : undefined"
              :aria-describedby="descr('dependentes')"
            />
            <span id="d13-dependentes-dica" class="mt-1 block font-normal text-ink-700">
              Cada dependente tira {{ formatarReais(regras.irrf.deducaoPorDependente) }} da base do IR.
            </span>
            <span id="d13-dependentes-erro" class="block font-normal text-ink-950">
              <template v-if="erros.dependentes">
                <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.dependentes }}
              </template>
            </span>
          </label>

          <!-- Ajustes opcionais -->
          <details class="rounded-control border border-border">
            <summary class="flex cursor-pointer flex-wrap items-center gap-2 px-4 py-3 text-sm font-medium text-ink-950">
              Ajustes opcionais
              <span v-if="ajustesPreenchidos" class="pill">
                {{ ajustesPreenchidos }} {{ ajustesPreenchidos === 1 ? 'preenchido' : 'preenchidos' }}
              </span>
            </summary>
            <div class="space-y-5 border-t border-border px-4 py-4">
              <label class="block text-sm font-medium text-ink-950">
                Média de variáveis
                <span class="relative mt-1 block">
                  <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700" aria-hidden="true">R$</span>
                  <input
                    id="d13-media"
                    v-model="mediaTexto"
                    type="text"
                    inputmode="decimal"
                    autocomplete="off"
                    placeholder="0,00"
                    class="input pl-10"
                    :class="classeErro(erros.media)"
                    :aria-invalid="erros.media ? 'true' : undefined"
                    :aria-describedby="descr('media')"
                    @blur="normalizar('media')"
                  />
                </span>
                <span id="d13-media-dica" class="mt-1 block font-normal text-ink-700">
                  Média mensal de horas extras, comissões e adicional noturno; soma-se ao salário.
                </span>
                <span id="d13-media-erro" class="block font-normal text-ink-950">
                  <template v-if="erros.media">
                    <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.media }}
                  </template>
                </span>
              </label>

              <label class="block text-sm font-medium text-ink-950">
                Pensão alimentícia
                <span class="relative mt-1 block">
                  <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700" aria-hidden="true">R$</span>
                  <input
                    id="d13-pensao"
                    v-model="pensaoTexto"
                    type="text"
                    inputmode="decimal"
                    autocomplete="off"
                    placeholder="0,00"
                    class="input pl-10"
                    :class="classeErro(erros.pensao)"
                    :aria-invalid="erros.pensao ? 'true' : undefined"
                    :aria-describedby="descr('pensao')"
                    @blur="normalizar('pensao')"
                  />
                </span>
                <span id="d13-pensao-dica" class="mt-1 block font-normal text-ink-700">
                  Descontada no 13º por decisão judicial; reduz a base do IR e sai da 2ª parcela.
                </span>
                <span id="d13-pensao-erro" class="block font-normal text-ink-950">
                  <template v-if="erros.pensao">
                    <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.pensao }}
                  </template>
                </span>
              </label>

              <label class="block text-sm font-medium text-ink-950">
                1ª parcela já recebida
                <span class="relative mt-1 block">
                  <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700" aria-hidden="true">R$</span>
                  <input
                    id="d13-primeira"
                    v-model="primeiraTexto"
                    type="text"
                    inputmode="decimal"
                    autocomplete="off"
                    :placeholder="placeholderPrimeira"
                    class="input pl-10"
                    :class="classeErro(erros.primeira)"
                    :aria-invalid="erros.primeira ? 'true' : undefined"
                    :aria-describedby="descr('primeira')"
                    @blur="normalizar('primeira')"
                  />
                </span>
                <span id="d13-primeira-dica" class="mt-1 block font-normal text-ink-700">
                  Se já recebeu, digite o valor do holerite; a 2ª parcela é ajustada.
                </span>
                <span id="d13-primeira-erro" class="block font-normal text-ink-950">
                  <template v-if="erros.primeira">
                    <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.primeira }}
                  </template>
                </span>
              </label>

              <label class="block text-sm font-medium text-ink-950">
                Data de pagamento da 2ª parcela
                <input
                  id="d13-data-segunda"
                  v-model="dataSegunda"
                  type="date"
                  :min="datas.minSegunda"
                  :max="datas.maxSegunda"
                  class="input mt-1"
                  :class="classeErro(erros.dataSegunda)"
                  :aria-invalid="erros.dataSegunda ? 'true' : undefined"
                  :aria-describedby="descr('data-segunda', true)"
                  @blur="restaurarDataSegunda"
                />
                <span id="d13-data-segunda-dica" class="mt-1 block font-normal text-ink-700">
                  Prazo da lei: {{ diaMes(datas.prazoLegalSegunda) }}. Como em {{ regras.ano }} cai num domingo,
                  muitas empresas pagam na sexta, {{ diaMes(datas.padraoSegunda) }}. Ajuste para a data da sua empresa.
                </span>
                <span id="d13-data-segunda-aviso" class="block font-normal text-warning">
                  <template v-if="avisoDataSegunda">{{ avisoDataSegunda }}</template>
                </span>
                <span id="d13-data-segunda-erro" class="block font-normal text-ink-950">
                  <template v-if="erros.dataSegunda">
                    <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erros.dataSegunda }}
                  </template>
                </span>
              </label>
            </div>
          </details>
        </div>
      </section>

      <!-- Resultado -->
      <section
        aria-labelledby="d13-resultado-titulo"
        class="min-w-0 rounded-control border border-border bg-elevated p-4 sm:p-5 md:sticky md:top-20 md:self-start"
      >
        <h2 id="d13-resultado-titulo" class="font-display text-lg font-semibold text-ink-950">Resultado</h2>

        <p v-if="!resultado" class="mt-3 text-sm text-ink-700">{{ estadoVazio }}</p>

        <div v-else class="mt-3 text-sm">
          <p class="text-ink-950">
            <span class="font-mono text-base">{{ resultado.avos }}/12 avos</span>
            <span v-if="remuneracaoBase !== null" class="block text-ink-700">
              remuneração base {{ formatarReais(remuneracaoBase) }}
            </span>
          </p>

          <dl class="mt-4 space-y-3">
            <div class="flex flex-wrap items-baseline justify-between gap-x-3">
              <dt class="text-ink-950">13º bruto</dt>
              <dd class="font-mono text-ink-950">{{ formatarReais(resultado.bruto) }}</dd>
            </div>

            <div>
              <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                <dt class="text-ink-950">1ª parcela</dt>
                <dd class="font-mono text-ink-950">{{ formatarReais(resultado.primeiraParcela) }}</dd>
              </div>
              <p class="text-ink-700">até {{ diaMes(datas.prazoPrimeira) }} · sem descontos</p>
              <p v-if="admitidoNoAno && primeiraInformada === null" class="mt-1 text-ink-700">
                Regra da lei para quem entrou no ano; se a empresa pagou outro valor, informe em Ajustes.
              </p>
            </div>

            <div class="border-t border-border pt-3">
              <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                <dt class="text-ink-950">2ª parcela bruta</dt>
                <dd class="font-mono text-ink-950">{{ formatarReais(resultado.segundaBruta) }}</dd>
              </div>
              <p class="text-ink-700">até {{ diaMes(dataSegundaEfetiva) }}</p>
            </div>

            <div class="flex flex-wrap items-baseline justify-between gap-x-3">
              <dt class="text-ink-700">INSS (sobre o 13º inteiro)</dt>
              <dd class="font-mono text-ink-950">− {{ formatarReais(resultado.inss) }}</dd>
            </div>

            <div>
              <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                <dt class="text-ink-700">IRRF</dt>
                <dd class="font-mono text-ink-950">− {{ formatarReais(resultado.irrf) }}</dd>
              </div>
              <p v-if="resultado.reducaoIr > 0" class="text-ink-700">
                IR pela tabela {{ formatarReais(resultado.irrfTabela) }} − redução da Lei 15.270/2025
                {{ formatarReais(resultado.reducaoIr) }}
              </p>
            </div>

            <div v-if="resultado.pensao > 0" class="flex flex-wrap items-baseline justify-between gap-x-3">
              <dt class="text-ink-700">Pensão alimentícia</dt>
              <dd class="font-mono text-ink-950">− {{ formatarReais(resultado.pensao) }}</dd>
            </div>

            <div class="border-t border-border pt-3">
              <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                <dt class="font-medium text-ink-950">2ª parcela líquida</dt>
                <dd class="font-mono font-medium text-ink-950">{{ formatarReais(resultado.segundaLiquida) }}</dd>
              </div>
              <p v-if="resultado.segundaLiquida < 0" class="mt-1 text-warning">
                Os descontos passam da 2ª parcela; a diferença costuma sair do salário de dezembro.
              </p>
            </div>

            <div class="rounded-control border border-border bg-surface p-3 sm:p-4">
              <dt class="font-medium text-ink-950">Total líquido do 13º</dt>
              <dd class="mt-1 whitespace-nowrap font-mono text-2xl text-primary-400 min-[400px]:text-3xl">
                {{ formatarReais(resultado.totalLiquido) }}
              </dd>
            </div>

            <div>
              <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                <dt class="text-ink-950">Alíquota efetiva</dt>
                <dd class="font-mono text-ink-950">{{ formatarPercentual(resultado.aliquotaEfetiva) }}</dd>
              </div>
              <p class="text-ink-700">INSS + IR divididos pelo 13º bruto</p>
            </div>
          </dl>

          <p class="mt-4 rounded-control border border-dashed border-border-strong p-3 text-ink-700">
            <span class="text-ink-950">FGTS: {{ formatarReais(resultado.fgts) }}</span>, depositado pelo
            empregador, não sai do seu salário.
          </p>
        </div>
      </section>
    </div>

    <!-- Entenda os números -->
    <section aria-labelledby="d13-entenda-titulo" class="mt-10 border-t border-border pt-8">
      <h2 id="d13-entenda-titulo" class="font-display text-lg font-semibold text-ink-950">Entenda os números</h2>
      <div class="mt-5 space-y-10">
        <GraficoParcelas
          :valores="valoresGrafico"
          :rotulo-primeira="rotuloPrimeira"
          :rotulo-segunda="rotuloSegunda"
        />
        <GradeMeses
          :meses="mesesDoAno"
          :modo="modoPeriodo"
          :mes-admissao="mesAdmissao"
          :dias-minimos="regras.diasMinimosParaMes"
        />
        <LinhaTempo13 :data-segunda="dataSegundaEfetiva" :hoje="hoje" />
      </div>
    </section>

    <p class="sr-only" aria-live="polite" aria-atomic="true">{{ textoAoVivo }}</p>
  </div>
</template>
