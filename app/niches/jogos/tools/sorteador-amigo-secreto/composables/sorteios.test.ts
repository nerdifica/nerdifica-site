import { describe, expect, it } from 'vitest'
import { criarInteiroAbaixo } from './aleatorio'
import { amostraFloyd, dividirTimes, sortearNomes, sortearNumeros } from './sorteios'
import { maximo, xorshift32, zeros } from './rngTeste'

const rndSemente = (s: number) => criarInteiroAbaixo(xorshift32(s))

describe('sortearNomes', () => {
  it('zeros, 2 de 4: i=3,j=0 → D,B,C,A fixa A; i=2,j=0 → C,B,D,A fixa D', () => {
    expect(sortearNomes(['A', 'B', 'C', 'D'], 2, zeros)).toEqual(['A', 'D'])
  })
  it('5 de 5: 5 nomes distintos, mesmo conjunto da entrada', () => {
    const entrada = ['A', 'B', 'C', 'D', 'E']
    const saida = sortearNomes(entrada, 5, rndSemente(1))
    expect([...saida].sort()).toEqual(entrada)
  })
  it('6 de 5 lança erro', () => {
    expect(() => sortearNomes(['A', 'B', 'C', 'D', 'E'], 6, zeros)).toThrow()
  })
})

describe('sortearNumeros', () => {
  it('1..10 sem repetição, 10 números: permutação de 1..10', () => {
    const r = sortearNumeros({ de: 1, ate: 10, quantidade: 10, repetir: false }, rndSemente(3))
    expect([...r].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })
  it('11 números sem repetição em 1..10 lança erro', () => {
    expect(() => sortearNumeros({ de: 1, ate: 10, quantidade: 11, repetir: false }, zeros)).toThrow()
  })
  it('−5..5 com repetição, 1.000 valores, todos em [−5, 5]', () => {
    const r = sortearNumeros({ de: -5, ate: 5, quantidade: 1000, repetir: true }, rndSemente(9))
    expect(r).toHaveLength(1000)
    for (const n of r) expect(Number.isInteger(n) && n >= -5 && n <= 5).toBe(true)
  })
  it('1..10^9, 1.000 distintos (Floyd), em menos de 200 ms', () => {
    const inicio = performance.now()
    const r = sortearNumeros({ de: 1, ate: 1_000_000_000, quantidade: 1000, repetir: false }, rndSemente(5))
    expect(performance.now() - inicio).toBeLessThan(200)
    expect(new Set(r).size).toBe(1000)
    for (const n of r) expect(n >= 1 && n <= 1_000_000_000).toBe(true)
  })
  it('Floyd com zeros, N=10, k=3: j=7 → t=0; j=8 → 0 já está → 8; j=9 → 9; +1 = {1, 9, 10}', () => {
    const r = amostraFloyd(10, 3, zeros).map((v) => v + 1)
    expect(new Set(r)).toEqual(new Set([1, 9, 10]))
  })
  it('1..5, 1 número, 50.000 vezes: cada número entre 9.400 e 10.600', () => {
    const rnd = rndSemente(11)
    const c = new Map<number, number>()
    for (let i = 0; i < 50_000; i++) {
      const [n] = sortearNumeros({ de: 1, ate: 5, quantidade: 1, repetir: false }, rnd)
      c.set(n!, (c.get(n!) ?? 0) + 1)
    }
    expect(c.size).toBe(5)
    for (const v of c.values()) expect(v).toBeGreaterThan(9400), expect(v).toBeLessThan(10600)
  })
  it('−10^9..10^9 com repetição funciona (intervalo 2.000.000.001 < 2^32)', () => {
    const r = sortearNumeros({ de: -1_000_000_000, ate: 1_000_000_000, quantidade: 5, repetir: true }, rndSemente(2))
    expect(r).toHaveLength(5)
    for (const n of r) expect(n >= -1_000_000_000 && n <= 1_000_000_000).toBe(true)
  })
})

describe('dividirTimes', () => {
  it('5 nomes, 2 times, maximo (sem embaralhar): rodízio', () => {
    expect(dividirTimes(['A', 'B', 'C', 'D', 'E'], 2, maximo)).toEqual([['A', 'C', 'E'], ['B', 'D']])
  })
  it('23 nomes em 4 times: tamanhos [6,6,6,5], cada nome uma vez', () => {
    const nomes = Array.from({ length: 23 }, (_, i) => `N${i}`)
    const times = dividirTimes(nomes, 4, rndSemente(4))
    expect(times.map((t) => t.length)).toEqual([6, 6, 6, 5])
    expect(times.flat().sort()).toEqual([...nomes].sort())
  })
  it('3 nomes em 4 times lança erro', () => {
    expect(() => dividirTimes(['A', 'B', 'C'], 4, zeros)).toThrow()
  })
})
