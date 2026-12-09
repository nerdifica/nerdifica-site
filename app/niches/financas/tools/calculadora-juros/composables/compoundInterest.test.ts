import { describe, expect, it } from 'vitest'
import { calculateCompoundInterest, simularJurosCompostos } from './compoundInterest'

// The UI shows values with toFixed(2); assert on the same rounding.
const shown = (value: number) => value.toFixed(2)

describe('calculateCompoundInterest', () => {
  it('1000 at 1% for 12 periods = 1126.83 (interest 126.83)', () => {
    const { total, interest } = calculateCompoundInterest(1000, 1, 12)
    expect(shown(total)).toBe('1126.83')
    expect(shown(interest)).toBe('126.83')
  })

  it('5000 at 0.5% for 24 periods = 5635.80', () => {
    expect(shown(calculateCompoundInterest(5000, 0.5, 24).total)).toBe('5635.80')
  })

  it('100 at 10% for 2 periods = 121.00', () => {
    const { total, interest } = calculateCompoundInterest(100, 10, 2)
    expect(total).toBeCloseTo(121, 10)
    expect(interest).toBeCloseTo(21, 10)
  })

  it('0% rate keeps the principal', () => {
    expect(calculateCompoundInterest(1000, 0, 12)).toEqual({ total: 1000, interest: 0 })
  })

  it('0 periods keeps the principal', () => {
    expect(calculateCompoundInterest(1000, 5, 0)).toEqual({ total: 1000, interest: 0 })
  })

  it('0 principal yields 0', () => {
    expect(calculateCompoundInterest(0, 5, 10)).toEqual({ total: 0, interest: 0 })
  })
})

describe('simularJurosCompostos', () => {
  const base = { inicial: 1000, aporteMensal: 0, taxa: 1, unidadeTaxa: 'mes', prazo: 12, unidadePrazo: 'meses' } as const
  const c = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100

  it('1.000, sem aporte, 1% ao mês, 12 meses: 1.126,83', () => {
    const r = simularJurosCompostos(base)
    expect(c(r.montante)).toBe(1126.83)
    expect(c(r.totalInvestido)).toBe(1000)
    expect(c(r.juros)).toBe(126.83)
  })

  it('1.000 + 200/mês, 1% ao mês, 12 meses: 3.663,33', () => {
    const r = simularJurosCompostos({ ...base, aporteMensal: 200 })
    expect(c(r.montante)).toBe(3663.33)
    expect(c(r.totalInvestido)).toBe(3400)
    expect(c(r.juros)).toBe(263.33)
  })

  it('mês 1 do caso com aporte: juros 10,00 e saldo 1.210,00', () => {
    const l = simularJurosCompostos({ ...base, aporteMensal: 200 }).porMes[0]!
    expect(c(l.juros)).toBe(10)
    expect(c(l.saldo)).toBe(1210)
  })

  it('só aportes: 500/mês, 0,8% ao mês, 120 meses: 100.108,73', () => {
    const r = simularJurosCompostos({ ...base, inicial: 0, aporteMensal: 500, taxa: 0.8, prazo: 120 })
    expect(c(r.montante)).toBe(100108.73)
    expect(c(r.totalInvestido)).toBe(60000)
    expect(c(r.juros)).toBe(40108.73)
  })

  it('10.000 a 12% ao ano por 5 anos: taxa mensal 0,9489% e montante 17.623,42', () => {
    const r = simularJurosCompostos({ ...base, inicial: 10000, taxa: 12, unidadeTaxa: 'ano', prazo: 5, unidadePrazo: 'anos' })
    expect(r.taxaMensal * 100).toBeCloseTo(0.9489, 4)
    expect(c(r.montante)).toBe(17623.42)
    expect(c(r.juros)).toBe(7623.42)
    expect(r.meses).toBe(60)
  })

  it('5.000 + 300/mês a 10% ao ano por 10 anos: 72.927,87', () => {
    const r = simularJurosCompostos({ ...base, inicial: 5000, aporteMensal: 300, taxa: 10, unidadeTaxa: 'ano', prazo: 10, unidadePrazo: 'anos' })
    expect(r.taxaMensal * 100).toBeCloseTo(0.7974, 4)
    expect(c(r.montante)).toBe(72927.87)
    expect(c(r.totalInvestido)).toBe(41000)
    expect(c(r.juros)).toBe(31927.87)
  })

  it('taxa zero: 1.000 + 100/mês, 12 meses = 2.200,00 e juros 0', () => {
    const r = simularJurosCompostos({ ...base, aporteMensal: 100, taxa: 0 })
    expect(c(r.montante)).toBe(2200)
    expect(c(r.juros)).toBe(0)
  })

  it('30 meses: porAno tem 3 linhas, a última com 6 meses, e soma igual aos totais', () => {
    const r = simularJurosCompostos({ ...base, aporteMensal: 200, prazo: 30 })
    expect(r.porMes).toHaveLength(30)
    expect(r.porAno).toHaveLength(3)
    expect(r.porAno.map((l) => l.meses)).toEqual([12, 12, 6])
    expect(c(r.porAno.reduce((s, l) => s + l.aportes, 0))).toBe(c(200 * 30))
    expect(c(r.porAno.reduce((s, l) => s + l.juros, 0))).toBe(c(r.juros))
    expect(c(r.porAno[2]!.saldo)).toBe(c(r.montante))
  })

  it('confere com a forma fechada M = C(1+i)^n + A((1+i)^n − 1)/i', () => {
    const r = simularJurosCompostos({ ...base, aporteMensal: 200 })
    const g = Math.pow(1.01, 12)
    expect(r.montante).toBeCloseTo(1000 * g + (200 * (g - 1)) / 0.01, 8)
  })

  it('prazo em anos vira meses', () => {
    expect(simularJurosCompostos({ ...base, prazo: 2, unidadePrazo: 'anos' }).meses).toBe(24)
  })

  it('entradas inválidas lançam erro', () => {
    expect(() => simularJurosCompostos({ ...base, taxa: -1 })).toThrow()
    expect(() => simularJurosCompostos({ ...base, prazo: 0 })).toThrow()
    expect(() => simularJurosCompostos({ ...base, prazo: 601 })).toThrow()
    expect(() => simularJurosCompostos({ ...base, prazo: 51, unidadePrazo: 'anos' })).toThrow()
    expect(() => simularJurosCompostos({ ...base, prazo: 1.5 })).toThrow()
    expect(() => simularJurosCompostos({ ...base, inicial: Number.NaN })).toThrow()
    expect(() => simularJurosCompostos({ ...base, taxa: 51 })).toThrow()
    expect(() => simularJurosCompostos({ ...base, taxa: 51, unidadeTaxa: 'ano' })).not.toThrow()
  })
})
