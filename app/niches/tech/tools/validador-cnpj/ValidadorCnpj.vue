<script setup lang="ts">
import { useValidadorCnpj } from './composables/useValidadorCnpj'

const { texto, mensagem, calculo, textoAoVivo } = useValidadorCnpj()
</script>

<template>
  <div>
    <label class="block text-sm font-medium text-ink-950" for="vc-cnpj">
      CNPJ
      <input
        id="vc-cnpj"
        v-model="texto"
        type="text"
        autocapitalize="characters"
        autocomplete="off"
        spellcheck="false"
        maxlength="40"
        class="input mt-1 block w-full font-mono"
        :class="mensagem.tipo === 'erro' ? 'border-error' : ''"
        :aria-invalid="mensagem.tipo === 'erro' ? 'true' : undefined"
        aria-describedby="vc-resultado vc-aviso"
      />
    </label>

    <p
      id="vc-resultado"
      class="mt-3 text-sm"
      :class="mensagem.tipo === 'ok' ? 'font-semibold text-ink-950' : mensagem.tipo === 'erro' ? 'text-ink-950' : 'text-ink-700'"
    >
      <span v-if="mensagem.tipo === 'ok'" aria-hidden="true">✓ </span>
      <span v-else-if="mensagem.tipo === 'erro'" aria-hidden="true">✗ </span>
      {{ mensagem.texto }}
    </p>

    <p id="vc-aviso" class="mt-2 text-sm text-ink-700">
      Dígitos corretos não provam que a empresa existe. Para isso, consulte a Receita Federal.
    </p>

    <details v-if="calculo" class="mt-6 rounded-control border border-border bg-elevated p-4">
      <summary class="cursor-pointer text-sm font-semibold text-ink-950">Como a conta foi feita</summary>
      <div v-for="(passo, i) in [calculo.primeiro, calculo.segundo]" :key="i" class="mt-4">
        <h3 class="text-sm font-semibold text-ink-950">{{ i === 0 ? 'Primeiro' : 'Segundo' }} dígito verificador</h3>
        <div class="mt-2 overflow-x-auto">
          <table class="w-full text-left text-sm">
            <caption class="sr-only">Caracteres, valores e pesos do {{ i === 0 ? 'primeiro' : 'segundo' }} dígito</caption>
            <tbody class="font-mono">
              <tr>
                <th scope="row" class="pr-3 font-medium text-ink-700">Caractere</th>
                <td v-for="(item, k) in passo.itens" :key="k" class="px-1.5 text-ink-950">{{ item.caractere }}</td>
              </tr>
              <tr>
                <th scope="row" class="pr-3 font-medium text-ink-700">Valor</th>
                <td v-for="(item, k) in passo.itens" :key="k" class="px-1.5 text-ink-950">{{ item.valor }}</td>
              </tr>
              <tr>
                <th scope="row" class="pr-3 font-medium text-ink-700">Peso</th>
                <td v-for="(item, k) in passo.itens" :key="k" class="px-1.5 text-ink-950">{{ item.peso }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="mt-2 text-sm text-ink-700">
          Soma {{ passo.soma }}; resto da divisão por 11 = {{ passo.resto }}; dígito = {{ passo.dv }}.
        </p>
      </div>
    </details>

    <p class="sr-only" aria-live="polite" aria-atomic="true">{{ textoAoVivo }}</p>
  </div>
</template>
