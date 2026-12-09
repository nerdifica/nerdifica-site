import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import {
  arredondarCentavos,
  formatarData,
  formatarNumeroReais,
  formatarReais,
} from '../../../../../utils/moeda'
import { classificarData, lerCampoReais } from './campos'
import { REGRAS_2026 } from './regras2026'
import {
  calcularDecimoTerceiro,
  mesesQueContam,
  type MesAvo,
  type Periodo,
  type Resultado13,
} from './decimoTerceiro'

export type CampoValor = 'salario' | 'media' | 'pensao' | 'primeira'
export type ModoPeriodo = 'meses' | 'admissao'

const MAX_VALOR = 1_000_000
const MAX_DEPENDENTES = 20
const ATRASO_ARIA_LIVE_MS = 1000

/** "2026-12-18" -> "18/12" */
export function diaMes(iso: string): string {
  return formatarData(iso).slice(0, 5)
}

/** As funções puras lançam ErroEntrada13 em entrada inválida; a tela valida antes, isto é só rede de segurança. */
function seguro<T>(fn: () => T): T | null {
  try {
    return fn()
  } catch {
    return null
  }
}

/**
 * Estado, validação por campo e texto do aria-live da calculadora de 13º.
 * Campo vazio nunca tem erro; o resultado só existe com todos os campos válidos.
 */
