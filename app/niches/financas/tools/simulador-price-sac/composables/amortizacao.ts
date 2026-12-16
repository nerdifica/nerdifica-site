import {
  LIMITES_JUROS,
  prazoEmMeses,
  taxaMensalEquivalente,
  type UnidadePrazo,
  type UnidadeTaxa,
} from '../../calculadora-juros/composables/compoundInterest'

export type { UnidadePrazo, UnidadeTaxa }

export interface EntradaFinanciamento {
  valor: number
  /** Em %, ex.: 1 = 1%. */
  taxa: number
  unidadeTaxa: UnidadeTaxa
  prazo: number
  unidadePrazo: UnidadePrazo
}

export interface LinhaParcela {
  mes: number
  parcela: number
  juros: number
  amortizacao: number
  saldo: number
}

export interface ResumoSistema {
  linhas: LinhaParcela[]
  primeira: number
  ultima: number
  totalPago: number
  totalJuros: number
}

export interface Comparacao {
  /** Decimal (0,01 = 1%). */
  taxaMensal: number
  meses: number
  price: ResumoSistema
  sac: ResumoSistema
  /** Juros da Price menos juros do SAC. */
  diferencaJuros: number
  /** Primeiro mês em que a parcela do SAC é menor que a da Price por meio centavo ou mais; null se não houver. */
  mesVirada: number | null
}

export const LIMITES_FINANCIAMENTO = Object.freeze({
  valorMax: 100_000_000,
  taxaMesMax: LIMITES_JUROS.taxaMesMax,
  taxaAnoMax: LIMITES_JUROS.taxaAnoMax,
  mesesMax: LIMITES_JUROS.mesesMax,
})

const MEIO_CENTAVO = 0.005

export class ErroEntradaFinanciamento extends Error {}

function validar(e: EntradaFinanciamento): void {
  if (!Number.isFinite(e.valor) || e.valor <= 0 || e.valor > LIMITES_FINANCIAMENTO.valorMax) {
    throw new ErroEntradaFinanciamento('Valor financiado inválido.')
  }
  const maxTaxa = e.unidadeTaxa === 'ano' ? LIMITES_FINANCIAMENTO.taxaAnoMax : LIMITES_FINANCIAMENTO.taxaMesMax
  if (!Number.isFinite(e.taxa) || e.taxa < 0 || e.taxa > maxTaxa) {
    throw new ErroEntradaFinanciamento('Taxa inválida.')
  }
}

function resumir(linhas: LinhaParcela[]): ResumoSistema {
  const totalPago = linhas.reduce((s, l) => s + l.parcela, 0)
  const totalJuros = linhas.reduce((s, l) => s + l.juros, 0)
  return { linhas, primeira: linhas[0]!.parcela, ultima: linhas[linhas.length - 1]!.parcela, totalPago, totalJuros }
}

function construir(valor: number, n: number, parcelaDoMes: (saldo: number, i: number, mes: number) => { parcela: number; amortizacao: number }, i: number) {
  const linhas: LinhaParcela[] = []
  let saldo = valor
  for (let mes = 1; mes <= n; mes++) {
    const juros = saldo * i
    const calculado = parcelaDoMes(saldo, i, mes)
    // O ponto flutuante deixa resíduo no fim: o último mês quita exatamente o saldo restante (saldo final 0).
    const amortizacao = mes === n ? saldo : calculado.amortizacao
    const parcela = calculado.parcela
    saldo = mes === n ? 0 : saldo - amortizacao
    linhas.push({ mes, parcela, juros, amortizacao, saldo })
  }
  return resumir(linhas)
}

/** Compara Price (parcela fixa) e SAC (amortização constante), sem arredondar. */
export function compararPriceSac(e: EntradaFinanciamento): Comparacao {
  validar(e)
  let meses: number
  try {
    meses = prazoEmMeses(e.prazo, e.unidadePrazo)
  } catch {
    throw new ErroEntradaFinanciamento('Prazo deve ser um inteiro de 1 a 600 meses (50 anos).')
  }
  const i = e.unidadeTaxa === 'ano' ? taxaMensalEquivalente(e.taxa) : e.taxa / 100
  const n = meses
  const P = e.valor

  const parcelaPrice = i === 0 ? P / n : (P * i) / (1 - Math.pow(1 + i, -n))
  const price = construir(P, n, (saldo) => ({ parcela: parcelaPrice, amortizacao: parcelaPrice - saldo * i }), i)
  const sac = construir(P, n, (saldo) => ({ parcela: P / n + saldo * i, amortizacao: P / n }), i)

  let mesVirada: number | null = null
  for (let k = 0; k < n; k++) {
    if (price.linhas[k]!.parcela - sac.linhas[k]!.parcela >= MEIO_CENTAVO) {
      mesVirada = k + 1
      break
    }
  }
  // A virada é o primeiro mês em que o SAC fica menor; na Price a parcela é fixa e no SAC só cai.
  return { taxaMensal: i, meses, price, sac, diferencaJuros: price.totalJuros - sac.totalJuros, mesVirada }
}
