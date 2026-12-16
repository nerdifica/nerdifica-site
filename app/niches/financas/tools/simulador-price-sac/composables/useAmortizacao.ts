import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { formatarNumeroReais, formatarReais } from '../../../../../utils/moeda'
import { lerCampoReais } from '../../calculadora-13-salario/composables/campos'
import { descreverPrazo, lerTaxa } from '../../calculadora-juros/composables/useCompoundInterest'
import {
  compararPriceSac,
  LIMITES_FINANCIAMENTO,
  type Comparacao,
  type UnidadePrazo,
  type UnidadeTaxa,
} from './amortizacao'

const ATRASO_ARIA_LIVE_MS = 1000
const LINHAS_INICIAIS = 12

const fmt = (n: number, casas: number) =>
  new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).format(n)

export { descreverPrazo }

export function useAmortizacao() {
  const valorTexto = ref('200.000,00')
  const taxaTexto = ref('10')
  const unidadeTaxa = ref<UnidadeTaxa>('ano')
  const prazoTexto = ref<number | string>(30)
  const unidadePrazo = ref<UnidadePrazo>('anos')
  const sistemaMobile = ref<'price' | 'sac'>('price')
  const mostrarTodas = ref(false)

  const valor = computed(() => (valorTexto.value.trim() ? lerCampoReais(valorTexto.value) : null))
  const taxa = computed(() => (taxaTexto.value.trim() ? lerTaxa(taxaTexto.value) : null))
  const prazo = computed(() => {
    const v = prazoTexto.value
    if (v === '' || v === null || v === undefined) return null
    const n = Number(v)
    return Number.isFinite(n) ? n : null
  })

  const erros = computed(() => {
    const e: Record<'valor' | 'taxa' | 'prazo', string | null> = { valor: null, taxa: null, prazo: null }
    if (valorTexto.value.trim() && (valor.value === null || valor.value <= 0 || valor.value > LIMITES_FINANCIAMENTO.valorMax)) {
      e.valor = 'Informe um valor maior que R$ 0,00 e até R$ 100.000.000,00.'
    }
    if (taxaTexto.value.trim()) {
      const max = unidadeTaxa.value === 'ano' ? LIMITES_FINANCIAMENTO.taxaAnoMax : LIMITES_FINANCIAMENTO.taxaMesMax
      if (taxa.value === null || taxa.value > max) {
        e.taxa = `Informe uma taxa de 0 a ${fmt(max, 0)}% ${unidadeTaxa.value === 'ano' ? 'ao ano' : 'ao mês'}.`
      }
    }
    if (prazoTexto.value !== '' && prazoTexto.value !== null) {
      const max = unidadePrazo.value === 'anos' ? LIMITES_FINANCIAMENTO.mesesMax / 12 : LIMITES_FINANCIAMENTO.mesesMax
      if (prazo.value === null || !Number.isInteger(prazo.value) || prazo.value < 1 || prazo.value > max) {
        e.prazo = `Informe um número inteiro de 1 a ${max} ${unidadePrazo.value}.`
      }
    }
    return e
  })

  const completo = computed(
    () => valor.value !== null && taxa.value !== null && prazo.value !== null && !Object.values(erros.value).some(Boolean)
  )

  const resultado = computed<Comparacao | null>(() => {
    if (!completo.value) return null
    try {
      return compararPriceSac({
        valor: valor.value!,
        taxa: taxa.value!,
        unidadeTaxa: unidadeTaxa.value,
        prazo: prazo.value!,
        unidadePrazo: unidadePrazo.value,
      })
    } catch {
      return null
    }
  })

  const estadoVazio = computed(() =>
    Object.values(erros.value).some(Boolean)
      ? 'Corrija os campos destacados para ver o resultado.'
      : 'Preencha o valor, a taxa e o prazo para ver o resultado.'
  )

  const taxaEquivalenteTexto = computed(() => {
    const r = resultado.value
    if (!r || unidadeTaxa.value !== 'ano') return null
    return `${fmt(taxa.value!, taxa.value! % 1 === 0 ? 0 : 2)}% ao ano ≈ ${fmt(r.taxaMensal * 100, 4)}% ao mês`
  })

  const frase = computed(() => {
    const r = resultado.value
    if (!r) return null
    if (r.mesVirada !== null) {
      return `No SAC, a primeira parcela é ${formatarReais(r.sac.primeira - r.price.primeira)} maior, mas o total de juros é ${formatarReais(r.diferencaJuros)} menor. A partir do mês ${r.mesVirada}, a parcela do SAC fica menor que a do Price.`
    }
    if (Math.abs(r.diferencaJuros) < 0.005) return 'Com esses dados, os dois sistemas custam o mesmo.'
    return `O total de juros do Price é ${formatarReais(r.diferencaJuros)} maior que o do SAC.`
  })

  const linhasVisiveis = computed(() => {
    const r = resultado.value
    if (!r) return []
    const n = mostrarTodas.value ? r.meses : Math.min(LINHAS_INICIAIS, r.meses)
    return Array.from({ length: n }, (_, k) => ({ price: r.price.linhas[k]!, sac: r.sac.linhas[k]! }))
  })
  watch(resultado, () => (mostrarTodas.value = false))

  function normalizar() {
    const v = lerCampoReais(valorTexto.value)
    if (v !== null) valorTexto.value = formatarNumeroReais(v)
  }

  const textoAoVivo = ref('')
  const textoResultado = computed(() => {
    const r = resultado.value
    if (!r) return null
    return `Price: primeira parcela ${formatarReais(r.price.primeira)}, juros ${formatarReais(r.price.totalJuros)}. SAC: primeira parcela ${formatarReais(r.sac.primeira)}, juros ${formatarReais(r.sac.totalJuros)}.`
  })
  let timer: ReturnType<typeof setTimeout> | undefined
  const entradas = reactive({ valorTexto, taxaTexto, unidadeTaxa, prazoTexto, unidadePrazo })
  watch(
    () => ({ ...entradas }),
    () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        const t = textoResultado.value
        if (t && t !== textoAoVivo.value) textoAoVivo.value = t
      }, ATRASO_ARIA_LIVE_MS)
    }
  )
  onBeforeUnmount(() => clearTimeout(timer))

  return {
    valorTexto, taxaTexto, unidadeTaxa, prazoTexto, unidadePrazo,
    erros, resultado, estadoVazio, taxaEquivalenteTexto, frase,
    sistemaMobile, mostrarTodas, linhasVisiveis, textoAoVivo, normalizar,
  }
}
