import { describe, expect, it } from 'vitest'
import { type LocaleRedirectData, resolveLocaleRedirect } from './locale-redirect'

const data: LocaleRedirectData = {
  enabledLocales: ['pt-br'],
  niches: [
    { id: 'financas', slug: { 'pt-br': 'financas', es: 'finanzas', en: 'finance' } },
    {
      id: 'tech',
      slug: { 'pt-br': 'tech', es: 'tech', en: 'tech' },
      previousSlugs: ['gerador-de-dados', 'generador-de-datos', 'data-generator'],
    },
    { id: 'jogos', slug: { 'pt-br': 'jogos', es: 'juegos', en: 'games' } },
  ],
  tools: [
    {
      id: 'calculadora-juros',
      nicheId: 'financas',
      slug: { 'pt-br': 'calculadora-juros', es: 'calculadora-interes', en: 'interest-calculator' },
    },
    {
      id: 'gerador-dados',
      nicheId: 'tech',
      slug: { 'pt-br': 'gerador-de-dados', es: 'generador-de-datos', en: 'data-generator' },
    },
    {
      id: 'jogo-da-velha',
      nicheId: 'jogos',
      slug: { 'pt-br': 'jogo-da-velha', es: 'tres-en-raya', en: 'tic-tac-toe' },
    },
  ],
  blogPaths: [
    '/pt-br/financas/blog/como-calcular-juros-compostos',
    '/pt-br/financas/blog/introdução-às-finanças',
    '/pt-br/tech/blog/dados-ficticios',
  ],
  staticPaths: ['/pt-br/sobre', '/pt-br/privacidade', '/pt-br/autor/nerdifica'],
}

const resolve = (path: string) => resolveLocaleRedirect(path, data)

describe('resolveLocaleRedirect: enabled locale', () => {
  it('leaves current URLs alone', () => {
    for (const path of [
      '/',
      '/pt-br',
      '/pt-br/financas',
      '/pt-br/financas/tool/calculadora-juros',
      '/pt-br/tech/tool/gerador-de-dados',
      '/pt-br/financas/blog/como-calcular-juros-compostos',
      '/pt-br/sobre',
      '/_nuxt/app.js',
      '/sitemap_index.xml',
    ]) {
      expect(resolve(path)).toBeNull()
    }
  })

  it('sends a tool requested under its old niche to its current niche', () => {
    expect(resolve('/pt-br/jogos/tool/gerador-de-dados')).toBe(
      '/pt-br/tech/tool/gerador-de-dados'
    )
  })

  it('sends every page of a renamed niche to the same page under its new slug', () => {
    expect(resolve('/pt-br/gerador-de-dados')).toBe('/pt-br/tech')
    expect(resolve('/pt-br/gerador-de-dados/')).toBe('/pt-br/tech')
    expect(resolve('/pt-br/gerador-de-dados/blog')).toBe('/pt-br/tech/blog')
    expect(resolve('/pt-br/gerador-de-dados/blog/dados-ficticios')).toBe(
      '/pt-br/tech/blog/dados-ficticios'
    )
    expect(resolve('/pt-br/gerador-de-dados/tool/gerador-de-dados')).toBe(
      '/pt-br/tech/tool/gerador-de-dados'
    )
    expect(resolve('/es/gerador-de-dados/blog')).toBe('/pt-br/tech/blog')
    expect(resolve('/en/data-generator')).toBe('/pt-br/tech')
  })

  it('leaves unknown pages of a renamed niche to the 404 page', () => {
    expect(resolve('/pt-br/gerador-de-dados/blog/nao-existe')).toBeNull()
    expect(resolve('/pt-br/gerador-de-dados/tool/nao-existe')).toBeNull()
    expect(resolve('/pt-br/gerador-de-dados/outra/coisa')).toBeNull()
  })

  it('leaves unknown tools and niches to the 404 page', () => {
    expect(resolve('/pt-br/jogos/tool/nao-existe')).toBeNull()
    expect(resolve('/pt-br/nao-existe/tool/gerador-de-dados')).toBeNull()
    expect(resolve('/pt-br/%zz')).toBeNull()
  })
})

