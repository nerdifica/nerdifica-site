import { describe, expect, it } from 'vitest'
import {
  arredondarCentavos,
  diaDaSemana,
  formatarData,
  formatarNumeroReais,
  formatarPercentual,
  formatarReais,
  lerValorEmReais
} from './moeda'

const NBSP = ' '

describe('arredondarCentavos', () => {
  it('arredonda meio centavo para cima, mesmo com ruído de ponto flutuante', () => {
    expect(arredondarCentavos(1.005)).toBe(1.01)
    expect(arredondarCentavos(2.675)).toBe(2.68)
    expect(arredondarCentavos(100.0 / 3)).toBe(33.33)
  })

  it('mantém valores já em centavos', () => {
    expect(arredondarCentavos(1333.33)).toBe(1333.33)
    expect(arredondarCentavos(0)).toBe(0)
  })
})

describe('formatarReais / formatarNumeroReais', () => {
  it('formata com NBSP entre R$ e o número', () => {
    expect(formatarReais(1500)).toBe(`R$${NBSP}1.500,00`)
    expect(formatarReais(0.5)).toBe(`R$${NBSP}0,50`)
    expect(formatarReais(1234567.89)).toBe(`R$${NBSP}1.234.567,89`)
  })

  it('formata só o número', () => {
    expect(formatarNumeroReais(1500)).toBe('1.500,00')
    expect(formatarNumeroReais(3500)).toBe('3.500,00')
    expect(formatarNumeroReais(0)).toBe('0,00')
  })
})

describe('formatarPercentual', () => {
  it('usa 1 casa por padrão', () => {
    expect(formatarPercentual(0.0829)).toBe('8,3%')
    expect(formatarPercentual(0)).toBe('0,0%')
  })

  it('aceita número de casas', () => {
    expect(formatarPercentual(0.0829, 2)).toBe('8,29%')
    expect(formatarPercentual(0.08, 0)).toBe('8%')
  })
})

describe('lerValorEmReais: aceitas', () => {
  it.each([
    ['R$ 3.000,50', 3000.5],
    [`R$${NBSP}3.000,50`, 3000.5],
    ['3000,5', 3000.5],
    ['3.000', 3000],
    ['3000.50', 3000.5],
    ['3000', 3000],
    ['  3 000,00  ', 3000],
    [`${NBSP}1.234.567,89${NBSP}`, 1234567.89],
    ['0,01', 0.01],
    ['3.5', 3.5],
    ['1.234.567', 1234567],
    ['0', 0],
    ['3500,00', 3500]
  ])('%j -> %d', (texto, esperado) => {
    expect(lerValorEmReais(texto)).toBe(esperado)
  })
})

describe('lerValorEmReais: rejeitadas', () => {
  it.each([
    [''],
    ['   '],
    ['R$'],
    ['abc'],
    ['1,2,3'],
    ['-5'],
    ['-5,00'],
    ['3.00.0'],
    ['12.34.56'],
    ['1.2345,00'],
    ['3,000,00'],
    ['3,123'],
    ['3.000,5,0'],
    ['1e3'],
    [',50'],
    ['3,']
  ])('%j -> null', (texto) => {
    expect(lerValorEmReais(texto)).toBeNull()
  })
})

describe('formatarData / diaDaSemana', () => {
  it('formata a data ISO em pt-BR (UTC)', () => {
    expect(formatarData('2026-11-30')).toBe('30/11/2026')
    expect(formatarData('2026-01-01')).toBe('01/01/2026')
  })

  it('devolve o dia da semana por extenso (UTC)', () => {
    expect(diaDaSemana('2026-11-30')).toBe('segunda-feira')
    expect(diaDaSemana('2026-12-18')).toBe('sexta-feira')
    expect(diaDaSemana('2026-12-20')).toBe('domingo')
  })

  it('devolve string vazia para ISO inválida', () => {
    expect(formatarData('')).toBe('')
    expect(diaDaSemana('2026-13-40')).toBe('')
  })
})
