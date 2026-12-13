<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import Campo from './Campo.vue'
import BotaoCopiar from './BotaoCopiar.vue'
import { rndPadrao } from '../composables/aleatorio'
import { mensagemErroAmigo, sortearAmigoSecreto, type Restricao } from '../composables/amigoSecreto'
import { chaveComparacao, lerLista } from '../composables/lista'
import { codificarLinks, type CargaAmigo } from '../composables/linkAmigo'
import { copiarTexto } from '../composables/formatos'

const emit = defineEmits<{ anuncio: [texto: string] }>()

interface LinhaRestricao {
  id: number
  de: string
  para: string
  dois: boolean
}
interface LinkParticipante {
  nome: string
  link: string
  enviado: boolean
  copiado: boolean
}

const texto = ref('')
const linhas = ref<LinhaRestricao[]>([])
const rodaUnica = ref(false)
const evento = ref('')
const valor = ref('')
const dataTroca = ref('')
const tentou = ref(false)
const tocado = ref({ texto: false })
const erroSorteio = ref<string | null>(null)
const sorteio = ref<{ codigo: string; links: LinkParticipante[] } | null>(null)
const copiouTodos = ref(false)
const podeCompartilhar = ref(false)
let proximoId = 1

onMounted(() => {
  podeCompartilhar.value = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
})

const lida = computed(() => lerLista(texto.value, { maxCaracteres: 40 }))
const nomes = computed(() => lida.value.itens)

const erroTexto = computed(() => {
  if (lida.value.erros.length) return lida.value.erros[0]!.replace('60', '40')
  if (nomes.value.length > 100) return 'O amigo secreto aceita no máximo 100 participantes.'
  if (lida.value.repetidos.length) return `${lida.value.repetidos[0]} aparece mais de uma vez; diferencie, por exemplo Ana S. e Ana P.`
  if (nomes.value.length < 3) return tentou.value ? 'Digite pelo menos 3 nomes.' : null
  return null
})
const mostraTexto = computed(() => (tentou.value || tocado.value.texto ? erroTexto.value : null))

const chaves = computed(() => new Set(nomes.value.map(chaveComparacao)))
const noLista = (n: string) => n !== '' && chaves.value.has(chaveComparacao(n))
const completas = computed(() => linhas.value.filter((l) => l.de && l.para))
const validas = computed(() => completas.value.filter((l) => noLista(l.de) && noLista(l.para) && chaveComparacao(l.de) !== chaveComparacao(l.para)))
const incompletas = computed(() => linhas.value.length - completas.value.length)
const descartadas = computed(() => completas.value.filter((l) => !noLista(l.de) || !noLista(l.para)).length)
const mesmaPessoa = computed(() => completas.value.some((l) => chaveComparacao(l.de) === chaveComparacao(l.para)))
const erroRestricao = computed(() => (mesmaPessoa.value ? 'Escolha duas pessoas diferentes em cada restrição.' : null))
const avisoRestricao = computed(() => {
  const partes: string[] = []
  if (incompletas.value) partes.push(`${incompletas.value} ${incompletas.value === 1 ? 'restrição incompleta foi ignorada' : 'restrições incompletas foram ignoradas'}`)
  if (descartadas.value) partes.push(`${descartadas.value} ${descartadas.value === 1 ? 'restrição com nome que saiu da lista foi descartada' : 'restrições com nome que saiu da lista foram descartadas'}`)
  return partes.length ? `${partes.join('; ')}.` : null
})

function adicionarRestricao() {
  if (linhas.value.length >= 100) return
  linhas.value.push({ id: proximoId++, de: '', para: '', dois: true })
}
const removerRestricao = (id: number) => (linhas.value = linhas.value.filter((l) => l.id !== id))

