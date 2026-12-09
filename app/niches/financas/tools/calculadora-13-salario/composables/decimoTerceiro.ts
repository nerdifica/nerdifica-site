import { arredondarCentavos } from '../../../../../utils/moeda'
import { REGRAS_2026, type Regras13 } from './regras2026'

export type Periodo =
  | { tipo: 'meses'; meses: number }
  | { tipo: 'admissao'; data: string /* YYYY-MM-DD */ }

export interface Entrada13 {
  salario: number
  periodo: Periodo
  dependentes: number
  mediaVariaveis?: number
  pensao?: number
  primeiraParcelaRecebida?: number | null
}

export interface MesAvo {
  /** 0-11 */
  mes: number
  conta: boolean
  diasTrabalhados: number
}

export interface Resultado13 {
  avos: number
  bruto: number
  primeiraParcela: number
  segundaBruta: number
  inss: number
  baseIrrf: number
  irrfTabela: number
  reducaoIr: number
  irrf: number
  pensao: number
  segundaLiquida: number
  totalLiquido: number
  aliquotaEfetiva: number
  fgts: number
  meses: MesAvo[]
  avisos: string[]
}

export type CampoEntrada13 =
  | 'salario'
  | 'periodo'
  | 'dependentes'
  | 'mediaVariaveis'
  | 'pensao'
  | 'primeiraParcelaRecebida'

/**
 * Erro de entrada inválida: `calcularDecimoTerceiro` e `mesesQueContam` LANÇAM este erro
 * (não retornam null). `campo` indica qual entrada causou o problema, para o composable
 * da tela ligar a mensagem ao campo certo. Entrada ainda não preenchida (salário vazio)
 * deve ser tratada pela tela antes de chamar o cálculo.
 */
export class ErroEntrada13 extends Error {
  readonly campo: CampoEntrada13

  constructor(campo: CampoEntrada13, mensagem: string) {
    super(mensagem)
    this.name = 'ErroEntrada13'
    this.campo = campo
  }
}

const MESES_DO_ANO = 12

function diasNoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate()
}

function lerDataIso(iso: string): { ano: number; mes: number; dia: number } {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (m) {
    const [ano, mes, dia] = [Number(m[1]), Number(m[2]) - 1, Number(m[3])]
    if (dia >= 1 && dia <= diasNoMes(ano, mes) && mes >= 0 && mes <= 11) return { ano, mes, dia }
  }
  throw new ErroEntrada13('periodo', 'Data de admissão inválida.')
}

/** Os 12 meses do ano das regras, com a regra dos 15 dias aplicada. */
export function mesesQueContam(periodo: Periodo, regras: Regras13 = REGRAS_2026): MesAvo[] {
  const ano = regras.ano
  const minimo = regras.diasMinimosParaMes
  const meses: MesAvo[] = []

  if (periodo.tipo === 'meses') {
    const n = periodo.meses
    if (!Number.isInteger(n) || n < 1 || n > MESES_DO_ANO) {
      throw new ErroEntrada13('periodo', 'Informe de 1 a 12 meses trabalhados.')
    }
    for (let mes = 0; mes < MESES_DO_ANO; mes++) {
      const conta = mes >= MESES_DO_ANO - n
      meses.push({ mes, conta, diasTrabalhados: conta ? diasNoMes(ano, mes) : 0 })
    }
    return meses
  }

  const adm = lerDataIso(periodo.data)
  for (let mes = 0; mes < MESES_DO_ANO; mes++) {
    const total = diasNoMes(ano, mes)
    let dias: number
    if (adm.ano < ano) dias = total
    else if (adm.ano > ano || mes < adm.mes) dias = 0
    else if (mes === adm.mes) dias = total - adm.dia + 1
    else dias = total
    meses.push({ mes, conta: dias >= minimo, diasTrabalhados: dias })
  }
  return meses
}

/** INSS progressivo (faixa a faixa, até o teto). Precisão total, arredondado no fim. */
export function calcularInss(base: number, regras: Regras13 = REGRAS_2026): number {
  const limitada = Math.min(Math.max(base, 0), regras.inss.teto)
  let total = 0
  let anterior = 0
  for (const faixa of regras.inss.faixas) {
    if (limitada <= anterior) break
    total += (Math.min(limitada, faixa.ate) - anterior) * faixa.aliquota
    anterior = faixa.ate
  }
  return arredondarCentavos(total)
}

/** IR pela tabela mensal progressiva, sobre a base de cálculo já deduzida. */
export function calcularIrrfTabela(base: number, regras: Regras13 = REGRAS_2026): number {
  if (base <= 0) return 0
  const faixa = regras.irrf.faixas.find((f) => base <= f.ate) ?? regras.irrf.faixas.at(-1)!
  return arredondarCentavos(Math.max(0, base * faixa.aliquota - faixa.parcelaADeduzir))
}

/** Redução da Lei 15.270/2025, calculada sobre o rendimento bruto tributável. */
export function calcularReducaoIr(
  brutoTributavel: number,
  irTabela: number,
  regras: Regras13 = REGRAS_2026
): number {
  const r = regras.reducaoLei15270
  if (brutoTributavel > r.limiteFinal) return 0
  const reducao =
    brutoTributavel <= r.limiteIsencao
      ? r.reducaoMaxima
      : Math.max(0, r.constante - r.coeficiente * brutoTributavel)
  return arredondarCentavos(Math.min(reducao, irTabela))
}

