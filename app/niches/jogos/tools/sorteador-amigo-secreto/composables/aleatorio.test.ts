import { describe, expect, it } from 'vitest'
import { cicloUnico, criarInteiroAbaixo, embaralhar, fonteCripto } from './aleatorio'
import { fonteSequencia, maximo, xorshift32, zeros } from './rngTeste'

/** Conta quantas vezes cada resultado (como texto) aparece. */
function contar<T>(vezes: number, gerar: () => T): Map<string, number> {
  const m = new Map<string, number>()
  for (let i = 0; i < vezes; i++) {
    const k = JSON.stringify(gerar())
    m.set(k, (m.get(k) ?? 0) + 1)
  }
  return m
}

describe('criarInteiroAbaixo', () => {
  it('rejeita o primeiro valor: 2^32 mod 3 = 1, limite 4.294.967.295', () => {
    expect(criarInteiroAbaixo(fonteSequencia([4294967295, 5]))(3)).toBe(2) // 5 mod 3 = 2
  })
  it('n = 1 devolve 0 sem consumir a fonte', () => {
    let leituras = 0
    const rnd = criarInteiroAbaixo(() => {
      leituras++
      return 7
    })
    expect(rnd(1)).toBe(0)
    expect(leituras).toBe(0)
  })
  it('n = 2^32 aceita 4294967295 sem rejeição', () => {
    expect(criarInteiroAbaixo(fonteSequencia([4294967295]))(2 ** 32)).toBe(4294967295)
  })
  it.each([0, -1, 1.5, 2 ** 32 + 1])('n = %s lança erro', (n) => {
    expect(() => criarInteiroAbaixo(fonteSequencia([1]))(n)).toThrow()
  })
  it('uniforme: dado de 6 faces, 60.000 vezes, xorshift32(1)', () => {
    const rnd = criarInteiroAbaixo(xorshift32(1))
    const c = contar(60_000, () => rnd(6))
    expect(c.size).toBe(6)
    for (const v of c.values()) expect(v).toBeGreaterThan(9400), expect(v).toBeLessThan(10600)
  })
})

describe('embaralhar / cicloUnico', () => {
  it('embaralhar com zeros: i=3 → D,B,C,A; i=2 → C,B,D,A; i=1 → B,C,D,A', () => {
    expect(embaralhar(['A', 'B', 'C', 'D'], zeros)).toEqual(['B', 'C', 'D', 'A'])
  })
  it('embaralhar com maximo: j = i, nenhuma troca', () => {
    expect(embaralhar(['A', 'B', 'C', 'D'], maximo)).toEqual(['A', 'B', 'C', 'D'])
  })
  it('não altera a entrada', () => {
    const entrada = ['A', 'B', 'C']
    embaralhar(entrada, zeros)
    expect(entrada).toEqual(['A', 'B', 'C'])
  })
  it('cicloUnico com zeros (Sattolo): mesma conta, A→B→C→D→A', () => {
    expect(cicloUnico(['A', 'B', 'C', 'D'], zeros)).toEqual(['B', 'C', 'D', 'A'])
  })
  it('embaralhar 3 itens, 60.000 vezes: cada uma das 6 ordens entre 9.400 e 10.600', () => {
    const rnd = criarInteiroAbaixo(xorshift32(2026))
    const c = contar(60_000, () => embaralhar(['A', 'B', 'C'], rnd))
    expect(c.size).toBe(6)
    for (const v of c.values()) expect(v).toBeGreaterThan(9400), expect(v).toBeLessThan(10600)
  })
  it('cicloUnico 4 itens, 60.000 vezes: só as 3! = 6 rodas, sem ponto fixo', () => {
    const rnd = criarInteiroAbaixo(xorshift32(7))
    const ids = [0, 1, 2, 3]
    const c = contar(60_000, () => {
      const perm = cicloUnico(ids, rnd)
      perm.forEach((destino, i) => expect(destino).not.toBe(i))
      return perm
    })
    expect(c.size).toBe(6)
    for (const v of c.values()) expect(v).toBeGreaterThan(9400), expect(v).toBeLessThan(10600)
  })
})

describe('fonteCripto', () => {
  it('20.000 leituras, todas em [0, 2^32), com reabastecimento do buffer', () => {
    const f = fonteCripto()
    const vistos = new Set<number>()
    for (let i = 0; i < 20_000; i++) {
      const x = f()
      expect(Number.isInteger(x)).toBe(true)
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(2 ** 32)
      vistos.add(x)
    }
    expect(vistos.size).toBeGreaterThan(19_900)
  })
})