function sortear() {
  tentou.value = true
  erroSorteio.value = null
  if (erroTexto.value || erroRestricao.value) return
  const restricoes: Restricao[] = validas.value.map((l) => ({ de: l.de, para: l.para, doisSentidos: l.dois }))
  const r = sortearAmigoSecreto(nomes.value, restricoes, { rodaUnica: rodaUnica.value }, rndPadrao)
  if (!r.ok) {
    sorteio.value = null
    erroSorteio.value = mensagemErroAmigo(r)
    return
  }
  const cargas: CargaAmigo[] = r.pares.map((p) => {
    const c: CargaAmigo = { v: 1, c: r.codigo, de: p.de, para: p.para }
    if (evento.value.trim()) c.ev = evento.value.trim()
    if (valor.value.trim()) c.val = valor.value.trim()
    if (dataTroca.value) c.dt = dataTroca.value
    return c
  })
  const base = `${location.origin}${location.pathname}`
  const links = codificarLinks(base, cargas)
  // Os pares só existem dentro dos links; o que fica na tela são nomes e links.
  sorteio.value = {
    codigo: r.codigo,
    links: r.pares.map((p, i) => ({ nome: p.de, link: links[i]!, enviado: false, copiado: false })),
  }
  copiouTodos.value = false
  emit('anuncio', `Sorteio ${r.codigo} pronto: ${links.length} links gerados.`)
}

async function copiarLink(item: LinkParticipante) {
  if (await copiarTexto(item.link)) {
    item.copiado = true
    setTimeout(() => (item.copiado = false), 2000)
  }
}
async function compartilhar(item: LinkParticipante) {
  try {
    await navigator.share({ title: 'Seu amigo secreto', text: 'Abra só você: ', url: item.link })
  } catch {
    /* o usuário fechou o menu de compartilhar */
  }
}
const textoTodos = computed(() => sorteio.value?.links.map((l) => `${l.nome}: ${l.link}`).join('\n') ?? '')
async function copiarTodos() {
  if (await copiarTexto(textoTodos.value)) {
    copiouTodos.value = true
    setTimeout(() => (copiouTodos.value = false), 2000)
  }
}
</script>

