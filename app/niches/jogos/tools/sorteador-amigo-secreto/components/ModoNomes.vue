<script setup lang="ts">
import { computed, ref } from 'vue'
import Campo from './Campo.vue'
import BotaoCopiar from './BotaoCopiar.vue'
import { rndPadrao } from '../composables/aleatorio'
import { chaveComparacao, lerLista } from '../composables/lista'
import { sortearNomes } from '../composables/sorteios'
import { carimbo, juntar, plural } from '../composables/formatos'

const emit = defineEmits<{ anuncio: [texto: string] }>()

const texto = ref('')
const quantidade = ref<number | string>(1)
const removerRepetidos = ref(true)
const lista = ref(false)
const tentou = ref(false)
const tocado = ref({ texto: false, quantidade: false })
const resultado = ref<{ nomes: string[]; carimbo: string; total: number } | null>(null)

const lida = computed(() => lerLista(texto.value))
const base = computed(() => {
  if (!removerRepetidos.value) return lida.value.itens
  const vistos = new Set<string>()
  return lida.value.itens.filter((i) => {
    const k = chaveComparacao(i)
    if (vistos.has(k)) return false
    vistos.add(k)
    return true
  })
})

const erroTexto = computed(() => {
  if (lida.value.erros.length) return lida.value.erros[0]!
  if (lida.value.itens.length > 1000) return 'A lista pode ter no máximo 1.000 nomes.'
  if (lida.value.itens.length === 0) return tentou.value ? 'Digite pelo menos um nome.' : null
  return null
})
const erroQuantidade = computed(() => {
  if (lista.value) return null
  const q = Number(quantidade.value)
  if (quantidade.value === '' || !Number.isInteger(q) || q < 1) return tentou.value || tocado.value.quantidade ? 'Informe um número inteiro a partir de 1.' : null
  if (base.value.length > 0 && q > base.value.length) return `A lista só tem ${plural(base.value.length, 'nome', 'nomes')}.`
  return null
})
const avisoRepetidos = computed(() =>
  !removerRepetidos.value && lida.value.repetidos.length
    ? `A lista tem ${lida.value.repetidos.length} ${lida.value.repetidos.length === 1 ? 'nome repetido' : 'nomes repetidos'}; eles contam como chances extras.`
    : null
)
const mostraErroTexto = computed(() => (tentou.value || tocado.value.texto ? erroTexto.value : null))
const mostraErroQtd = computed(() => (tentou.value || tocado.value.quantidade ? erroQuantidade.value : null))

function sortear() {
  tentou.value = true
  if (erroTexto.value || erroQuantidade.value) return
  const k = lista.value ? base.value.length : Number(quantidade.value)
  const nomes = sortearNomes(base.value, k, rndPadrao)
  resultado.value = { nomes, carimbo: carimbo(new Date()), total: base.value.length }
  emit(
    'anuncio',
    nomes.length <= 10
      ? `${plural(nomes.length, 'nome sorteado', 'nomes sorteados')}: ${juntar(nomes)}.`
      : `${plural(nomes.length, 'nome sorteado', 'nomes sorteados')}; a lista está abaixo.`
  )
}

const textoCopia = computed(() =>
  resultado.value
    ? `${resultado.value.nomes.map((n, i) => `${i + 1}º ${n}`).join('\n')}\n${resultado.value.carimbo} entre ${plural(resultado.value.total, 'nome', 'nomes')}`
    : ''
)
</script>

<template>
  <div class="space-y-5">
    <Campo id="sn-lista" label="Lista de nomes" dica="Um nome por linha. Também vale uma linha só, separada por vírgula." :erro="mostraErroTexto">
      <template #default="{ id, describedby, invalid }">
        <textarea
          :id="id" v-model="texto" rows="8" class="input mt-1" :class="{ 'border-error': invalid }"
          placeholder="Ana&#10;Bruno&#10;Carla" :aria-invalid="invalid ? 'true' : undefined" :aria-describedby="describedby"
          @blur="tocado.texto = true"
        />
      </template>
    </Campo>
    <p class="-mt-3 text-sm text-ink-700">{{ plural(lida.itens.length, 'nome', 'nomes') }}</p>

    <Campo id="sn-quantidade" label="Quantos sortear" :erro="mostraErroQtd" :aviso="avisoRepetidos">
      <template #default="{ id, describedby, invalid }">
        <input
          :id="id" v-model="quantidade" type="number" min="1" step="1" inputmode="numeric" class="input mt-1 max-w-[10rem]"
          :class="{ 'border-error': invalid }" :disabled="lista" :aria-invalid="invalid ? 'true' : undefined"
          :aria-describedby="describedby" @blur="tocado.quantidade = true"
        />
      </template>
    </Campo>

    <div class="space-y-2 text-sm text-ink-950">
      <label class="flex items-center gap-2"><input v-model="removerRepetidos" type="checkbox" class="h-4 w-4 accent-primary-500" /> Remover nomes repetidos</label>
      <label class="flex items-center gap-2"><input v-model="lista" type="checkbox" class="h-4 w-4 accent-primary-500" /> Mostrar a lista inteira embaralhada</label>
    </div>

    <button type="button" class="btn btn-primary" @click="sortear">{{ resultado ? 'Sortear de novo' : 'Sortear' }}</button>

    <section v-if="resultado" class="rounded-[var(--radius-control)] bg-elevated p-4" aria-label="Resultado do sorteio">
      <p v-if="resultado.nomes.length === 1" class="font-display text-2xl text-primary-400">{{ resultado.nomes[0] }}</p>
      <ol v-else class="list-decimal space-y-1 pl-6 text-ink-950">
        <li v-for="(n, i) in resultado.nomes" :key="i">{{ n }}</li>
      </ol>
      <p class="mt-3 text-sm text-ink-700">{{ resultado.carimbo }} entre {{ plural(resultado.total, 'nome', 'nomes') }}</p>
      <div class="mt-3"><BotaoCopiar :texto="textoCopia" rotulo="Copiar resultado" /></div>
    </section>
  </div>
</template>
