<script setup lang="ts">
import { ref } from 'vue'
import { copiarTexto } from '../composables/formatos'

const props = defineProps<{ texto: string; rotulo: string; rotuloCopiado?: string }>()
const copiado = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copiar() {
  if (await copiarTexto(props.texto)) {
    copiado.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (copiado.value = false), 2000)
  }
}
</script>

<template>
  <button type="button" class="btn btn-secondary btn-sm" @click="copiar">
    {{ copiado ? (rotuloCopiado ?? 'Copiado') : rotulo }}
  </button>
</template>