function exigirNumero(campo: CampoEntrada13, valor: number, mensagem: string): void {
  if (!Number.isFinite(valor) || valor < 0) throw new ErroEntrada13(campo, mensagem)
}

/**
 * Calcula o 13º. Lança `ErroEntrada13` para entradas inválidas (salário <= 0 ou não
 * numérico, dependentes inválidos, pensão ou 1ª parcela maiores que o bruto etc.).
 * Com 0 avos devolve um resultado zerado com aviso de "sem 13º".
 */
export function calcularDecimoTerceiro(
  entrada: Entrada13,
  regras: Regras13 = REGRAS_2026
): Resultado13 {
  const { salario, periodo, dependentes } = entrada
  const media = entrada.mediaVariaveis ?? 0
  const pensao = entrada.pensao ?? 0

  if (!Number.isFinite(salario) || salario <= 0) {
    throw new ErroEntrada13('salario', 'Informe um salário bruto maior que zero.')
  }
  exigirNumero('mediaVariaveis', media, 'A média de variáveis não pode ser negativa.')
  exigirNumero('pensao', pensao, 'A pensão não pode ser negativa.')
  if (!Number.isInteger(dependentes) || dependentes < 0) {
    throw new ErroEntrada13('dependentes', 'Informe um número inteiro de dependentes (0 ou mais).')
  }
  if (periodo.tipo === 'admissao' && lerDataIso(periodo.data).ano > regras.ano) {
    throw new ErroEntrada13('periodo', `A admissão deve ser até 31/12/${regras.ano}.`)
  }

  const meses = mesesQueContam(periodo, regras)
  const avos = meses.filter((m) => m.conta).length
  const avisos: string[] = []

  if (avos === 0) {
    const adm = periodo.tipo === 'admissao' ? periodo.data : ''
    avisos.push(
      `Sem 13º em ${regras.ano}: admitido em ${adm.slice(8, 10)}/${adm.slice(5, 7)}, você não completa ${regras.diasMinimosParaMes} dias em nenhum mês.`
    )
    return {
      avos: 0,
      bruto: 0,
      primeiraParcela: 0,
      segundaBruta: 0,
      inss: 0,
      baseIrrf: 0,
      irrfTabela: 0,
      reducaoIr: 0,
      irrf: 0,
      pensao: 0,
      segundaLiquida: 0,
      totalLiquido: 0,
      aliquotaEfetiva: 0,
      fgts: 0,
      meses,
      avisos
    }
  }

  const remuneracao = salario + media
  const bruto = arredondarCentavos((remuneracao * avos) / MESES_DO_ANO)

  if (pensao > bruto) {
    throw new ErroEntrada13('pensao', 'A pensão não pode ser maior que o 13º bruto.')
  }
  const informada = entrada.primeiraParcelaRecebida
  if (informada != null) {
    exigirNumero('primeiraParcelaRecebida', informada, 'A 1ª parcela não pode ser negativa.')
    if (informada > bruto) {
      throw new ErroEntrada13('primeiraParcelaRecebida', 'A 1ª parcela não pode ser maior que o 13º bruto.')
    }
  }

  const anoCompleto =
    periodo.tipo === 'meses'
      ? periodo.meses === MESES_DO_ANO
      : lerDataIso(periodo.data).ano < regras.ano
  if (periodo.tipo === 'admissao' && anoCompleto) {
    avisos.push('Admissão antes de 2026: considerado ano completo (12 avos).')
  }

  let primeiraParcela: number
  if (informada != null) {
    primeiraParcela = arredondarCentavos(informada)
  } else if (anoCompleto) {
    primeiraParcela = arredondarCentavos(remuneracao / 2)
  } else {
    const avosAteNovembro = meses.filter((m) => m.conta && m.mes <= 10).length
    primeiraParcela = arredondarCentavos(((remuneracao / MESES_DO_ANO) * avosAteNovembro) / 2)
  }

  const inss = calcularInss(bruto, regras)
  const deducoesLegais = inss + regras.irrf.deducaoPorDependente * dependentes + pensao
  const deducoes = regras.irrf.aplicarSimplificadoNo13
    ? Math.max(deducoesLegais, regras.irrf.descontoSimplificado)
    : deducoesLegais
  const baseIrrf = arredondarCentavos(Math.max(0, bruto - deducoes))
  const irrfTabela = calcularIrrfTabela(baseIrrf, regras)
  const reducaoIr = calcularReducaoIr(bruto, irrfTabela, regras)
  const irrf = arredondarCentavos(irrfTabela - reducaoIr)

  const segundaBruta = arredondarCentavos(bruto - primeiraParcela)
  const segundaLiquida = arredondarCentavos(segundaBruta - inss - irrf - pensao)
  const totalLiquido = arredondarCentavos(bruto - inss - irrf - pensao)
  if (segundaLiquida < 0) {
    avisos.push(
      'Os descontos passam da 2ª parcela; a diferença costuma sair do salário de dezembro.'
    )
  }

  return {
    avos,
    bruto,
    primeiraParcela,
    segundaBruta,
    inss,
    baseIrrf,
    irrfTabela,
    reducaoIr,
    irrf,
    pensao,
    segundaLiquida,
    totalLiquido,
    aliquotaEfetiva: (inss + irrf) / bruto,
    fgts: arredondarCentavos(bruto * regras.fgtsAliquota),
    meses,
    avisos
  }
}
