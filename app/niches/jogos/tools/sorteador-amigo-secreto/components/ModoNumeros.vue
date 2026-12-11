<script setup lang="ts">
import { computed, ref } from 'vue'
import Campo from './Campo.vue'
import BotaoCopiar from './BotaoCopiar.vue'
import { rndPadrao } from '../composables/aleatorio'
import { sortearNumeros } from '../composables/sorteios'
import { carimbo, formatarInteiro, plural } from '../composables/formatos'

const emit = defineEmits<{ anuncio: [texto: string] }>()
const LIM = 1_000_000_000

const de = ref<number | string>(1)
const ate = ref<number | string>(100)
const quantidade = ref<number | string>(1)
const repetir = ref(false)
const crescente = ref(false)
const tentou = ref(false)
const tocado = ref({ de: false, ate: false, quantidade: false })
const resultado = ref<{ numeros: number[]; carimbo: string; de: number; ate: number; repetir: boolean } | null>(null)

const inteiroValido = (v: number | string) => v !== '' && Number.isInteger(Number(v)) && Math.abs(Number(v)) <= LIM

const erroDe = computed(() => (inteiroValido(de.value) ? null : 'Informe um número inteiro entre −1.000.000.000 e 1.000.000.000.'))
const erroAte = computed(() => {
  if (!inteiroValido(ate.value)) return 'Informe um número inteiro entre −1.000.000.000 e 1.000.000.000.'
  if (inteiroValido(de.value) && Number(ate.value) < Number(de.value)) return '"Até" precisa ser maior ou igual a "De".'
  return null
})
const erroQtd = computed(() => {
  const q = Number(quantidade.value)
  if (quantidade.value === '' || !Number.isInteger(q) || q < 1 || q > 1000) return 'Informe de 1 a 1.000 números.'
  if (!repetir.value && !erroDe.value && !erroAte.value) {
    const total = Number(ate.value) - Number(de.value) + 1
    if (q > total) return `O intervalo de ${formatarInteiro(Number(de.value))} a ${formatarInteiro(Number(ate.value))} só tem ${formatarInteiro(total)} ${total === 1 ? 'número' : 'números'}.`
  }
  return null
})
const ver = (erro: string | null, campo: 'de' | 'ate' | 'quantidade') =>
  tentou.value || tocado.value[campo] ? erro : null

function sortear() {
  tentou.value = true
  if (erroDe.value || erroAte.value || erroQtd.value) return
  const numeros = sortearNumeros(
    { de: Number(de.value), ate: Number(ate.value), quantidade: Number(quantidade.value), repetir: repetir.value },
    rndPadrao
  )
  resultado.value = { numeros, carimbo: carimbo(new Date()), de: Number(de.value), ate: Number(ate.value), repetir: repetir.value }
  emit(
    'anuncio',
    numeros.length <= 10
      ? `${plural(numeros.length, 'número sorteado', 'números sorteados')}: ${numeros.map(formatarInteiro).join(', ')}.`
      : `${plural(numeros.length, 'número sorteado', 'números sorteados')}; a lista está abaixo.`
  )
}

const exibidos = computed(() => {
  const n = resultado.value?.numeros ?? []
  return crescente.value ? [...n].sort((a, b) => a - b) : n
})
const complemento = computed(() =>
  resultado.value
    ? `entre ${formatarInteiro(resultado.value.de)} e ${formatarInteiro(resultado.value.ate)}, ${resultado.value.repetir ? 'com repetição' : 'sem repetição'}`
    : ''
)
const textoCopia = computed(() =>
  resultado.value ? `${exibidos.value.map(formatarInteiro).join(', ')}\n${resultado.value.carimbo} ${complemento.value}` : ''
)
</script>

<template>
  <div class="space-y-5">
    <div class="grid gap-4 sm:grid-cols-3">
      <Campo id="sx-de" label="De" :erro="ver(erroDe, 'de')">
        <template #default="{ id, describedby, invalid }">
          <input :id="id" v-model="de" type="number" step="1" inputmode="numeric" class="input mt-1" :class="{ 'border-error': invalid }"
            :aria-invalid="invalid ? 'true' : undefined" :aria-describedby="describedby" @blur="tocado.de = true" />
        </template>
      </Campo>
      <Campo id="sx-ate" label="Até" :erro="ver(erroAte, 'ate')">
        <template #default="{ id, describedby, invalid }">
          <input :id="id" v-model="ate" type="number" step="1" inputmode="numeric" class="input mt-1" :class="{ 'border-error': invalid }"
            :aria-invalid="invalid ? 'true' : undefined" :aria-describedby="describedby" @blur="tocado.ate = true" />
        </template>
      </Campo>
      <Campo id="sx-qtd" label="Quantos números" :erro="ver(erroQtd, 'quantidade')">
        <template #default="{ id, describedby, invalid }">
          <input :id="id" v-model="quantidade" type="number" min="1" max="1000" step="1" inputmode="numeric" class="input mt-1"
            :class="{ 'border-error': invalid }" :aria-invalid="invalid ? 'true' : undefined" :aria-describedby="describedby" @blur="tocado.quantidade = true" />
        </template>
      </Campo>
    </div>

    <div class="space-y-2 text-sm text-ink-950">
      <label class="flex items-center gap-2"><input v-model="repetir" type="checkbox" class="h-4 w-4 accent-primary-500" /> Permitir repetição</label>
      <label class="flex items-center gap-2"><input v-model="crescente" type="checkbox" class="h-4 w-4 accent-primary-500" /> Mostrar em ordem crescente</label>
    </div>

    <button type="button" class="btn btn-primary" @click="sortear">{{ resultado ? 'Sortear de novo' : 'Sortear' }}</button>

    <section v-if="resultado" class="rounded-[var(--radius-control)] bg-elevated p-4" aria-label="Resultado do sorteio">
      <p v-if="exibidos.length === 1" class="font-display text-2xl text-primary-400">{{ formatarInteiro(exibidos[0]!) }}</p>
      <ul v-else class="grid grid-cols-2 gap-x-4 gap-y-1 text-ink-950 sm:grid-cols-3">
        <li v-for="(n, i) in exibidos" :key="i">{{ formatarInteiro(n) }}</li>
      </ul>
      <p class="mt-3 text-sm text-ink-700">{{ resultado.carimbo }} {{ complemento }}</p>
      <div class="mt-3"><BotaoCopiar :texto="textoCopia" rotulo="Copiar resultado" /></div>
    </section>
  </div>
</template>