<template>
  <div class="space-y-5">
    <Campo id="sa-lista" label="Participantes" dica="Um nome por linha, de 3 a 100 nomes, até 40 caracteres cada." :erro="mostraTexto">
      <template #default="{ id, describedby, invalid }">
        <textarea :id="id" v-model="texto" rows="8" class="input mt-1" :class="{ 'border-error': invalid }" placeholder="Ana&#10;Bruno&#10;Carla&#10;Davi"
          :aria-invalid="invalid ? 'true' : undefined" :aria-describedby="describedby" @blur="tocado.texto = true" />
      </template>
    </Campo>

    <details class="rounded-[var(--radius-control)] border border-border bg-surface p-3">
      <summary class="cursor-pointer text-sm font-medium text-ink-950">
        Restrições (opcional)
        <span v-if="validas.length" class="pill ml-2">{{ validas.length }} {{ validas.length === 1 ? 'restrição' : 'restrições' }}</span>
      </summary>
      <p class="mt-2 text-sm text-ink-700">Use para casais ou irmãos que não devem se tirar. Os nomes vêm da lista acima.</p>
      <ul class="mt-3 space-y-3">
        <li v-for="(l, i) in linhas" :key="l.id" class="grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label :for="`sa-r${l.id}-de`" class="block text-sm font-medium text-ink-950">Quem {{ i + 1 }}</label>
            <select :id="`sa-r${l.id}-de`" v-model="l.de" class="input mt-1">
              <option value="">Escolha</option>
              <option v-for="n in nomes" :key="n" :value="n">{{ n }}</option>
            </select>
          </div>
          <div>
            <label :for="`sa-r${l.id}-para`" class="block text-sm font-medium text-ink-950">Não pode tirar {{ i + 1 }}</label>
            <select :id="`sa-r${l.id}-para`" v-model="l.para" class="input mt-1">
              <option value="">Escolha</option>
              <option v-for="n in nomes" :key="n" :value="n">{{ n }}</option>
            </select>
          </div>
          <div class="flex flex-wrap items-center gap-3 sm:col-span-3">
            <label class="flex items-center gap-2 text-sm text-ink-950"><input v-model="l.dois" type="checkbox" class="h-4 w-4 accent-primary-500" /> Nos dois sentidos</label>
            <button type="button" class="btn btn-secondary btn-sm" @click="removerRestricao(l.id)">Remover<span class="sr-only"> restrição {{ i + 1 }}</span></button>
          </div>
        </li>
      </ul>
      <button type="button" class="btn btn-secondary btn-sm mt-3" :disabled="linhas.length >= 100" @click="adicionarRestricao">Adicionar restrição</button>
      <p id="sa-restricao-aviso" class="mt-2 text-sm text-warning"><template v-if="avisoRestricao">{{ avisoRestricao }}</template></p>
      <p id="sa-restricao-erro" class="text-sm text-ink-950">
        <template v-if="erroRestricao"><Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erroRestricao }}</template>
      </p>
    </details>

    <label class="flex items-start gap-2 text-sm text-ink-950">
      <input v-model="rodaUnica" type="checkbox" class="mt-0.5 h-4 w-4 accent-primary-500" />
      Formar uma roda só (cada um entrega para o próximo, sem pares que se tiram)
    </label>

    <div class="grid gap-4 sm:grid-cols-3">
      <Campo id="sa-evento" label="Nome do evento (opcional)">
        <template #default="{ id, describedby }">
          <input :id="id" v-model="evento" type="text" maxlength="60" class="input mt-1" :aria-describedby="describedby" />
        </template>
      </Campo>
      <Campo id="sa-valor" label="Valor combinado (opcional)">
        <template #default="{ id, describedby }">
          <input :id="id" v-model="valor" type="text" maxlength="30" placeholder="Ex.: até R$ 80" class="input mt-1" :aria-describedby="describedby" />
        </template>
      </Campo>
      <Campo id="sa-data" label="Data da troca (opcional)">
        <template #default="{ id, describedby }">
          <input :id="id" v-model="dataTroca" type="date" class="input mt-1" :aria-describedby="describedby" />
        </template>
      </Campo>
    </div>

    <button type="button" class="btn btn-primary" @click="sortear">{{ sorteio ? 'Sortear de novo' : 'Sortear amigo secreto' }}</button>

    <p v-if="erroSorteio" class="text-sm text-ink-950">
      <Icon name="i-heroicons-exclamation-circle" class="mr-1 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" />{{ erroSorteio }}
    </p>

    <section v-if="sorteio" class="rounded-[var(--radius-control)] bg-elevated p-4" aria-label="Links do sorteio">
      <p class="text-sm text-ink-700">Código do sorteio</p>
      <p class="font-display text-3xl tracking-widest text-primary-400">{{ sorteio.codigo }}</p>
      <p class="mt-2 text-sm text-ink-950">Mande para cada pessoa só o link dela. Se sortear de novo, os links antigos deixam de valer: avise o grupo do código novo.</p>
      <p class="mt-2 text-sm text-ink-950">Não feche esta página antes de enviar todos os links: nada fica salvo.</p>
      <ul class="mt-4 divide-y divide-border">
        <li v-for="(item, i) in sorteio.links" :key="i" class="flex flex-wrap items-center gap-2 py-2">
          <span class="min-w-0 flex-1 break-words font-medium text-ink-950">{{ item.nome }}</span>
          <label class="flex items-center gap-1 text-sm text-ink-700">
            <input v-model="item.enviado" type="checkbox" class="h-4 w-4 accent-primary-500" /> Enviado<span class="sr-only"> para {{ item.nome }}</span>
          </label>
          <button type="button" class="btn btn-secondary btn-sm" @click="copiarLink(item)">{{ item.copiado ? 'Copiado' : 'Copiar link' }}<span class="sr-only"> de {{ item.nome }}</span></button>
          <button v-if="podeCompartilhar" type="button" class="btn btn-secondary btn-sm" @click="compartilhar(item)">Compartilhar<span class="sr-only"> link de {{ item.nome }}</span></button>
        </li>
      </ul>
      <div class="mt-4">
        <button type="button" class="btn btn-secondary btn-sm" @click="copiarTodos">{{ copiouTodos ? 'Copiado' : 'Copiar todos os links' }}</button>
        <p class="mt-2 text-sm text-ink-700">Quem tiver essa lista consegue ver todos os pares.</p>
      </div>
    </section>
  </div>
</template>
