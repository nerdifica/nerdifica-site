import { describe, expect, it } from 'vitest'
import {
  FIRST_NAMES,
  LAST_NAMES,
  VALID_DDDS,
  cpfCheckDigit,
  generateCpf,
  generateNome,
  generatePhone,
  isValidCpf,
} from './dataGenerator'

const SAMPLES = 2000

/** Independent reference implementation of the official CPF check (Receita Federal). */
function officialCpfCheck(cpf: string): boolean {
  const d = cpf.replace(/\D/g, '').split('').map(Number)
  if (d.length !== 11 || new Set(d).size === 1) return false
  let sum = 0
  for (let i = 0; i < 9; i++) sum += d[i]! * (10 - i)
  let r = sum % 11
  const dv1 = r < 2 ? 0 : 11 - r
  sum = 0
  for (let i = 0; i < 10; i++) sum += d[i]! * (11 - i)
  r = sum % 11
  const dv2 = r < 2 ? 0 : 11 - r
  return d[9] === dv1 && d[10] === dv2
}

describe('CPF', () => {
  it('computes known check digits (111.444.777-35)', () => {
    expect(cpfCheckDigit([1, 1, 1, 4, 4, 4, 7, 7, 7], 10)).toBe(3)
    expect(cpfCheckDigit([1, 1, 1, 4, 4, 4, 7, 7, 7, 3], 11)).toBe(5)
  })

  it.each(['111.444.777-35', '11144477735', '529.982.247-25', '935.411.347-80', '000.000.001-91'])(
    'accepts valid CPF %s',
    (cpf) => {
      expect(isValidCpf(cpf)).toBe(true)
      expect(officialCpfCheck(cpf)).toBe(true)
    }
  )

  it.each([
    '111.444.777-36', // wrong 2nd digit
    '111.444.777-45', // wrong 1st digit
    '529.982.247-52',
    '000.000.000-00', // all equal
    '111.111.111-11',
    '999.999.999-99',
    '1114447773', // 10 digits
    '111444777350', // 12 digits
    '111.444.777-3a',
    '',
  ])('rejects invalid CPF %s', (cpf) => {
    expect(isValidCpf(cpf)).toBe(false)
  })

  it(`every generated CPF is formatted and passes the official algorithm (${SAMPLES} samples)`, () => {
    for (let i = 0; i < SAMPLES; i++) {
      const cpf = generateCpf()
      expect(cpf).toMatch(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/)
      expect(officialCpfCheck(cpf)).toBe(true)
      expect(isValidCpf(cpf)).toBe(true)
    }
  })

  it('never generates an all-equal-digit base', () => {
    // First 9 draws give the same digit (0); generator must retry.
    let call = 0
    const random = () => (call++ < 9 ? 0 : (call % 10) / 10)
    const cpf = generateCpf(random)
    expect(cpf.startsWith('000.000.000')).toBe(false)
    expect(isValidCpf(cpf)).toBe(true)
  })
})

describe('generatePhone', () => {
  it(`formats as (DD) 9XXXX-XXXX with a valid DDD (${SAMPLES} samples)`, () => {
    for (let i = 0; i < SAMPLES; i++) {
      const phone = generatePhone()
      const match = phone.match(/^\((\d{2})\) 9\d{4}-\d{4}$/)
      expect(match, phone).not.toBeNull()
      expect(VALID_DDDS).toContain(Number(match![1]))
    }
  })

  it('pads parts with leading zeros', () => {
    expect(generatePhone(() => 0)).toBe('(11) 90000-0000')
  })
})

describe('generateNome', () => {
  it(`is "First Last" from the fixed lists (${SAMPLES} samples)`, () => {
    for (let i = 0; i < SAMPLES; i++) {
      const [first, last, ...rest] = generateNome().split(' ')
      expect(rest).toEqual([])
      expect(FIRST_NAMES).toContain(first)
      expect(LAST_NAMES).toContain(last)
    }
  })

  it('is deterministic for a given random source', () => {
    expect(generateNome(() => 0)).toBe('Ana Almeida')
    expect(generateNome(() => 0.999)).toBe('William Rocha')
  })
})

describe('generateEmpresa', () => {
  it('usa ramo e sobrenome sorteados, sempre com "Teste"', async () => {
    const { generateEmpresa } = await import('./dataGenerator')
    expect(generateEmpresa(() => 0.5)).toEqual({
      razaoSocial: 'Mercearia Oliveira Teste LTDA',
      nomeFantasia: 'Mercearia Oliveira Teste',
    })
    expect(generateEmpresa(() => 0)).toEqual({
      razaoSocial: 'Papelaria Almeida Teste LTDA',
      nomeFantasia: 'Papelaria Almeida Teste',
    })
  })
})
