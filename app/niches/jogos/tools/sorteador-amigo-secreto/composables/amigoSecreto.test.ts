import { describe, expect, it } from 'vitest'
import { criarInteiroAbaixo } from './aleatorio'
import { ALFABETO_CODIGO, sortearAmigoSecreto, type Restricao } from './amigoSecreto'
import { maximo, xorshift32 } from './rngTeste'

const rndSemente = (s: number) => criarInteiroAbaixo(xorshift32(s))
const um = (de: string, para: string): Restricao => ({ de, para, doisSentidos: false })
const dois = (de: string, para: string): Restricao => ({ de, para, doisSentidos: true })
const normal = { rodaUnica: false }
const roda = { rodaUnica: true }

/** Sorteia `vezes` e conta cada atribuição (texto "A>B,B>C,..."). */
function distribuicao(nomes: string[], rs: Restricao[], opcoes: { rodaUnica: boolean }, vezes: number, semente: number) {
  const rnd = rndSemente(semente)
  const c = new Map<string, number>()
  for (let i = 0; i < vezes; i++) {
    const r = sortearAmigoSecreto(nomes, rs, opcoes, rnd)
    if (!r.ok) throw new Error(`falhou: ${r.motivo}`)
    const chave = r.pares.map((p) => `${p.de}>${p.para}`).join(',')
    c.set(chave, (c.get(chave) ?? 0) + 1)
  }
  return c
}
const entre = (c: Map<string, number>, min: number, max: number) => {
  for (const v of c.values()) {
    expect(v).toBeGreaterThan(min)
    expect(v).toBeLessThan(max)
  }
}

describe('sortearAmigoSecreto', () => {
  it('2 participantes: poucos', () => {
    expect(sortearAmigoSecreto(['A', 'B'], [], normal, rndSemente(1))).toEqual({ ok: false, motivo: 'poucos' })
  })
  it('nomes que só diferem em maiúsculas: repetidos', () => {
    const r = sortearAmigoSecreto(['Ana', 'ana', 'Bia'], [], normal, rndSemente(1))
    expect(r.ok === false && r.motivo).toBe('repetidos')
  })
  it('10 participantes, 2.000 sorteios: bijeção e ninguém tira a si mesmo', () => {
    const nomes = Array.from({ length: 10 }, (_, i) => `P${i}`)
    const rnd = rndSemente(42)
    for (let i = 0; i < 2000; i++) {
      const r = sortearAmigoSecreto(nomes, [], normal, rnd)
      if (!r.ok) throw new Error('falhou')
      expect(new Set(r.pares.map((p) => p.para)).size).toBe(10)
      for (const p of r.pares) expect(p.de).not.toBe(p.para)
    }
  })
  it('4 pessoas sem restrições, 45.000 sorteios: as 9 atribuições válidas (D(4) = 9), cada uma entre 4.600 e 5.400', () => {
    const c = distribuicao(['A', 'B', 'C', 'D'], [], normal, 45_000, 13)
    expect(c.size).toBe(9)
    entre(c, 4600, 5400)
  })
  it('2 casais (A–B, C–D): 4 atribuições (A e B entregam a C ou D: 2 × 2), cada uma entre 9.400 e 10.600', () => {
    const c = distribuicao(['A', 'B', 'C', 'D'], [dois('A', 'B'), dois('C', 'D')], normal, 40_000, 21)
    expect(c.size).toBe(4)
    entre(c, 9400, 10600)
    for (const chave of c.keys()) {
      expect(chave).not.toMatch(/A>B|B>A|C>D|D>C/)
    }
  })
  it('A sem nenhuma opção: sem-opcao', () => {
    const r = sortearAmigoSecreto(['A', 'B', 'C'], [dois('A', 'B'), dois('A', 'C')], normal, rndSemente(1))
    expect(r).toEqual({ ok: false, motivo: 'sem-opcao', nome: 'A' })
  })
  it('A, B e C só podem tirar D: inviavel (condição de Hall)', () => {
    const rs = [um('A', 'B'), um('A', 'C'), um('B', 'A'), um('B', 'C'), um('C', 'A'), um('C', 'B')]
    const r = sortearAmigoSecreto(['A', 'B', 'C', 'D'], rs, normal, rndSemente(1))
    expect(r.ok === false && r.motivo).toBe('inviavel')
  })
  it('A e B só podem tirar um ao outro: única atribuição A↔B, C↔D', () => {
    const rs = [um('A', 'C'), um('A', 'D'), um('B', 'C'), um('B', 'D')]
    const c = distribuicao(['A', 'B', 'C', 'D'], rs, normal, 300, 3)
    expect([...c.keys()]).toEqual(['A>B,B>A,C>D,D>C'])
  })
  it('roda única, 4 pessoas, 60.000 sorteios: só as 3! = 6 rodas, 9.400–10.600, sem par recíproco', () => {
    const c = distribuicao(['A', 'B', 'C', 'D'], [], roda, 60_000, 5)
    expect(c.size).toBe(6)
    entre(c, 9400, 10600)
    for (const chave of c.keys()) {
      const m = new Map(chave.split(',').map((p) => p.split('>') as [string, string]))
      for (const [de, para] of m) expect(m.get(para)).not.toBe(de)
    }
  })
  it('roda única com A→B proibido (um sentido): sempre A→C, C→B, B→A', () => {
    const c = distribuicao(['A', 'B', 'C'], [um('A', 'B')], roda, 200, 8)
    expect([...c.keys()]).toEqual(['A>C,B>A,C>B'])
  })
  it('roda única, A não pode tirar B nem C: sem-opcao antes da roda', () => {
    const r = sortearAmigoSecreto(['A', 'B', 'C'], [um('A', 'B'), um('A', 'C')], roda, rndSemente(1))
    expect(r).toEqual({ ok: false, motivo: 'sem-opcao', nome: 'A' })
  })
  it('roda única impossível: a única atribuição válida é A↔B e C↔D, nenhuma roda serve', () => {
    const rs = [um('A', 'C'), um('A', 'D'), um('B', 'C'), um('B', 'D'), um('C', 'A'), um('C', 'B')]
    const r = sortearAmigoSecreto(['A', 'B', 'C', 'D'], rs, { rodaUnica: true, maxTentativas: 200 }, rndSemente(6))
    expect(r.ok === false && r.motivo).toBe('roda-impossivel')
  })
  it('1 tentativa com identidade (maximo): restrito-demais', () => {
    const r = sortearAmigoSecreto(['A', 'B', 'C'], [], { rodaUnica: false, maxTentativas: 1 }, maximo)
    expect(r.ok === false && r.motivo).toBe('restrito-demais')
  })
  it('código: 1.000 sorteios, sempre 4 caracteres do alfabeto', () => {
    const rnd = rndSemente(17)
    for (let i = 0; i < 1000; i++) {
      const r = sortearAmigoSecreto(['A', 'B', 'C'], [], normal, rnd)
      if (!r.ok) throw new Error('falhou')
      expect(r.codigo).toHaveLength(4)
      for (const ch of r.codigo) expect(ALFABETO_CODIGO).toContain(ch)
    }
  })
})
