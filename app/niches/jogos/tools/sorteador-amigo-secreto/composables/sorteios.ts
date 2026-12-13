// Sorteios de nomes, números e times. Toda aleatoriedade vem de `rnd`.
import { amostra, embaralhar, type InteiroAbaixo } from './aleatorio'

const LIMITE_ARRANJO = 100_000

export function sortearNomes(itens: readonly string[], k: number, rnd: InteiroAbaixo): string[] {
  if (!Number.isInteger(k) || k < 1 || k > itens.length) {
    throw new RangeError(`Não dá para sortear ${k} de ${itens.length} nomes`)
  }
  return amostra(itens, k, rnd)
}

/**
 * Amostra de k valores distintos em [0, N) pelo algoritmo de Floyd (Bentley e Floyd,
 * "Programming Pearls: A Sample of Brilliance", CACM 30(9), 1987). Ordem de inserção.
 */
export function amostraFloyd(N: number, k: number, rnd: InteiroAbaixo): number[] {
  const conjunto = new Set<number>()
  const ordem: number[] = []
  for (let j = N - k; j < N; j++) {
    const t = rnd(j + 1)
    const v = conjunto.has(t) ? j : t
    conjunto.add(v)
    ordem.push(v)
  }
  return ordem
}

export function sortearNumeros(
  e: { de: number; ate: number; quantidade: number; repetir: boolean },
  rnd: InteiroAbaixo
): number[] {
  const { de, ate, quantidade: k, repetir } = e
  if (![de, ate, k].every(Number.isInteger)) throw new RangeError('Use só números inteiros')
  if (ate < de) throw new RangeError('"Até" precisa ser maior ou igual a "De"')
  if (k < 1) throw new RangeError('Sorteie ao menos 1 número')
  const N = ate - de + 1
  if (N > 2 ** 32) throw new RangeError('Intervalo grande demais')

  if (repetir) {
    return Array.from({ length: k }, () => de + rnd(N))
  }
  if (k > N) throw new RangeError(`O intervalo de ${de} a ${ate} só tem ${N} números`)
  if (N <= LIMITE_ARRANJO) {
    const todos = Array.from({ length: N }, (_, i) => de + i)
    return amostra(todos, k, rnd)
  }
  return embaralhar(amostraFloyd(N, k, rnd), rnd).map((v) => de + v)
}

/** Embaralha e distribui em rodízio: tamanhos diferem no máximo em 1 (os primeiros times ficam com o excedente). */
export function dividirTimes(itens: readonly string[], times: number, rnd: InteiroAbaixo): string[][] {
  if (!Number.isInteger(times) || times < 1 || times > itens.length) {
    throw new RangeError(`Não dá para formar ${times} times com ${itens.length} nomes`)
  }
  const grupos: string[][] = Array.from({ length: times }, () => [])
  embaralhar(itens, rnd).forEach((nome, i) => grupos[i % times]!.push(nome))
  return grupos
}
