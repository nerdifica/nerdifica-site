<script setup lang="ts">
import { CAMPOS } from './composables/linhas'
import { useDataGenerator } from './composables/useDataGenerator'

const { quantity, tipo, formatoCnpj, selectedFields, activeFields, rows, avisoTabela, generate } = useDataGenerator()

const clampedQuantity = computed({
  get: () => quantity.value,
  set: (value: number) => {
    quantity.value = Math.min(Math.max(value || 1, 1), 10)
  },
})

const copied = ref(false)

function copyAll() {
  if (!rows.value.length) return
  const header = activeFields.value.map((field) => field.label).join('\t')
  const lines = rows.value.map((row) => activeFields.value.map((field) => row[field.id] ?? '').join('\t'))
  navigator.clipboard.writeText([header, ...lines].join('\n'))
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 1500)
}

generate()
</script>

<template>
  <div>
    <div class="flex flex-wrap items-end gap-6">
      <fieldset class="flex flex-wrap gap-4">
        <legend class="mb-1 text-sm font-medium text-ink-700">Tipo de pessoa</legend>
        <label class="flex items-center gap-2 text-sm text-ink-700">
          <input v-model="tipo" type="radio" name="gd-tipo" value="fisica" class="h-4 w-4 accent-primary-500" />
          Pessoa física
        </label>
        <label class="flex items-center gap-2 text-sm text-ink-700">
          <input v-model="tipo" type="radio" name="gd-tipo" value="juridica" class="h-4 w-4 accent-primary-500" />
          Pessoa jurídica
        </label>
      </fieldset>

      <fieldset v-if="tipo === 'juridica'" class="flex flex-wrap gap-4">
        <legend class="mb-1 text-sm font-medium text-ink-700">Formato do CNPJ</legend>
        <label class="flex items-center gap-2 text-sm text-ink-700">
          <input v-model="formatoCnpj" type="radio" name="gd-formato" value="numerico" class="h-4 w-4 accent-primary-500" />
          Numérico
        </label>
        <label class="flex items-center gap-2 text-sm text-ink-700">
          <input v-model="formatoCnpj" type="radio" name="gd-formato" value="alfanumerico" class="h-4 w-4 accent-primary-500" />
          Alfanumérico
        </label>
      </fieldset>

      <fieldset class="flex flex-wrap gap-4">
        <legend class="mb-1 text-sm font-medium text-ink-700">Campos</legend>
        <label v-for="field in CAMPOS[tipo]" :key="field.id" class="flex items-center gap-2 text-sm text-ink-700">
          <input
            v-model="selectedFields"
            type="checkbox"
            :value="field.id"
            :disabled="selectedFields.length === 1 && selectedFields.includes(field.id)"
            class="h-4 w-4 rounded accent-primary-500"
          />
          {{ field.label }}
        </label>
      </fieldset>

      <label class="text-sm font-medium text-ink-700">
        Quantidade
        <input
          v-model.number="clampedQuantity"
          type="number"
          min="1"
          max="10"
          class="input mt-1 block w-28"
        />
      </label>

      <button
        type="button"
        class="btn btn-primary btn-sm"
        @click="generate"
      >
        Gerar
      </button>
    </div>

    <div class="mt-8">
      <div class="flex items-center justify-between">
        <h3 class="font-display font-semibold text-ink-950">Resultado</h3>
        <button
          type="button"
          class="link text-sm font-semibold"
          @click="copyAll"
        >
          {{ copied ? 'Copiado!' : 'Copiar tudo' }}
        </button>
      </div>
      <div class="mt-3 overflow-x-auto rounded-control border border-border bg-elevated">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="divide-x divide-border border-b border-border bg-surface">
              <th v-for="field in activeFields" :key="field.id" class="px-4 py-2 font-medium text-ink-700">
                {{ field.label }}
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr v-for="(row, index) in rows" :key="index" class="divide-x divide-border">
              <td v-for="field in activeFields" :key="field.id" class="px-4 py-2 font-mono text-ink-950">
                {{ row[field.id] }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <p class="sr-only" aria-live="polite" aria-atomic="true">{{ avisoTabela }}</p>
  </div>
</template>
