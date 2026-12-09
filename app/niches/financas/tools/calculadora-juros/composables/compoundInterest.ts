export interface CompoundInterestResult {
  /** Final amount: principal * (1 + rate/100) ^ periods. */
  total: number
  /** total - principal. */
  interest: number
}

/**
 * Compound interest with the rate given as a percentage per period (1 = 1%).
 * Unrounded: the UI rounds for display (toFixed(2)).
 */
export function calculateCompoundInterest(
  principal: number,
  ratePercent: number,
  periods: number
): CompoundInterestResult {
  const total = principal * Math.pow(1 + ratePercent / 100, periods)
  return { total, interest: total - principal }
}

export type UnidadeTaxa = 'mes' | 'ano'
export type UnidadePrazo = 'meses' | 'anos'

export interface EntradaJuros {
  inicial: number
  aporteMensal: number
  /** Em %, ex.: 1 = 1%. */
  taxa: number
  unidadeTaxa: UnidadeTaxa
  prazo: number
  unidadePrazo: UnidadePrazo
}

export interface LinhaPeriodo {
  /** Mês ou ano (1, 2, 3...). */
  periodo: number
  /** Quantos meses o período cobre (12 por ano; menos no último ano parcial). */
  meses: number
  aportes: number
  juros: number
  totalInvestido: number
  jurosAcumulados: number
  saldo: number
}

export interface ResultadoJuros {
  /** Decimal (0,01 = 1%). */
  taxaMensal: number
  meses: number
  montante: number
  totalInvestido: number
  juros: number
  porMes: LinhaPeriodo[]
  porAno: LinhaPeriodo[]
}

export const LIMITES_JUROS = Object.freeze({
  inicialMax: 100_000_000,
  aporteMax: 10_000_000,
  taxaMesMax: 50,
  taxaAnoMax: 1000,
  mesesMax: 600,
})

export class ErroEntradaJuros extends Error {}

/** Taxa anual em % (12 = 12%) -> taxa mensal equivalente em decimal: (1 + ia)^(1/12) − 1. */
export function taxaMensalEquivalente(taxaAnualPercent: number): number {
  return Math.pow(1 + taxaAnualPercent / 100, 1 / 12) - 1
}

/** Prazo em meses (inteiro) ou lança ErroEntradaJuros. */
export function prazoEmMeses(prazo: number, unidade: UnidadePrazo): number {
  const meses = unidade === 'anos' ? prazo * 12 : prazo
  if (!Number.isInteger(prazo) || !Number.isInteger(meses) || meses < 1 || meses > LIMITES_JUROS.mesesMax) {
    throw new ErroEntradaJuros('Prazo deve ser um inteiro de 1 a 600 meses (50 anos).')
  }
  return meses
}

function validar(e: EntradaJuros): void {
  const ok = (n: number, max: number) => Number.isFinite(n) && n >= 0 && n <= max
  if (!ok(e.inicial, LIMITES_JUROS.inicialMax)) throw new ErroEntradaJuros('Valor inicial inválido.')
  if (!ok(e.aporteMensal, LIMITES_JUROS.aporteMax)) throw new ErroEntradaJuros('Aporte mensal inválido.')
  const maxTaxa = e.unidadeTaxa === 'ano' ? LIMITES_JUROS.taxaAnoMax : LIMITES_JUROS.taxaMesMax
  if (!ok(e.taxa, maxTaxa)) throw new ErroEntradaJuros('Taxa inválida.')
}

/**
 * Simulação mês a mês, aporte no fim de cada mês, taxa constante:
 * juros_m = saldo_{m-1} × i; saldo_m = saldo_{m-1} + juros_m + A.
 * Sem arredondar: a tela arredonda só na exibição.
 */
export function simularJurosCompostos(e: EntradaJuros): ResultadoJuros {
  validar(e)
  const meses = prazoEmMeses(e.prazo, e.unidadePrazo)
  const i = e.unidadeTaxa === 'ano' ? taxaMensalEquivalente(e.taxa) : e.taxa / 100

  const porMes: LinhaPeriodo[] = []
  let saldo = e.inicial
  let jurosAcumulados = 0
  for (let m = 1; m <= meses; m++) {
    const juros = saldo * i
    saldo = saldo + juros + e.aporteMensal
    jurosAcumulados += juros
    porMes.push({
      periodo: m,
      meses: 1,
      aportes: e.aporteMensal,
      juros,
      totalInvestido: e.inicial + e.aporteMensal * m,
      jurosAcumulados,
      saldo,
    })
  }

  const porAno: LinhaPeriodo[] = []
  for (let inicio = 0; inicio < meses; inicio += 12) {
    const fatia = porMes.slice(inicio, inicio + 12)
    const ultima = fatia[fatia.length - 1]!
    porAno.push({
      periodo: inicio / 12 + 1,
      meses: fatia.length,
      aportes: fatia.reduce((s, l) => s + l.aportes, 0),
      juros: fatia.reduce((s, l) => s + l.juros, 0),
      totalInvestido: ultima.totalInvestido,
      jurosAcumulados: ultima.jurosAcumulados,
      saldo: ultima.saldo,
    })
  }

  const totalInvestido = e.inicial + e.aporteMensal * meses
  return { taxaMensal: i, meses, montante: saldo, totalInvestido, juros: saldo - totalInvestido, porMes, porAno }
}
