import { describe, expect, it } from 'vitest'
import { compararPriceSac, ErroEntradaFinanciamento, type EntradaFinanciamento } from './amortizacao'

const c2 = (n: number) => Math.round(n * 100) / 100
const base = (valor: number, taxa: number, unidadeTaxa: 'mes' | 'ano', prazo: number, unidadePrazo: 'meses' | 'anos'): EntradaFinanciamento => ({
  valor, taxa, unidadeTaxa, prazo, unidadePrazo,
})
const aprox = (n: number, esperado: number) => expect(c2(n)).toBeCloseTo(esperado, 2)

describe('compararPriceSac: 12.000, 1% ao mês, 12 meses', () => {
  const r = compararPriceSac(base(12000, 1, 'mes', 12, 'meses'))
  it('Price', () => {
    aprox(r.price.primeira, 1066.19)
    aprox(r.price.ultima, 1066.19)
    aprox(r.price.totalJuros, 794.23)
    aprox(r.price.totalPago, 12794.23)
  })
  it('SAC', () => {
    aprox(r.sac.primeira, 1120)
    aprox(r.sac.ultima, 1010)
    aprox(r.sac.totalJuros, 780)
    aprox(r.sac.totalPago, 12780)
  })
  it('comparação', () => {
    aprox(r.diferencaJuros, 14.23)
    expect(r.mesVirada).toBe(7)
    expect(r.meses).toBe(12)
  })
  it('mês 1', () => {
    const p = r.price.linhas[0]!
    aprox(p.juros, 120); aprox(p.amortizacao, 946.19); aprox(p.saldo, 11053.81)
    const s = r.sac.linhas[0]!
    aprox(s.juros, 120); aprox(s.amortizacao, 1000); aprox(s.saldo, 11000)
  })
  it('mês 6', () => {
    const p = r.price.linhas[5]!
    aprox(p.juros, 71.74); aprox(p.amortizacao, 994.45); aprox(p.saldo, 6179.05)
    const s = r.sac.linhas[5]!
    aprox(s.parcela, 1070); aprox(s.saldo, 6000)
  })
})

describe('compararPriceSac: 200.000, 10% ao ano, 30 anos', () => {
  const r = compararPriceSac(base(200000, 10, 'ano', 30, 'anos'))
  it('Price', () => {
    aprox(r.price.primeira, 1691.78)
    aprox(r.price.totalJuros, 409041.39)
    aprox(r.price.totalPago, 609041.39)
  })
  it('SAC', () => {
    aprox(r.sac.primeira, 2150.38)
    aprox(r.sac.ultima, 559.99)
    aprox(r.sac.totalJuros, 287866.47)
    aprox(r.sac.totalPago, 487866.47)
  })
  it('comparação', () => {
    expect(r.taxaMensal * 100).toBeCloseTo(0.7974, 4)
    aprox(r.diferencaJuros, 121174.92)
    expect(r.mesVirada).toBe(105)
  })
  it('saldos nos meses 120 e 180', () => {
    aprox(r.price.linhas[119]!.saldo, 180622.49)
    aprox(r.sac.linhas[119]!.saldo, 133333.33)
    aprox(r.price.linhas[179]!.saldo, 161369.44)
    aprox(r.sac.linhas[179]!.saldo, 100000)
  })
})

describe('compararPriceSac: outros casos', () => {
  it('240.000, 0,8% ao mês, 240 meses', () => {
    const r = compararPriceSac(base(240000, 0.8, 'mes', 240, 'meses'))
    aprox(r.price.primeira, 2252.81)
    aprox(r.price.totalJuros, 300674.51)
    aprox(r.sac.primeira, 2920)
    aprox(r.sac.ultima, 1008)
    aprox(r.sac.totalJuros, 231360)
    aprox(r.diferencaJuros, 69314.51)
    expect(r.mesVirada).toBe(85)
  })
  it('50.000, 1,5% ao mês, 48 meses', () => {
    const r = compararPriceSac(base(50000, 1.5, 'mes', 48, 'meses'))
    aprox(r.price.primeira, 1468.75)
    aprox(r.price.totalJuros, 20500)
    aprox(r.sac.primeira, 1791.67)
    aprox(r.sac.ultima, 1057.29)
    aprox(r.sac.totalJuros, 18375)
    aprox(r.diferencaJuros, 2125)
    expect(r.mesVirada).toBe(22)
  })
  it('12.000, taxa zero, 12 meses', () => {
    const r = compararPriceSac(base(12000, 0, 'mes', 12, 'meses'))
    aprox(r.price.primeira, 1000); aprox(r.price.totalJuros, 0)
    aprox(r.sac.primeira, 1000); aprox(r.sac.totalJuros, 0)
    expect(r.mesVirada).toBeNull()
  })
  it('1.000, 2% ao mês, 1 mês', () => {
    const r = compararPriceSac(base(1000, 2, 'mes', 1, 'meses'))
    aprox(r.price.primeira, 1020); aprox(r.price.totalJuros, 20)
    aprox(r.sac.primeira, 1020); aprox(r.sac.totalJuros, 20)
    expect(r.mesVirada).toBeNull()
  })
})

describe('compararPriceSac: invariantes e entradas inválidas', () => {
  const casos: EntradaFinanciamento[] = [
    base(12000, 1, 'mes', 12, 'meses'),
    base(200000, 10, 'ano', 30, 'anos'),
    base(240000, 0.8, 'mes', 240, 'meses'),
    base(50000, 1.5, 'mes', 48, 'meses'),
    base(12000, 0, 'mes', 12, 'meses'),
    base(1000, 2, 'mes', 1, 'meses'),
    base(99999999, 2, 'mes', 600, 'meses'),
  ]
  it.each(casos)('amortizações somam o valor e o saldo final é exatamente 0 (%j)', (e) => {
    const r = compararPriceSac(e)
    for (const s of [r.price, r.sac]) {
      expect(s.linhas).toHaveLength(r.meses)
      expect(Object.is(s.linhas[s.linhas.length - 1]!.saldo, 0)).toBe(true)
      expect(s.linhas.reduce((t, l) => t + l.amortizacao, 0)).toBeCloseTo(e.valor, 4)
    }
  })

  it.each([
    ['valor 0', base(0, 1, 'mes', 12, 'meses')],
    ['taxa negativa', base(1000, -1, 'mes', 12, 'meses')],
    ['prazo 0', base(1000, 1, 'mes', 0, 'meses')],
    ['601 meses', base(1000, 1, 'mes', 601, 'meses')],
    ['1,5 ano', base(1000, 1, 'mes', 1.5, 'anos')],
  ])('%s lança erro', (_n, e) => {
    expect(() => compararPriceSac(e)).toThrow(ErroEntradaFinanciamento)
  })
})
