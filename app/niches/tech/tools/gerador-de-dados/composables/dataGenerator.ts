/** Returns a float in [0, 1). Injectable so tests can make generation deterministic. */
export type RandomFn = () => number

export const VALID_DDDS = [
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43, 44, 45, 46, 47, 48,
  49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81, 82, 83, 84, 85, 86, 87, 88, 89,
  91, 92, 93, 94, 95, 96, 97, 98, 99,
]

export const FIRST_NAMES = [
  'Ana', 'Bruno', 'Carla', 'Daniel', 'Eduarda', 'Felipe', 'Gabriela', 'Hugo', 'Isabela', 'João',
  'Larissa', 'Marcos', 'Natália', 'Otávio', 'Patrícia', 'Rafael', 'Sofia', 'Thiago', 'Vitória', 'William',
]

export const LAST_NAMES = [
  'Almeida', 'Barbosa', 'Costa', 'Dias', 'Ferreira', 'Gomes', 'Henrique', 'Lima', 'Martins', 'Nascimento',
  'Oliveira', 'Pereira', 'Ribeiro', 'Santos', 'Silva', 'Souza', 'Teixeira', 'Vieira', 'Correia', 'Rocha',
]

function randomDigit(random: RandomFn) {
  return Math.floor(random() * 10)
}

function randomItem<T>(list: T[], random: RandomFn): T {
  return list[Math.floor(random() * list.length)] as T
}

/**
 * CPF check digit (official algorithm): weights weightStart..2 over the digits,
 * (sum * 10) % 11, with 10 mapped to 0.
 */
export function cpfCheckDigit(digits: number[], weightStart: number): number {
  const sum = digits.reduce((acc, digit, index) => acc + digit * (weightStart - index), 0)
  const remainder = (sum * 10) % 11
  return remainder === 10 ? 0 : remainder
}

/** Formats 11 digits as 000.000.000-00. */
export function formatCpf(digits: string): string {
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`
}

/** Validates a CPF (formatted or digits only): 11 digits, not all equal, both check digits right. */
export function isValidCpf(cpf: string): boolean {
  if (!/^(\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})$/.test(cpf)) return false
  const digits = cpf.replace(/\D/g, '').split('').map(Number)
  if (digits.every((digit) => digit === digits[0])) return false
  const d1 = cpfCheckDigit(digits.slice(0, 9), 10)
  const d2 = cpfCheckDigit(digits.slice(0, 10), 11)
  return digits[9] === d1 && digits[10] === d2
}

export function generateCpf(random: RandomFn = Math.random): string {
  let base: number[]
  do {
    base = Array.from({ length: 9 }, () => randomDigit(random))
  } while (base.every((digit) => digit === base[0]))

  const d1 = cpfCheckDigit(base, 10)
  const d2 = cpfCheckDigit([...base, d1], 11)

  return formatCpf([...base, d1, d2].join(''))
}

/** Brazilian mobile number: (DD) 9XXXX-XXXX with a valid DDD. */
export function generatePhone(random: RandomFn = Math.random): string {
  const ddd = randomItem(VALID_DDDS, random)
  const part1 = String(Math.floor(random() * 10000)).padStart(4, '0')
  const part2 = String(Math.floor(random() * 10000)).padStart(4, '0')
  return `(${ddd}) 9${part1}-${part2}`
}

/** "First Last" from the fixed name lists. */
export function generateNome(random: RandomFn = Math.random): string {
  return `${randomItem(FIRST_NAMES, random)} ${randomItem(LAST_NAMES, random)}`
}

/** Ramos usados na razão social e no nome fantasia fictícios (ordem fixa). */
export const RAMOS = [
  'Papelaria', 'Padaria', 'Oficina', 'Livraria', 'Farmácia', 'Mercearia', 'Gráfica', 'Floricultura', 'Confecção', 'Lavanderia',
]

/** Empresa fictícia: sorteia primeiro o ramo, depois o sobrenome. Sempre leva "Teste". */
export function generateEmpresa(random: RandomFn = Math.random): { razaoSocial: string; nomeFantasia: string } {
  const ramo = randomItem(RAMOS, random)
  const sobrenome = randomItem(LAST_NAMES, random)
  const nomeFantasia = `${ramo} ${sobrenome} Teste`
  return { razaoSocial: `${nomeFantasia} LTDA`, nomeFantasia }
}
