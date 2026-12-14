import type { RandomFn } from './dataGenerator'

export type FormatoCnpj = 'numerico' | 'alfanumerico'
export type OrdemCnpj = 'matriz' | 'aleatoria'
export type MotivoInvalido = 'vazio' | 'caractere' | 'tamanho' | 'dv-nao-numerico' | 'base-zerada' | 'dv-incorreto'
export type ResultadoCnpj =
  | { valido: true; cnpj: string; formato: FormatoCnpj }
  | { valido: false; motivo: MotivoInvalido; tamanho?: number; caractere?: string; dvEsperado?: string; dvInformado?: string }

const BASE_VALIDA = /^[0-9A-Z]{12}$/

/** Valor do caractere: código ASCII menos 48 ('0' = 0 ... '9' = 9, 'A' = 17 ... 'Z' = 42). */
export function valorCaractere(c: string): number {
  return c.charCodeAt(0) - 48
}

/** Dígito verificador sobre os caracteres dados: pesos de 2 a 9 da direita para a esquerda. */
export function dvSobre(caracteres: string): { soma: number; resto: number; dv: number } {
  let soma = 0
  let peso = 2
  for (let i = caracteres.length - 1; i >= 0; i--) {
    soma += valorCaractere(caracteres[i] as string) * peso
    peso = peso === 9 ? 2 : peso + 1
  }
  const resto = soma % 11
  return { soma, resto, dv: resto < 2 ? 0 : 11 - resto }
}

/** Os dois dígitos verificadores de uma base de 12 caracteres (0-9 e A-Z). */
export function calcularDvCnpj(base: string): string {
  if (!BASE_VALIDA.test(base)) throw new Error('A base do CNPJ precisa ter 12 caracteres entre 0-9 e A-Z.')
  const d1 = dvSobre(base).dv
  const d2 = dvSobre(base + d1).dv
  return `${d1}${d2}`
}

/** Remove espaços, pontos, barra e traço e passa para maiúsculas. */
export function normalizarCnpj(texto: string): string {
  return texto.trim().toUpperCase().replace(/[.\-/\s]/g, '')
}

export function validarCnpj(texto: string): ResultadoCnpj {
  const n = normalizarCnpj(texto)
  if (n === '') return { valido: false, motivo: 'vazio' }
  const invalido = [...n].find((c) => !/^[0-9A-Z]$/.test(c))
  if (invalido !== undefined) return { valido: false, motivo: 'caractere', caractere: invalido }
  if (n.length !== 14) return { valido: false, motivo: 'tamanho', tamanho: n.length }
  if (!/^[0-9]{2}$/.test(n.slice(12))) return { valido: false, motivo: 'dv-nao-numerico' }
  const base = n.slice(0, 12)
  if (/^0{12}$/.test(base)) return { valido: false, motivo: 'base-zerada' }
  const esperado = calcularDvCnpj(base)
  if (esperado !== n.slice(12)) {
    return { valido: false, motivo: 'dv-incorreto', dvEsperado: esperado, dvInformado: n.slice(12) }
  }
  return { valido: true, cnpj: n, formato: /[A-Z]/.test(base) ? 'alfanumerico' : 'numerico' }
}

/** 14 caracteres -> XX.XXX.XXX/XXXX-DD */
export function formatarCnpj(cnpj: string): string {
  return `${cnpj.slice(0, 2)}.${cnpj.slice(2, 5)}.${cnpj.slice(5, 8)}/${cnpj.slice(8, 12)}-${cnpj.slice(12, 14)}`
}

/** Passo a passo da conta, para o validador mostrar. Só para 14 caracteres com DV numérico. */
export function detalharCalculo(cnpj: string) {
  const base = cnpj.slice(0, 12)
  const passo = (caracteres: string) => {
    const pesos: number[] = []
    let peso = 2
    for (let i = 0; i < caracteres.length; i++) {
      pesos.unshift(peso)
      peso = peso === 9 ? 2 : peso + 1
    }
    return {
      itens: [...caracteres].map((c, i) => ({ caractere: c, valor: valorCaractere(c), peso: pesos[i] as number })),
      ...dvSobre(caracteres),
    }
  }
  const p1 = passo(base)
  const p2 = passo(base + p1.dv)
  return { primeiro: p1, segundo: p2 }
}

export function gerarCnpj(opcoes: { formato: FormatoCnpj; ordem?: OrdemCnpj }, random: RandomFn = Math.random): string {
  const alfabeto = opcoes.formato === 'alfanumerico' ? '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '0123456789'
  const sorteia = (n: number) =>
    Array.from({ length: n }, () => alfabeto[Math.floor(random() * alfabeto.length)] as string).join('')
  let raiz = sorteia(8)
  let ordem = '0001'
  if (opcoes.ordem === 'aleatoria') {
    ordem = sorteia(4)
    if (ordem === '0000') ordem = '0001'
  }
  if (opcoes.formato === 'alfanumerico' && !/[A-Z]/.test(raiz + ordem)) {
    raiz = String.fromCharCode(65 + Math.floor(random() * 26)) + raiz.slice(1)
  }
  const base = raiz + ordem
  return base + calcularDvCnpj(base)
}
