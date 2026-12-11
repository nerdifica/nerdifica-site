// Fontes aleatórias determinísticas, SÓ para testes. Nenhum arquivo de produção importa este módulo.
import type { Fonte32, InteiroAbaixo } from './aleatorio'

/** Devolve os valores na ordem; se acabarem, falha (lança erro). */
export function fonteSequencia(valores: number[]): Fonte32 {
  let i = 0
  return () => {
    if (i >= valores.length) throw new Error('fonteSequencia: a sequência acabou')
    return valores[i++]!
  }
}

/** inteiroAbaixo sempre 0. */
export const zeros: InteiroAbaixo = () => 0

/** inteiroAbaixo(n) sempre n − 1. */
export const maximo: InteiroAbaixo = (n) => n - 1

/** Xorshift de 32 bits (Marsaglia, "Xorshift RNGs", J. Stat. Software 8(14), 2003). */
export function xorshift32(semente: number): Fonte32 {
  let x = semente >>> 0
  if (x === 0) x = 1
  return () => {
    x = (x ^ (x << 13)) >>> 0
    x = (x ^ (x >>> 17)) >>> 0
    x = (x ^ (x << 5)) >>> 0
    return x
  }
}
