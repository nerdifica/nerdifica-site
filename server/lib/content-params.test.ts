import { describe, expect, it } from 'vitest'
import {
  MAX_ARTICLES,
  parseArticlesParams,
  parseLocale,
  parsePagePath,
} from './content-params'

describe('parseLocale', () => {
  it('accepts only known values', () => {
    expect(parseLocale('pt-br')).toBe('pt-br')
    for (const bad of ['', 'fr', 'constructor', ['pt-br'], undefined, null]) {
      expect(parseLocale(bad)).toBeNull()
    }
  })
})

describe('parseArticlesParams', () => {
  it('parses the optional filters', () => {
    expect(parseArticlesParams({ locale: 'pt-br' })).toEqual({ locale: 'pt-br' })
    expect(
      parseArticlesParams({ locale: 'pt-br', niche: 'financas', author: 'nerdifica', limit: '6' })
    ).toEqual({ locale: 'pt-br', niche: 'financas', author: 'nerdifica', limit: 6 })
  })

  it.each([
    [{}],
    [{ locale: 'fr' }],
    [{ locale: 'pt-br', niche: "x' OR '1'='1" }],
    [{ locale: 'pt-br', niche: '' }],
    [{ locale: 'pt-br', niche: ['financas', 'jogos'] }],
    [{ locale: 'pt-br', author: 'a b' }],
    [{ locale: 'pt-br', limit: '0' }],
    [{ locale: 'pt-br', limit: '-1' }],
    [{ locale: 'pt-br', limit: '1.5' }],
    [{ locale: 'pt-br', limit: String(MAX_ARTICLES + 1) }],
  ])('rejects %j', (query) => {
    expect(parseArticlesParams(query)).toBeNull()
  })
})

describe('parsePagePath', () => {
  it('keeps the path and reads its locale', () => {
    const path = '/pt-br/financas/blog/como-calcular-juros-compostos'
    expect(parsePagePath(path)).toEqual({ locale: 'pt-br', path })
    expect(parsePagePath(`${path}/`)).toEqual({ locale: 'pt-br', path: `${path}/` })
  })

  it.each([
    [undefined],
    [['/pt-br/a']],
    [''],
    ['/pt-br'],
    ['/fr/blog/a'],
    ['pt-br/blog/a'],
    ['/pt-br//a'],
    ["/pt-br/blog/a' OR '1'='1"],
    ['/pt-br/blog/a b'],
    [`/pt-br/${'a'.repeat(300)}`],
  ])('rejects %j', (path) => {
    expect(parsePagePath(path)).toBeNull()
  })
})
