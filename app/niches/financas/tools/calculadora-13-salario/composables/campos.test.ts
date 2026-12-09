import { describe, expect, it } from 'vitest'
import { classificarData, lerCampoReais } from './campos'

describe('lerCampoReais', () => {
  it('ignora uma vírgula ou ponto final pendente', () => {
    expect(lerCampoReais('2000,')).toBe(2000)
    expect(lerCampoReais('3.')).toBe(3)
    expect(lerCampoReais('0,')).toBe(0)
    expect(lerCampoReais('2.000,')).toBe(2000)
    expect(lerCampoReais('2000, ')).toBe(2000)
  })
  it('lê valores completos como lerValorEmReais', () => {
    expect(lerCampoReais('3.500,50')).toBe(3500.5)
    expect(lerCampoReais('0,50')).toBe(0.5)
  })
  it('continua rejeitando entradas inválidas', () => {
    expect(lerCampoReais('2000,,')).toBeNull()
    expect(lerCampoReais('abc')).toBeNull()
    expect(lerCampoReais('')).toBeNull()
    expect(lerCampoReais(',')).toBeNull()
  })
})

describe('classificarData', () => {
  const lim = { min: '1900-01-01', max: '2026-12-31' }
  it('vazia', () => expect(classificarData('', lim)).toBe('vazia'))
  it('ano com menos de 4 dígitos significativos é pendente', () => {
    expect(classificarData('0002-05-10', lim)).toBe('pendente')
    expect(classificarData('0202-05-10', lim)).toBe('pendente')
    expect(classificarData('1899-12-31', lim)).toBe('pendente')
  })
  it('data completa dentro dos limites é válida', () => {
    expect(classificarData('2026-05-10', lim)).toBe('valida')
    expect(classificarData('1900-01-01', lim)).toBe('valida')
  })
  it('data completa fora dos limites ou inexistente é inválida', () => {
    expect(classificarData('2027-01-01', lim)).toBe('invalida')
    expect(classificarData('2026-02-30', lim)).toBe('invalida')
    expect(classificarData('20260-01-01', lim)).toBe('invalida')
    expect(classificarData('2026-11-30', { min: '2026-12-01', max: '2026-12-31' })).toBe('invalida')
  })
})
