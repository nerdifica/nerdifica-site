import type { FormatoCnpj } from './cnpj'
import { CAMPOS, CAMPOS_PADRAO, gerarLinhas, limitarQuantidade, type CampoId, type TipoPessoa } from './linhas'

export function useDataGenerator() {
  const quantity = ref(5)
  const tipo = ref<TipoPessoa>('fisica')
  const formatoCnpj = ref<FormatoCnpj>('numerico')
  // Cada tipo lembra as próprias colunas marcadas.
  const camposPorTipo = reactive<Record<TipoPessoa, CampoId[]>>({
    fisica: [...CAMPOS_PADRAO.fisica],
    juridica: [...CAMPOS_PADRAO.juridica],
  })
  const selectedFields = computed({
    get: () => camposPorTipo[tipo.value],
    set: (value: CampoId[]) => {
      camposPorTipo[tipo.value] = value
    },
  })
  const activeFields = computed(() => CAMPOS[tipo.value].filter((c) => selectedFields.value.includes(c.id)))
  const rows = ref<Partial<Record<CampoId, string>>[]>([])
  const avisoTabela = ref('')

  function generate() {
    rows.value = gerarLinhas({
      tipo: tipo.value,
      formatoCnpj: formatoCnpj.value,
      campos: selectedFields.value,
      quantidade: limitarQuantidade(quantity.value),
    })
  }

  // Trocar o tipo ou o formato do CNPJ gera uma tabela nova na hora.
  watch([tipo, formatoCnpj], () => {
    generate()
    avisoTabela.value = `Tabela de pessoa ${tipo.value === 'juridica' ? 'jurídica' : 'física'} gerada com ${rows.value.length} ${rows.value.length === 1 ? 'linha' : 'linhas'}.`
  })

  return { quantity, tipo, formatoCnpj, selectedFields, activeFields, rows, avisoTabela, generate }
}