export function useDecimoTerceiro() {
  const regras = REGRAS_2026
  const { datas } = regras

  const salarioTexto = ref('')
  const modoPeriodo = ref<ModoPeriodo>('meses')
  const meses = ref(12)
  const dataAdmissao = ref('')
  const dependentes = ref<number | string>(0)
  const mediaTexto = ref('')
  const pensaoTexto = ref('')
  const primeiraTexto = ref('')
  const dataSegunda = ref(datas.padraoSegunda)

  // erro de data só aparece depois do blur (durante a digitação do ano surgem valores intermediários)
  const admissaoSaiu = ref(false)
  const segundaSaiu = ref(false)
  const limitesAdmissao = { min: '1900-01-01', max: `${regras.ano}-12-31` }
  const limitesSegunda = { min: datas.minSegunda, max: datas.maxSegunda }
  const estadoAdmissao = computed(() => classificarData(dataAdmissao.value, limitesAdmissao))
  const estadoSegunda = computed(() => classificarData(dataSegunda.value, limitesSegunda))

  // ---- leitura dos campos ----
  const salario = computed(() => lerCampoReais(salarioTexto.value))
  const media = computed(() => (mediaTexto.value.trim() ? lerCampoReais(mediaTexto.value) : 0))
  const pensao = computed(() => (pensaoTexto.value.trim() ? lerCampoReais(pensaoTexto.value) : 0))
  const primeiraInformada = computed(() =>
    primeiraTexto.value.trim() ? lerCampoReais(primeiraTexto.value) : null
  )
  const dependentesNumero = computed(() => {
    const v = dependentes.value
    if (v === '' || v === null || v === undefined) return 0
    const n = Number(v)
    return Number.isInteger(n) && n >= 0 && n <= MAX_DEPENDENTES ? n : null
  })

  const periodo = computed<Periodo | null>(() => {
    if (modoPeriodo.value === 'meses') return { tipo: 'meses', meses: meses.value }
    return estadoAdmissao.value === 'valida'
      ? { tipo: 'admissao', data: dataAdmissao.value }
      : null
  })

  const mesesDoAno = computed<MesAvo[] | null>(() =>
    periodo.value ? seguro(() => mesesQueContam(periodo.value!, regras)) : null
  )
  const avos = computed(() => mesesDoAno.value?.filter((m) => m.conta).length ?? null)

  /** Cálculo sem pensão e sem 1ª parcela informada: dá o bruto e a 1ª calculada. */
  const calculoBase = computed<Resultado13 | null>(() => {
    if (salario.value === null || erroSalario.value || !periodo.value) return null
    if (media.value === null || erroMedia.value || dependentesNumero.value === null) return null
    if (!avos.value) return null
    const entrada = {
      salario: salario.value,
      periodo: periodo.value,
      dependentes: dependentesNumero.value,
      mediaVariaveis: media.value,
      pensao: 0,
      primeiraParcelaRecebida: null,
    }
    return seguro(() => calcularDecimoTerceiro(entrada, regras))
  })

  // ---- erros (campo vazio nunca mostra erro) ----
  function erroValor(texto: string, min: number, max: number, rotuloMax: string): string | null {
    if (!texto.trim()) return null
    const v = lerCampoReais(texto)
    if (v === null) return 'Digite um valor em reais, por exemplo 3.500,00.'
    if (v < min) return `O valor mínimo é ${formatarReais(min)}.`
    if (v > max) return `O valor máximo é ${rotuloMax}.`
    return null
  }

  const erroSalario = computed(() =>
    erroValor(salarioTexto.value, 0.01, MAX_VALOR, formatarReais(MAX_VALOR))
  )
  const erroMedia = computed(() => erroValor(mediaTexto.value, 0, MAX_VALOR, formatarReais(MAX_VALOR)))
  const erroPensao = computed(() => {
    const erro = erroValor(pensaoTexto.value, 0, MAX_VALOR, formatarReais(MAX_VALOR))
    if (erro) return erro
    const bruto = calculoBase.value?.bruto
    if (pensao.value && bruto !== undefined && pensao.value > bruto) {
      return `A pensão não pode passar do 13º bruto (${formatarReais(bruto)}).`
    }
    return null
  })
  const erroPrimeira = computed(() => {
    const erro = erroValor(primeiraTexto.value, 0, MAX_VALOR, formatarReais(MAX_VALOR))
    if (erro) return erro
    const bruto = calculoBase.value?.bruto
    if (primeiraInformada.value !== null && bruto !== undefined && primeiraInformada.value > bruto) {
      return `A 1ª parcela não pode passar do 13º bruto (${formatarReais(bruto)}).`
    }
    return null
  })
  const erroDependentes = computed(() =>
    dependentesNumero.value === null
      ? `Use um número inteiro de 0 a ${MAX_DEPENDENTES}.`
      : null
  )
  const erroAdmissao = computed(() => {
    if (!admissaoSaiu.value) return null
    const estado = estadoAdmissao.value
    if (estado === 'pendente') return 'Digite uma data válida.'
    if (estado !== 'invalida') return null
    const iso = dataAdmissao.value
    if (iso > limitesAdmissao.max && /^\d{4}-/.test(iso) && formatarData(iso) !== '') {
      return `A data de admissão precisa ser até 31/12/${regras.ano}.`
    }
    return 'Digite uma data válida.'
  })
  const erroDataSegunda = computed(() =>
    segundaSaiu.value && (estadoSegunda.value === 'pendente' || estadoSegunda.value === 'invalida')
      ? `Escolha uma data em dezembro de ${regras.ano}.`
      : null
  )

  const erros = computed(() => ({
    salario: erroSalario.value,
    media: erroMedia.value,
    pensao: erroPensao.value,
    primeira: erroPrimeira.value,
    dependentes: erroDependentes.value,
    admissao: modoPeriodo.value === 'admissao' ? erroAdmissao.value : null,
    dataSegunda: erroDataSegunda.value,
  }))
  const temErro = computed(() => Object.values(erros.value).some(Boolean))

  // ---- avisos (não bloqueiam) ----
  const avisoSalario = computed(() =>
    salario.value !== null && !erroSalario.value && salario.value < regras.salarioMinimo
      ? `Abaixo do salário mínimo de ${formatarReais(regras.salarioMinimo)}: vale para jornada parcial; confira se o valor está certo.`
      : null
  )
  const avisoAdmissao = computed(() =>
    modoPeriodo.value === 'admissao' &&
    estadoAdmissao.value === 'valida' &&
    dataAdmissao.value < `${regras.ano}-01-01`
      ? `Admissão antes de ${regras.ano}: ano completo, 12/12 avos.`
      : null
  )
  /** Data efetiva da 2ª parcela: campo vazio ou inválido usa o padrão. */
  const dataSegundaEfetiva = computed(() =>
    estadoSegunda.value === 'valida' ? dataSegunda.value : datas.padraoSegunda
  )
  const avisoDataSegunda = computed(() =>
    dataSegundaEfetiva.value > datas.prazoLegalSegunda
      ? `Depois do prazo da lei (${diaMes(datas.prazoLegalSegunda)}).`
      : null
  )

  // ---- resultado ----
  const resultado = computed<Resultado13 | null>(() => {
    if (temErro.value || !calculoBase.value || !periodo.value) return null
    if (pensao.value === null || dependentesNumero.value === null) return null
    const entrada = {
      salario: salario.value!,
      periodo: periodo.value,
      dependentes: dependentesNumero.value,
      mediaVariaveis: media.value ?? 0,
      pensao: pensao.value,
      primeiraParcelaRecebida: primeiraInformada.value,
    }
    return seguro(() => calcularDecimoTerceiro(entrada, regras))
  })

  /** Mensagem do painel quando não há resultado (nunca "R$ 0,00"). */
  const estadoVazio = computed<string | null>(() => {
    if (resultado.value) return null
    if (temErro.value) return 'Corrija o campo destacado para ver o resultado.'
    if (salario.value === null) {
      return 'Digite seu salário bruto para ver as duas parcelas, os descontos e as datas de pagamento.'
    }
    if (modoPeriodo.value === 'admissao' && !periodo.value) {
      return 'Informe a data de admissão para contar os meses.'
    }
    if (avos.value === 0 && modoPeriodo.value === 'admissao') {
      return `Admitido em ${diaMes(dataAdmissao.value)}, você não completa ${regras.diasMinimosParaMes} dias em nenhum mês de ${regras.ano}, então não há 13º neste ano.`
    }
    return 'Corrija o campo destacado para ver o resultado.'
  })

  const remuneracaoBase = computed(() =>
    salario.value !== null && media.value !== null
      ? arredondarCentavos(salario.value + media.value)
      : null
  )

  /** Admitido no ano: 1ª parcela segue a regra dos meses até novembro. */
  const admitidoNoAno = computed(() => {
    if (modoPeriodo.value === 'meses') return meses.value < 12
    return estadoAdmissao.value === 'valida' && dataAdmissao.value >= `${regras.ano}-01-01`
  })

  const primeiraCalculada = computed(() => calculoBase.value?.primeiraParcela ?? null)

  const ajustesPreenchidos = computed(
    () =>
      [mediaTexto.value, pensaoTexto.value, primeiraTexto.value].filter((t) => t.trim()).length +
      (dataSegunda.value && dataSegunda.value !== datas.padraoSegunda ? 1 : 0)
  )

  // ---- normalização no blur ----
  const textos: Record<CampoValor, typeof salarioTexto> = {
    salario: salarioTexto,
    media: mediaTexto,
    pensao: pensaoTexto,
    primeira: primeiraTexto,
  }
  function normalizar(campo: CampoValor) {
    const texto = textos[campo]
    const v = lerCampoReais(texto.value)
    if (v !== null) texto.value = formatarNumeroReais(v)
  }
  function restaurarDataSegunda() {
    if (!dataSegunda.value) dataSegunda.value = datas.padraoSegunda
    segundaSaiu.value = true
  }
  function sairDataAdmissao() {
    admissaoSaiu.value = true
  }
  // ao editar de novo, o erro some até o próximo blur
  watch(dataAdmissao, () => (admissaoSaiu.value = false), { flush: 'sync' })
  watch(dataSegunda, () => (segundaSaiu.value = false), { flush: 'sync' })

  // ---- aria-live: só resultado válido, 1000 ms depois do último input, só se mudou ----
  const textoAoVivo = ref('')
  const textoResultado = computed(() =>
    resultado.value
      ? `Total líquido do 13º: ${formatarReais(resultado.value.totalLiquido)}. 2ª parcela líquida: ${formatarReais(resultado.value.segundaLiquida)}.`
      : null
  )
  let timer: ReturnType<typeof setTimeout> | undefined
  const entradas = reactive({
    salarioTexto,
    modoPeriodo,
    meses,
    dataAdmissao,
    dependentes,
    mediaTexto,
    pensaoTexto,
    primeiraTexto,
    dataSegunda,
  })
  watch(
    () => ({ ...entradas }),
    () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        const texto = textoResultado.value
        if (texto && texto !== textoAoVivo.value) textoAoVivo.value = texto
      }, ATRASO_ARIA_LIVE_MS)
    }
  )
  onBeforeUnmount(() => clearTimeout(timer))

  return {
    regras,
    salarioTexto,
    modoPeriodo,
    meses,
    dataAdmissao,
    dependentes,
    mediaTexto,
    pensaoTexto,
    primeiraTexto,
    dataSegunda,
    dataSegundaEfetiva,
    erros,
    avisoSalario,
    avisoAdmissao,
    avisoDataSegunda,
    resultado,
    estadoVazio,
    remuneracaoBase,
    admitidoNoAno,
    primeiraCalculada,
    primeiraInformada,
    ajustesPreenchidos,
    mesesDoAno,
    avos,
    textoAoVivo,
    normalizar,
    restaurarDataSegunda,
    sairDataAdmissao,
  }
}
