import { describe, expect, it } from 'vitest'
import { calcularDvCnpj, detalharCalculo, formatarCnpj, gerarCnpj, normalizarCnpj, validarCnpj } from './cnpj'

describe('calcularDvCnpj', () => {
  it.each([
    ['12ABC34501DE', '35'],
    ['AA345678000A', '29'],
    ['12345678000A', '08'],
    ['123456780001', '95'],
    ['AA3456780003', '86'],
    ['112223330001', '81'],
    ['ZZZZZZZZZZZZ', '62'],
    ['12ABC3450005', '01'],
    ['12ABC3450014', '00'],
  ])('%s -> %s', (base, dv) => {
    expect(calcularDvCnpj(base)).toBe(dv)
  })

  it('lança erro com base fora do formato', () => {
    expect(() => calcularDvCnpj('123')).toThrow()
    expect(() => calcularDvCnpj('12abc34501de')).toThrow()
  })

  it('detalha somas 459 e 424 do exemplo da Receita', () => {
    const d = detalharCalculo('12ABC34501DE35')
    expect(d.primeiro.soma).toBe(459)
    expect(d.segundo.soma).toBe(424)
  })
})

describe('validarCnpj', () => {
  it('primeiro CNPJ alfanumérico', () => {
    expect(validarCnpj('00.000.000/E08G-12')).toMatchObject({ valido: true, formato: 'alfanumerico' })
  })
  it('normaliza minúsculas e pontuação', () => {
    expect(validarCnpj('12.abc.345/01de-35')).toEqual({ valido: true, cnpj: '12ABC34501DE35', formato: 'alfanumerico' })
  })
  it('numérico', () => {
    expect(validarCnpj('12345678000195')).toMatchObject({ valido: true, formato: 'numerico' })
  })
  it('dv-incorreto', () => {
    expect(validarCnpj('12ABC34501DE53')).toEqual({ valido: false, motivo: 'dv-incorreto', dvEsperado: '35', dvInformado: '53' })
  })
  it('dv-nao-numerico', () => {
    expect(validarCnpj('12ABC34501DE3A')).toMatchObject({ valido: false, motivo: 'dv-nao-numerico' })
  })
  it('tamanho', () => {
    expect(validarCnpj('1234567800019')).toMatchObject({ valido: false, motivo: 'tamanho', tamanho: 13 })
  })
  it('caractere', () => {
    expect(validarCnpj('12ÁBC34501DE35')).toMatchObject({ valido: false, motivo: 'caractere', caractere: 'Á' })
  })
  it('base-zerada', () => {
    expect(validarCnpj('00000000000000')).toMatchObject({ valido: false, motivo: 'base-zerada' })
  })
  it('11111111111111 -> esperado 80', () => {
    expect(validarCnpj('11111111111111')).toMatchObject({ valido: false, motivo: 'dv-incorreto', dvEsperado: '80' })
  })
  it('vazio', () => {
    expect(validarCnpj('  ')).toEqual({ valido: false, motivo: 'vazio' })
  })
})

describe('normalizar e formatar', () => {
  it('formata', () => {
    expect(formatarCnpj('12ABC34501DE35')).toBe('12.ABC.345/01DE-35')
  })
  it('normaliza', () => {
    expect(normalizarCnpj(' 12.abc.345/01de-35 ')).toBe('12ABC34501DE35')
  })
})

describe('gerarCnpj', () => {
  it('valores determinísticos', () => {
    expect(gerarCnpj({ formato: 'numerico' }, () => 0.5)).toBe('55555555000191')
    expect(gerarCnpj({ formato: 'alfanumerico' }, () => 0.5)).toBe('IIIIIIII000191')
    expect(gerarCnpj({ formato: 'alfanumerico', ordem: 'aleatoria' }, () => 0.5)).toBe('IIIIIIIIIIII28')
    expect(gerarCnpj({ formato: 'alfanumerico' }, () => 0)).toBe('A0000000000113')
  })
  it('1.000 números de cada formato e ordem são válidos', () => {
    for (const formato of ['numerico', 'alfanumerico'] as const) {
      for (const ordem of ['matriz', 'aleatoria'] as const) {
        for (let i = 0; i < 1000; i++) {
          const cnpj = gerarCnpj({ formato, ordem })
          const r = validarCnpj(cnpj)
          expect(r.valido).toBe(true)
          if (formato === 'alfanumerico') expect(/[A-Z]/.test(cnpj.slice(0, 12))).toBe(true)
          if (ordem === 'matriz') expect(cnpj.slice(8, 12)).toBe('0001')
        }
      }
    }
  })
})
