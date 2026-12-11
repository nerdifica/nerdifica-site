import { describe, expect, it } from 'vitest'
import { codificarLinks, decodificarFragmento, type CargaAmigo } from './linkAmigo'

const base = 'https://exemplo.test/pt-br/jogos/tool/sorteador-amigo-secreto'
const hashDe = (link: string) => link.slice(link.indexOf('#'))
const b64 = (obj: unknown) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(obj))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
const valido = { v: 1, c: 'K7Q2', de: 'Ana', para: 'Bruno' }

describe('linkAmigo', () => {
  it('links de nomes de tamanhos diferentes têm o mesmo comprimento e voltam à carga original', () => {
    const cargas: CargaAmigo[] = [
      { v: 1, c: 'K7Q2', de: 'Ana', para: 'Bruno' },
      { v: 1, c: 'K7Q2', de: 'Bartolomeu', para: 'Ana' },
    ]
    const links = codificarLinks(base, cargas)
    expect(links[0]!.length).toBe(links[1]!.length)
    expect(decodificarFragmento(hashDe(links[0]!))).toEqual(cargas[0])
    expect(decodificarFragmento(hashDe(links[1]!))).toEqual(cargas[1])
  })
  it('ida e volta com acentos, emoji, evento, valor e data', () => {
    const carga: CargaAmigo = {
      v: 1, c: 'AB23', de: 'José', para: 'Zoë 🎄', ev: 'Natal da família', val: 'até R$ 80', dt: '2026-12-20',
    }
    const [link] = codificarLinks(base, [carga])
    expect(decodificarFragmento(hashDe(link!))).toEqual(carga)
  })
  it('só tem [A-Za-z0-9_-] depois de #amigo= e não mostra o nome em texto claro', () => {
    const [link] = codificarLinks(base, [{ v: 1, c: 'K7Q2', de: 'Ana', para: 'Bruno' }])
    expect(link!.startsWith(base + '#amigo=')).toBe(true)
    expect(link!.slice((base + '#amigo=').length)).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(link).not.toContain('Bruno')
  })
  it.each([
    ['vazio', ''],
    ['sem carga', '#amigo='],
    ['caracteres inválidos', '#amigo=%%%'],
    ['versão 2', '#amigo=' + b64({ ...valido, v: 2 })],
    ['de igual a para', '#amigo=' + b64({ ...valido, para: 'Ana' })],
    ['para com 41 caracteres', '#amigo=' + b64({ ...valido, para: 'x'.repeat(41) })],
    ['carga com 1.501 caracteres', '#amigo=' + 'A'.repeat(1501)],
    ['JSON quebrado', '#amigo=' + btoa('{nao e json').replace(/=+$/, '')],
    ['código fora do alfabeto', '#amigo=' + b64({ ...valido, c: 'K7Q0' })],
    ['data inválida', '#amigo=' + b64({ ...valido, dt: '20/12/2026' })],
  ])('%s → null', (_nome, hash) => {
    expect(decodificarFragmento(hash)).toBeNull()
  })
  it('carga com campo extra decodifica e ignora o campo', () => {
    expect(decodificarFragmento('#amigo=' + b64({ ...valido, x: 1 }))).toEqual(valido)
  })
  it('um caractere trocado no link: null ou carga diferente, nunca exceção', () => {
    const [link] = codificarLinks(base, [{ v: 1, c: 'K7Q2', de: 'Ana', para: 'Bruno' }])
    const h = hashDe(link!)
    for (let i = 7; i < h.length; i++) {
      const alterado = h.slice(0, i) + (h[i] === 'A' ? 'B' : 'A') + h.slice(i + 1)
      expect(() => decodificarFragmento(alterado)).not.toThrow()
    }
  })
})
