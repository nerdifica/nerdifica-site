// Aleatoriedade sem viés: toda escolha passa por inteiroAbaixo(n), que usa o gerador
// criptográfico do navegador com rejeição (nunca o sorteio comum da linguagem, nunca "% n" direto).

/** Fonte de inteiros de 32 bits sem sinal, em [0, 2^32). */
export type Fonte32 = () => number
/** Inteiro em [0, n). */
export type InteiroAbaixo = (n: number) => number

const DOIS_32 = 2 ** 32
const TAMANHO_BUFFER = 256

/** Fonte criptográfica: lê de um buffer preenchido por crypto.getRandomValues e o reabastece. */
export function fonteCripto(): Fonte32 {
  const buffer = new Uint32Array(TAMANHO_BUFFER)
  let posicao = TAMANHO_BUFFER
  return () => {
    if (posicao >= TAMANHO_BUFFER) {
      globalThis.crypto.getRandomValues(buffer)
      posicao = 0
    }
    return buffer[posicao++]!
  }
}

/**
 * Inteiro em [0, n) para 1 <= n <= 2^32, sem viés do módulo: descarta valores acima de
 * `limite = 2^32 - (2^32 mod n)` e devolve `x mod n`. Com n = 1 devolve 0 sem consumir a fonte.
 */
export function criarInteiroAbaixo(fonte: Fonte32): InteiroAbaixo {
  return (n: number) => {
    if (!Number.isInteger(n) || n < 1 || n > DOIS_32) {
      throw new RangeError(`n precisa ser um inteiro entre 1 e 2^32 (recebido: ${n})`)
    }
    if (n === 1) return 0
    const limite = DOIS_32 - (DOIS_32 % n)
    let x = fonte()
    while (x >= limite) x = fonte()
    return x % n
  }
}

/** Fonte padrão do navegador. Só consome o gerador quando é chamada. */
export const rndPadrao: InteiroAbaixo = criarInteiroAbaixo(fonteCripto())

/** Embaralhamento de Fisher–Yates (Durstenfeld; Knuth, TAOCP vol. 2, §3.4.2, Algoritmo P). */
export function embaralhar<T>(itens: readonly T[], rnd: InteiroAbaixo): T[] {
  const a = itens.slice()
  for (let i = a.length - 1; i >= 1; i--) {
    const j = rnd(i + 1)
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

/** Fisher–Yates parcial: sorteia k itens, na ordem em que foram fixados (do fim para o começo). */
export function amostra<T>(itens: readonly T[], k: number, rnd: InteiroAbaixo): T[] {
  if (!Number.isInteger(k) || k < 0 || k > itens.length) {
    throw new RangeError(`k precisa estar entre 0 e ${itens.length} (recebido: ${k})`)
  }
  const a = itens.slice()
  const saida: T[] = []
  for (let i = a.length - 1; i >= a.length - k; i--) {
    const j = rnd(i + 1)
    ;[a[i], a[j]] = [a[j]!, a[i]!]
    saida.push(a[i]!)
  }
  return saida
}

/** Algoritmo de Sattolo: como Fisher–Yates, mas com j < i; gera um ciclo único (n−1)! possíveis. */
export function cicloUnico<T>(itens: readonly T[], rnd: InteiroAbaixo): T[] {
  const a = itens.slice()
  for (let i = a.length - 1; i >= 1; i--) {
    const j = rnd(i)
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}