describe('resolveLocaleRedirect: switched-off locale', () => {
  it('maps the locale root, niches and tools to pt-br', () => {
    expect(resolve('/es')).toBe('/pt-br')
    expect(resolve('/en/')).toBe('/pt-br')
    expect(resolve('/es/finanzas')).toBe('/pt-br/financas')
    expect(resolve('/es/finanzas/tool/calculadora-interes')).toBe(
      '/pt-br/financas/tool/calculadora-juros'
    )
    expect(resolve('/en/games/tool/tic-tac-toe')).toBe('/pt-br/jogos/tool/jogo-da-velha')
    expect(resolve('/en/data-generator/tool/data-generator')).toBe(
      '/pt-br/tech/tool/gerador-de-dados'
    )
  })

  it('accepts pt-br slugs under /es and /en (old hreflang links)', () => {
    expect(resolve('/es/financas')).toBe('/pt-br/financas')
    expect(resolve('/en/financas/tool/calculadora-juros')).toBe(
      '/pt-br/financas/tool/calculadora-juros'
    )
  })

  it('follows a tool that moved to another niche', () => {
    expect(resolve('/es/juegos/tool/generador-de-datos')).toBe(
      '/pt-br/tech/tool/gerador-de-dados'
    )
    expect(resolve('/en/games/tool/data-generator')).toBe(
      '/pt-br/tech/tool/gerador-de-dados'
    )
  })

  it('maps articles to the pt-br article and the blog listing to the pt-br listing', () => {
    expect(resolve('/es/financas/blog/como-calcular-juros-compostos')).toBe(
      '/pt-br/financas/blog/como-calcular-juros-compostos'
    )
    expect(resolve('/en/finance/blog/como-calcular-juros-compostos/')).toBe(
      '/pt-br/financas/blog/como-calcular-juros-compostos'
    )
    expect(resolve('/es/finanzas/blog')).toBe('/pt-br/financas/blog')
  })

  it('matches accented article slugs whatever the encoding and normalization', () => {
    const expected = '/pt-br/financas/blog/introdu%C3%A7%C3%A3o-%C3%A0s-finan%C3%A7as'
    expect(resolve(`/es/financas/blog/${encodeURIComponent('introdução-às-finanças')}`)).toBe(
      expected
    )
    const nfd = 'introdução-às-finanças' // decomposed accents (NFD)
    expect(nfd).toBe('introdução-às-finanças'.normalize('NFD'))
    expect(resolve(`/es/financas/blog/${encodeURIComponent(nfd)}`)).toBe(expected)
  })

  it('maps pages outside the niches to their pt-br version', () => {
    expect(resolve('/es/sobre')).toBe('/pt-br/sobre')
    expect(resolve('/en/privacidade/')).toBe('/pt-br/privacidade')
    expect(resolve('/es/autor/nerdifica')).toBe('/pt-br/autor/nerdifica')
  })

  it('leaves URLs without an equivalent to the 404 page (no soft-404 redirects)', () => {
    expect(resolve('/es/finanzas/tool/no-existe')).toBeNull()
    expect(resolve('/es/finanzas/blog/otro-articulo')).toBeNull()
    expect(resolve('/es/finanzas/otra-cosa')).toBeNull()
    expect(resolve('/es/finanzas/tool/calculadora-interes/extra')).toBeNull()
    expect(resolve('/en/unknown')).toBeNull()
    expect(resolve('/es/autor/otra-persona')).toBeNull()
    expect(resolve('/es/%zz')).toBeNull()
  })

  it('never builds a redirect to another host', () => {
    for (const path of [
      '/es//evil.com',
      '/es/%2F%2Fevil.com',
      '/es/%5Cevil.com',
      '/es/..%2F..%2Fevil.com',
      '/es/finanzas/blog/%2F%2Fevil.com',
    ]) {
      const target = resolve(path)
      if (target !== null) expect(target).toMatch(/^\/pt-br(\/|$)/)
    }
  })

  it('ignores paths that only start like a locale', () => {
    expect(resolve('/english')).toBeNull()
    expect(resolve('/es-mx/finanzas')).toBeNull()
  })
})
