<script setup lang="ts">
import { computed, ref } from 'vue'
import Campo from './Campo.vue'
import BotaoCopiar from './BotaoCopiar.vue'
import { rndPadrao } from '../composables/aleatorio'
import { chaveComparacao, lerLista } from '../composables/lista'
import { dividirTimes } from '../composables/sorteios'
import { carimbo, plural } from '../composables/formatos'

const emit = defineEmits<{ anuncio: [texto: string] }>()

const texto = ref('')
const por = ref<'times' | 'pessoas'>('times')
const nTimes = ref<number | string>(2)
const porTime = ref<number | string>(5)
const tentou = ref(false)
const tocado = ref({ texto: false, valor: false })
const resultado = ref<{ times: string[][]; carimbo: string } | null>(null)

const lida = computed(() => lerLista(texto.value))
const total = computed(() => lida.value.itens.length)

const erroTexto = computed(() => {
  if (lida.value.erros.length) return lida.value.erros[0]!
  if (total.value > 500) return 'A lista pode ter no máximo 500 nomes.'
  if (lida.value.repetidos.length) {
    const nome = lida.value.repetidos[0]!
    const chave = chaveComparacao(nome)
    const vezes = lida.value.itens.filter((i) => chaveComparacao(i) === chave).length
    return `${nome} aparece ${vezes} vezes; diferencie, por exemplo ${nome} S. e ${nome} P.`
  }
  if (total.value < 2) return tentou.value ? 'Digite pelo menos 2 nomes.' : null
  return null
})
const quantosTimes = computed(() => (por.value === 'times' ? Number(nTimes.value) : Math.ceil(total.value / Number(porTime.value))))
const erroValor = computed(() => {
  const v = Number(por.value === 'times' ? nTimes.value : porTime.value)
  const bruto = por.value === 'times' ? nTimes.value : porTime.value
  if (bruto === '' || !Number.isInteger(v) || v < (por.value === 'times' ? 2 : 1)) {
    return por.value === 'times' ? 'Informe pelo menos 2 times.' : 'Informe pelo menos 1 pessoa por time.'
  }
  if (total.value >= 2 && v > total.value) return `Informe de ${por.value === 'times' ? 2 : 1} a ${total.value}.`
  if (total.value >= 2 && por.value === 'pessoas' && quantosTimes.value < 2) return `Com ${total.value} pessoas e ${v} por time sai um time só.`
  return null
})
const mostraTexto = computed(() => (tentou.value || tocado.value.texto ? erroTexto.value : null))
const mostraValor = computed(() => (tentou.value || tocado.value.valor ? erroValor.value : null))

function sortear() {
  tentou.value = true
  if (erroTexto.value || erroValor.value) return
  const times = dividirTimes(lida.value.itens, quantosTimes.value, rndPadrao)
  resultado.value = { times, carimbo: carimbo(new Date()) }
  emit('anuncio', `${plural(times.length, 'time formado', 'times formados')} com ${plural(total.value, 'pessoa', 'pessoas')}; a lista está abaixo.`)
}

const textoCopia = computed(() =>
  resultado.value
    ? resultado.value.times.map((t, i) => `Time ${i + 1}: ${t.join(', ')}`).join('\n') + `\n${resultado.value.carimbo}`
    : ''
)
</script>

<template>
  <div class="space-y-5">
    <Campo id="st-lista" label="Lista de nomes" dica="Um nome por linha, de 2 a 500 nomes." :erro="mostraTexto">
      <template #default="{ id, describedby, invalid }">
        <textarea :id="id" v-model="texto" rows="8" class="input mt-1" :class="{ 'border-error': invalid }" placeholder="Ana&#10;Bruno&#10;Carla"
          :aria-invalid="invalid ? 'true' : undefined" :aria-describedby="describedby" @blur="tocado.texto = true" />
      </template>
    </Campo>
    <p class="-mt-3 text-sm text-ink-700">{{ plural(total, 'nome', 'nomes') }}</p>

    <fieldset>
      <legend class="text-sm font-medium text-ink-950">Dividir por</legend>
      <div class="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-950">
        <label class="inline-flex items-center gap-2"><input v-model="por" type="radio" name="st-por" value="times" class="h-4 w-4 accent-primary-500" /> Número de times</label>
        <label class="inline-flex items-center gap-2"><input v-model="por" type="radio" name="st-por" value="pessoas" class="h-4 w-4 accent-primary-500" /> Pessoas por time</label>
      </div>
    </fieldset>

    <Campo v-if="por === 'times'" id="st-ntimes" label="Número de times" :erro="mostraValor">
      <template #default="{ id, describedby, invalid }">
        <input :id="id" v-model="nTimes" type="number" min="2" step="1" inputmode="numeric" class="input mt-1 max-w-[10rem]" :class="{ 'border-error': invalid }"
          :aria-invalid="invalid ? 'true' : undefined" :aria-describedby="describedby" @blur="tocado.valor = true" />
      </template>
    </Campo>
    <Campo v-else id="st-portime" label="Pessoas por time" :erro="mostraValor">
      <template #default="{ id, describedby, invalid }">
        <input :id="id" v-model="porTime" type="number" min="1" step="1" inputmode="numeric" class="input mt-1 max-w-[10rem]" :class="{ 'border-error': invalid }"
          :aria-invalid="invalid ? 'true' : undefined" :aria-describedby="describedby" @blur="tocado.valor = true" />
      </template>
    </Campo>

    <button type="button" class="btn btn-primary" @click="sortear">{{ resultado ? 'Sortear de novo' : 'Sortear times' }}</button>

    <section v-if="resultado" class="rounded-[var(--radius-control)] bg-elevated p-4" aria-label="Times sorteados">
      <div class="grid gap-3 sm:grid-cols-2">
        <div v-for="(time, i) in resultado.times" :key="i" class="rounded-[var(--radius-control)] border border-border bg-surface p-3">
          <h3 class="font-display text-base font-semibold text-ink-950">Time {{ i + 1 }}</h3>
          <ul class="mt-1 space-y-0.5 text-ink-950"><li v-for="(nome, j) in time" :key="j">{{ nome }}</li></ul>
        </div>
      </div>
      <p class="mt-3 text-sm text-ink-700">{{ resultado.carimbo }} entre {{ plural(total, 'nome', 'nomes') }}</p>
      <div class="mt-3"><BotaoCopiar :texto="textoCopia" rotulo="Copiar resultado" /></div>
    </section>
  </div>
</template>
