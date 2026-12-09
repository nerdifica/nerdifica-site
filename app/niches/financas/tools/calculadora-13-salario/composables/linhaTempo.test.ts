import { describe, expect, it } from 'vitest'
import { marcosDoAno, posicaoNoAno } from './linhaTempo'

describe('posicaoNoAno', () => {
  it('01/01 = 0 e 31/12 = 1', () => {
    expect(posicaoNoAno('2026-01-01')).toBe(0)
    expect(posicaoNoAno('2026-12-31')).toBe(1)
  })

  it('é proporcional ao dia do ano (2026 tem 365 dias)', () => {
    expect(posicaoNoAno('2026-07-02')).toBeCloseTo(182 / 364, 10)
    expect(posicaoNoAno('2026-12-18')).toBeCloseTo(351 / 364, 10)
  })

  it('respeita ano bissexto', () => {
    expect(posicaoNoAno('2028-12-31', 2028)).toBe(1)
    expect(posicaoNoAno('2028-03-01', 2028)).toBeCloseTo(60 / 365, 10)
  })

  it('limita a 0..1 fora do ano', () => {
    expect(posicaoNoAno('2025-12-31')).toBe(0)
    expect(posicaoNoAno('2027-01-01')).toBe(1)
  })

  it('é crescente', () => {
    expect(posicaoNoAno('2026-02-01')).toBeLessThan(posicaoNoAno('2026-11-30'))
    expect(posicaoNoAno('2026-11-30')).toBeLessThan(posicaoNoAno('2026-12-20'))
  })

  it('ISO inválida lança RangeError', () => {
    expect(() => posicaoNoAno('')).toThrow(RangeError)
    expect(() => posicaoNoAno('2026-02-30')).toThrow(RangeError)
  })
})

describe('marcosDoAno', () => {
  it('sem "hoje": 4 marcos na ordem do calendário', () => {
    const marcos = marcosDoAno('2026-12-18')
    expect(marcos.map((m) => m.id)).toEqual(['inicio-janela', 'prazo-primeira', 'segunda-parcela', 'prazo-legal'])
    expect(marcos.map((m) => m.iso)).toEqual(['2026-02-01', '2026-11-30', '2026-12-18', '2026-12-20'])
  })

  it('cada marco tem rótulo, posição 0..1 e dia da semana', () => {
    const marcos = marcosDoAno('2026-12-18')
    for (const m of marcos) {
      expect(m.rotulo.length).toBeGreaterThan(0)
      expect(m.posicao).toBeGreaterThanOrEqual(0)
      expect(m.posicao).toBeLessThanOrEqual(1)
    }
    expect(marcos.map((m) => m.diaSemana)).toEqual(['domingo', 'segunda-feira', 'sexta-feira', 'domingo'])
    expect(marcos[1]!.posicao).toBe(posicaoNoAno('2026-11-30'))
  })

  it('a data da 2ª parcela acompanha a escolha do usuário', () => {
    const marcos = marcosDoAno('2026-12-10')
    const segunda = marcos.find((m) => m.id === 'segunda-parcela')!
    expect(segunda.iso).toBe('2026-12-10')
    expect(segunda.diaSemana).toBe('quinta-feira')
    expect(marcos.map((m) => m.iso)).toEqual(['2026-02-01', '2026-11-30', '2026-12-10', '2026-12-20'])
  })

  it('inclui "hoje" só se for em 2026, ordenado por data', () => {
    const marcos = marcosDoAno('2026-12-18', '2026-12-08')
    expect(marcos.map((m) => m.id)).toEqual([
      'inicio-janela',
      'prazo-primeira',
      'hoje',
      'segunda-parcela',
      'prazo-legal'
    ])
    const hoje = marcos.find((m) => m.id === 'hoje')!
    expect(hoje.iso).toBe('2026-12-08')
    expect(hoje.diaSemana).toBe('terça-feira')
  })

  it('ignora "hoje" fora de 2026 ou inválido', () => {
    expect(marcosDoAno('2026-12-18', '2027-01-05').some((m) => m.id === 'hoje')).toBe(false)
    expect(marcosDoAno('2026-12-18', '2025-12-31').some((m) => m.id === 'hoje')).toBe(false)
    expect(marcosDoAno('2026-12-18', '').some((m) => m.id === 'hoje')).toBe(false)
  })

  it('data da 2ª parcela inválida (campo incompleto) cai na data padrão', () => {
    const segunda = marcosDoAno('').find((m) => m.id === 'segunda-parcela')!
    expect(segunda.iso).toBe('2026-12-18')
  })
})
