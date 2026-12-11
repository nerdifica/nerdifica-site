<script setup lang="ts">
import { ref } from 'vue'
import type { CargaAmigo } from '../composables/linkAmigo'
import { dataBr } from '../composables/formatos'

defineProps<{ carga: CargaAmigo | null }>()
const emit = defineEmits<{ anuncio: [texto: string]; voltar: [] }>()

const mostrar = ref(false)

function alternar(para: string) {
  mostrar.value = !mostrar.value
  if (mostrar.value) emit('anuncio', `Você tirou ${para}`)
}
</script>

<template>
  <div v-if="carga" class="space-y-4">
    <h2 class="font-display text-xl font-semibold text-ink-950">Olá, {{ carga.de }}!</h2>
    <ul class="space-y-1 text-ink-950">
      <li v-if="carga.ev">Evento: {{ carga.ev }}</li>
      <li v-if="carga.val">Valor combinado: {{ carga.val }}</li>
      <li v-if="carga.dt">Data da troca: {{ dataBr(carga.dt) }}</li>
      <li>Código do sorteio: <strong class="font-display tracking-widest text-primary-400">{{ carga.c }}</strong></li>
    </ul>
    <div>
      <button type="button" class="btn btn-primary" :aria-expanded="mostrar" aria-controls="sa-revelado" @click="alternar(carga.para)">
        {{ mostrar ? 'Esconder' : 'Mostrar quem eu tirei' }}
      </button>
    </div>
    <div id="sa-revelado" class="rounded-[var(--radius-control)] bg-elevated p-4" :hidden="!mostrar">
      <p v-if="mostrar" class="text-sm text-ink-700">Seu amigo secreto é</p>
      <p v-if="mostrar" class="break-words font-display text-3xl text-primary-400">{{ carga.para }}</p>
    </div>
    <p class="text-sm text-ink-700">Este link é só seu. Se o organizador sortear de novo, confira se o código do sorteio é o mesmo que ele divulgou.</p>
    <p class="text-sm text-ink-700">Recarregou a página? Abra de novo o link que você recebeu.</p>
    <button type="button" class="btn btn-secondary btn-sm" @click="emit('voltar')">Fazer outro sorteio</button>
  </div>
  <div v-else class="space-y-4">
    <p class="text-ink-950">Este link de amigo secreto está incompleto ou foi alterado. Peça ao organizador para enviar de novo.</p>
    <button type="button" class="btn btn-secondary btn-sm" @click="emit('voltar')">Fazer outro sorteio</button>
  </div>
</template>
