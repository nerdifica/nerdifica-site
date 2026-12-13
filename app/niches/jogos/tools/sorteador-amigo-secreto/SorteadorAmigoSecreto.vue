<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import ModoNomes from './components/ModoNomes.vue'
import ModoNumeros from './components/ModoNumeros.vue'
import ModoTimes from './components/ModoTimes.vue'
import ModoAmigoSecreto from './components/ModoAmigoSecreto.vue'
import RevelacaoAmigo from './components/RevelacaoAmigo.vue'
import { decodificarFragmento, PREFIXO_FRAGMENTO, type CargaAmigo } from './composables/linkAmigo'

type Modo = 'nomes' | 'numeros' | 'times' | 'amigo'
const modos: { id: Modo; rotulo: string }[] = [
  { id: 'nomes', rotulo: 'Nomes' },
  { id: 'numeros', rotulo: 'Números' },
  { id: 'times', rotulo: 'Times' },
  { id: 'amigo', rotulo: 'Amigo secreto' },
]

const modo = ref<Modo>('nomes')
const anuncio = ref('')
const emRevelacao = ref(false)
const carga = ref<CargaAmigo | null>(null)
const versao = ref(0) // muda a cada link lido, para a revelação começar sempre escondida

// Único ponto de anúncio: nunca recebe pares do amigo secreto.
function anunciar(texto: string) {
  anuncio.value = ''
  requestAnimationFrame(() => (anuncio.value = texto))
}

// Lê o par do fragmento (#amigo=...), guarda em memória e apaga o fragmento da barra de endereço.
function lerFragmento() {
  if (!window.location.hash.startsWith(PREFIXO_FRAGMENTO)) return
  carga.value = decodificarFragmento(window.location.hash)
  versao.value++
  emRevelacao.value = true
  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
}

onMounted(() => {
  lerFragmento()
  // Link colado na aba que já está na ferramenta: só o fragmento muda, a página não recarrega.
  window.addEventListener('hashchange', lerFragmento)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', lerFragmento))

function voltar() {
  emRevelacao.value = false
  carga.value = null
  anuncio.value = ''
}
</script>

<template>
  <div>
    <p class="sr-only" aria-live="polite" aria-atomic="true">{{ anuncio }}</p>

    <RevelacaoAmigo v-if="emRevelacao" :key="versao" :carga="carga" @anuncio="anunciar" @voltar="voltar" />

    <template v-else>
      <fieldset>
        <legend class="text-sm font-medium text-ink-950">O que você quer sortear?</legend>
        <div class="mt-2 flex flex-wrap gap-2">
          <label
            v-for="m in modos" :key="m.id"
            class="pill cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-400"
            :class="modo === m.id ? 'bg-primary-500 !text-bg' : ''"
          >
            <input v-model="modo" type="radio" name="sa-modo" :value="m.id" class="sr-only" />
            {{ m.rotulo }}
          </label>
        </div>
      </fieldset>

      <div class="mt-6">
        <ModoNomes v-if="modo === 'nomes'" @anuncio="anunciar" />
        <ModoNumeros v-else-if="modo === 'numeros'" @anuncio="anunciar" />
        <ModoTimes v-else-if="modo === 'times'" @anuncio="anunciar" />
        <ModoAmigoSecreto v-else @anuncio="anunciar" />
      </div>
    </template>
  </div>
</template>
