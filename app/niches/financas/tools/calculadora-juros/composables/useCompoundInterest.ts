import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { formatarNumeroReais, formatarReais } from '../../../../../utils/moeda'
import { lerCampoReais } from '../../calculadora-13-salario/composables/campos'
import {
  LIMITES_JUROS,
  simularJurosCompostos,
  type EntradaJuros,
  type ResultadoJuros,
  type UnidadePrazo,
  type UnidadeTaxa,
} from './compoundInterest'

export type CampoValorJuros = 'inicial' | 'aporte'
const ATRASO_ARIA_LIVE_MS = 1000

/** Lê uma taxa digitada ("1", "0,8", "12.5"); null se inválida. */
export function lerTaxa(texto: string): number | null {
  const t = texto.trim().replace(/[.,]\s*$/, '')
  if (!/^\d+(?:[.,]\d+)?$/.test(t)) return null
  const n = Number(t.replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

const fmt = (n: number, casas: number) =>
  new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).format(n)

/** "30 meses (2 anos e 6 meses)". */
export function descreverPrazo(meses: number): string {
  const a = Math.floor(meses / 12)
  const m = meses % 12
  const mesesTxt = `${meses} ${meses === 1 ? 'mês' : 'meses'}`
  if (a === 0) return mesesTxt
  const partes = [`${a} ${a === 1 ? 'ano' : 'anos'}`]
  if (m > 0) partes.push(`${m} ${m === 1 ? 'mês' : 'meses'}`)
  return `${mesesTxt} (${partes.join(' e ')})`
}

export function useCompoundInterest() {
  const inicialTexto = ref('1.000,00')
  const aporteTexto = ref('0,00')
  const taxaTexto = ref('1')
  const unidadeTaxa = ref<UnidadeTaxa>('mes')
  const prazoTexto = ref<number | string>(12)
  const unidadePrazo = ref<UnidadePrazo>('meses')
  const modoTabela = ref<'ano' | 'mes' | null>(null)
  const mostrarTodas = ref(false)

  const inicial = computed(() => (inicialTexto.value.trim() ? lerCampoReais(inicialTexto.value) : 0))
  const aporte = computed(() => (aporteTexto.value.trim() ? lerCampoReais(aporteTexto.value) : 0))
  const taxa = computed(() => (taxaTexto.value.trim() ? lerTaxa(taxaTexto.value) : null))
  const prazo = computed(() => {
    const v = prazoTexto.value
    if (v === '' || v === null || v === undefined) return null
    const n = Number(v)
    return Number.isInteger(n) ? n : null
  })

  const erros = computed(() => {
    const e: Record<'inicial' | 'aporte' | 'taxa' | 'prazo', string | null> = {
      inicial: null, aporte: null, taxa: null, prazo: null,
    }
    if (inicial.value === null || inicial.value > LIMITES_JUROS.inicialMax) {
      e.inicial = 'Informe um valor entre R$ 0,00 e R$ 100.000.000,00.'
    }
    if (aporte.value === null || aporte.value > LIMITES_JUROS.aporteMax) {
      e.aporte = 'Informe um valor entre R$ 0,00 e R$ 10.000.000,00.'
    }
    if (taxaTexto.value.trim()) {
      const max = unidadeTaxa.value === 'ano' ? LIMITES_JUROS.taxaAnoMax : LIMITES_JUROS.taxaMesMax
      if (taxa.value === null || taxa.value > max) {
        e.taxa = `Informe uma taxa de 0 a ${fmt(max, 0)}% ${unidadeTaxa.value === 'ano' ? 'ao ano' : 'ao mês'}.`
      }
    }
    if (prazoTexto.value !== '' && prazoTexto.value !== null) {
      const max = unidadePrazo.value === 'anos' ? LIMITES_JUROS.mesesMax / 12 : LIMITES_JUROS.mesesMax
      if (prazo.value === null || prazo.value < 1 || prazo.value > max) {
        e.prazo = `Informe um número inteiro de 1 a ${max} ${unidadePrazo.value}.`
      }
    }
    return e
  })

  const semValores = computed(() => !(inicial.value || aporte.value))
  const completo = computed(
    () => taxa.value !== null && prazo.value !== null && !Object.values(erros.value).some(Boolean)
  )

  const resultado = computed<ResultadoJuros | null>(() => {
    if (!completo.value || semValores.value) return null
    const entrada: EntradaJuros = {
      inicial: inicial.value!,
      aporteMensal: aporte.value!,
      taxa: taxa.value!,
      unidadeTaxa: unidadeTaxa.value,
      prazo: prazo.value!,
      unidadePrazo: unidadePrazo.value,
    }
    try {
      return simularJurosCompostos(entrada)
    } catch {
      return null
    }
  })

  const estadoVazio = computed(() => {
    if (Object.values(erros.value).some(Boolean)) return 'Corrija os campos destacados para ver o resultado.'
    if (semValores.value && inicial.value !== null && aporte.value !== null) {
      return 'Informe um valor inicial ou um aporte mensal para simular.'
    }
    return 'Preencha a taxa e o prazo para ver o resultado.'
  })

  const taxaEquivalenteTexto = computed(() => {
    const r = resultado.value
    if (!r || unidadeTaxa.value !== 'ano') return null
    return `${fmt(taxa.value!, taxa.value! % 1 === 0 ? 0 : 2)}% ao ano ≈ ${fmt(r.taxaMensal * 100, 4)}% ao mês`
  })

  const percentualJuros = computed(() => {
    const r = resultado.value
    if (!r || r.montante <= 0) return 0
    return Math.round((r.juros / r.montante) * 1000) / 10
  })

  // Tabela: por ano acima de 24 meses; por mês até 24 (o usuário pode alternar).
  const modoEfetivo = computed<'ano' | 'mes'>(
    () => modoTabela.value ?? ((resultado.value?.meses ?? 0) > 24 ? 'ano' : 'mes')
  )
  const linhasTabela = computed(() => {
    const r = resultado.value
    if (!r) return []
    return modoEfetivo.value === 'ano' ? r.porAno : r.porMes
  })
  const linhasVisiveis = computed(() =>
    modoEfetivo.value === 'mes' && !mostrarTodas.value ? linhasTabela.value.slice(0, 60) : linhasTabela.value
  )
  watch(resultado, () => (mostrarTodas.value = false))

  function normalizar(campo: CampoValorJuros) {
    const texto = campo === 'inicial' ? inicialTexto : aporteTexto
    const v = lerCampoReais(texto.value)
    if (v !== null) texto.value = formatarNumeroReais(v)
  }

  // aria-live: só resultado válido, 1000 ms depois do último input, só se mudou
  const textoAoVivo = ref('')
  const textoResultado = computed(() =>
    resultado.value
      ? `Montante final: ${formatarReais(resultado.value.montante)}. Juros: ${formatarReais(resultado.value.juros)}.`
      : null
  )
  let timer: ReturnType<typeof setTimeout> | undefined
  const entradas = reactive({ inicialTexto, aporteTexto, taxaTexto, unidadeTaxa, prazoTexto, unidadePrazo })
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
    inicialTexto, aporteTexto, taxaTexto, unidadeTaxa, prazoTexto, unidadePrazo,
    erros, resultado, estadoVazio, taxaEquivalenteTexto, percentualJuros,
    modoTabela, modoEfetivo, linhasTabela, linhasVisiveis, mostrarTodas,
    textoAoVivo, normalizar,
  }
}
