<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  id: string
  label: string
  dica?: string
  erro?: string | null
  aviso?: string | null
}>()

const describedby = computed(() =>
  [props.dica ? `${props.id}-dica` : '', `${props.id}-aviso`, `${props.id}-erro`].filter(Boolean).join(' ')
)
</script>

<template>
  <div class="min-w-0">
    <label :for="id" class="block text-sm font-medium text-ink-950">{{ label }}</label>
    <slot :id="id" :describedby="describedby" :invalid="!!erro" />
    <p v-if="dica" :id="`${id}-dica`" class="mt-1 text-sm text-ink-700">{{ dica }}</p>
    <p :id="`${id}-aviso`" class="text-sm text-warning">
      <template v-if="aviso">{{ aviso }}</template>
    </p>
    <p :id="`${id}-erro`" class="text-sm text-ink-950">
      <template v-if="erro">
        <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erro }}
      </template>
    </p>
  </div>
</template>
