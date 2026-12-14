import { describe, expect, it } from 'vitest'
import { isValidCpf } from './dataGenerator'
import { validarCnpj } from './cnpj'
import { gerarLinhas } from './linhas'

describe('gerarLinhas', () => {
  it('jurídica, numérico, 4 campos, 10 linhas', () => {
    const linhas = gerarLinhas({
      tipo: 'juridica',
      formatoCnpj: 'numerico',
      campos: ['cnpj', 'telefone', 'razaoSocial', 'nomeFantasia'],
      quantidade: 10,
    })
    expect(linhas).toHaveLength(10)
    for (const l of linhas) {
      expect(Object.keys(l).sort()).toEqual(['cnpj', 'nomeFantasia', 'razaoSocial', 'telefone'])
      expect(Object.values(l).every((v) => v)).toBe(true)
      expect(l.razaoSocial).toBe(`${l.nomeFantasia} LTDA`)
      expect(l.cnpj).toMatch(/^\d{2}\.\d{3}\.\d{3}\/0001-\d{2}$/)
    }
  })
  it('jurídica alfanumérica: 100 sorteios de 10 linhas', () => {
    for (let i = 0; i < 100; i++) {
      for (const l of gerarLinhas({ tipo: 'juridica', formatoCnpj: 'alfanumerico', campos: ['cnpj'], quantidade: 10 })) {
        expect(/[A-Z]/.test((l.cnpj as string).replace(/-\d{2}$/, ''))).toBe(true)
        expect(validarCnpj(l.cnpj as string).valido).toBe(true)
      }
    }
  })
  it('física, CPF e telefone', () => {
    for (const l of gerarLinhas({ tipo: 'fisica', formatoCnpj: 'numerico', campos: ['cpf', 'telefone'], quantidade: 5 })) {
      expect(Object.keys(l).sort()).toEqual(['cpf', 'telefone'])
      expect(isValidCpf(l.cpf as string)).toBe(true)
    }
  })
  it('ignora campos de outro tipo', () => {
    const [l] = gerarLinhas({ tipo: 'fisica', formatoCnpj: 'numerico', campos: ['cpf', 'cnpj'], quantidade: 1 })
    expect(Object.keys(l as object)).toEqual(['cpf'])
  })
  it.each([[0, 1], [50, 10], [NaN, 1]])('quantidade %s -> %s linhas', (q, n) => {
    expect(gerarLinhas({ tipo: 'fisica', formatoCnpj: 'numerico', campos: ['cpf'], quantidade: q })).toHaveLength(n)
  })
})
